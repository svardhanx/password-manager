import { createAuthDb } from "../db/dbConfig";
import { betterAuth } from "better-auth";
import { tanstackStartCookies } from "better-auth/tanstack-start";
import { DatabaseSync } from "node:sqlite";

function getDatabase() {
  const databaseMode = process.env.DATABASE_MODE;

  if (databaseMode === "local") {
    return new DatabaseSync(process.env.SQLITE_PATH || "./vault.db");
  }

  return {
    db: createAuthDb(),
    type: "sqlite" as const,
  };
}

export const auth = betterAuth({
  database: getDatabase(),
  emailAndPassword: {
    enabled: true,
    autoSignIn: false,
  },
  user: {
    deleteUser: { enabled: true },
  },
  plugins: [tanstackStartCookies()],
});
