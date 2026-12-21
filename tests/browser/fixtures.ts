import { test as base, expect } from "@playwright/test";
import { MongoMemoryReplSet } from "mongodb-memory-server-core";
import { DatabaseSync } from "node:sqlite";
import { randomBytes } from "node:crypto";
import { mkdtemp, readFile, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";
import { createServer } from "node:net";
import { spawn } from "node:child_process";
import { once } from "node:events";

export { expect };
export const test = base.extend<
  object,
  { origin: string; storage: "sqlite" | "libsql" }
>({
  storage: ["sqlite", { scope: "worker", option: true }],
  origin: [
    async ({ storage }, runTests) => {
      const directory = await mkdtemp(join(tmpdir(), "vault-e2e-"));
      const mongo = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
      try {
        const sqlitePath = join(directory, "auth.db");
        const db = new DatabaseSync(sqlitePath);
        try {
          db.exec(
            await readFile(
              "better-auth_migrations/2026-03-01T10-26-40.584Z.sql",
              "utf8",
            ),
          );
        } finally {
          db.close();
        }
        const socket = createServer().listen(0, "127.0.0.1");
        await once(socket, "listening");
        const address = socket.address();
        if (!address || typeof address === "string")
          throw new Error("Missing test port");
        await new Promise<void>((resolve) => socket.close(() => resolve()));
        const origin = "http://127.0.0.1:" + address.port;
        const app = spawn(
          process.execPath,
          [resolve(".output/server/index.mjs")],
          {
            cwd: directory,
            stdio: "inherit",
            env: {
              ...process.env,
              PORT: String(address.port),
              HOST: "127.0.0.1",
              ENV_MODE: "production",
              DATABASE_MODE: storage === "sqlite" ? "local" : "turso",
              SQLITE_PATH: sqlitePath,
              TURSO_DATABASE_URL: "file:auth.db",
              TURSO_AUTH_TOKEN: "",
              MONGO_URI: mongo.getUri("vault_test"),
              BETTER_AUTH_URL: origin,
              BETTER_AUTH_SECRET: randomBytes(32).toString("hex"),
            },
          },
        );
        try {
          await expect
            .poll(
              async () => {
                if (app.exitCode !== null)
                  throw new Error("Test server exited");
                return fetch(origin + "/api/manual/health-check").then(
                  (r) => r.status,
                  () => 0,
                );
              },
              { timeout: 20_000 },
            )
            .toBe(200);
          await runTests(origin);
        } finally {
          if (app.exitCode === null && app.signalCode === null) {
            const closed = once(app, "close");
            app.kill();
            await closed;
          }
        }
      } finally {
        await mongo.stop();
        await rm(directory, { recursive: true, force: true });
      }
    },
    { scope: "worker", timeout: 120_000 },
  ],
  baseURL: async ({ origin }, provide) => provide(origin),
  context: async ({ context, origin }, provide) => {
    await context.route("**/*", (route) =>
      new URL(route.request().url()).origin === origin
        ? route.continue()
        : route.abort("blockedbyclient"),
    );
    await provide(context);
  },
});
