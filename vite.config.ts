import { fileURLToPath } from "node:url";
import { tanstackStart } from "@tanstack/react-start/plugin/vite";
import react from "@vitejs/plugin-react";
import { nitro } from "nitro/vite";
import { defineConfig, loadEnv } from "vite";

const privateResponse = { headers: { "Cache-Control": "private, no-store" } };

export default defineConfig(({ command, mode }) => {
  if (command === "serve") {
    const env = loadEnv(mode, process.cwd(), "");
    for (const [key, value] of Object.entries(env)) {
      process.env[key] ??= value;
    }
  }

  return {
    resolve: { alias: { "@": fileURLToPath(new URL("./src", import.meta.url)) } },
    plugins: [
      tanstackStart(),
      nitro({
        routeRules: {
          "/": privateResponse,
          "/credentials": privateResponse,
          "/auth/**": privateResponse,
          "/api/**": privateResponse,
          "/_serverFn/**": privateResponse,
        },
      }),
      react(),
    ],
  };
});
