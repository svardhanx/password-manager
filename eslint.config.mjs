import { defineConfig, globalIgnores } from "eslint/config";
import hooks from "eslint-plugin-react-hooks";
import tseslint from "typescript-eslint";

export default defineConfig([
  globalIgnores([".next/**", ".tanstack/**", ".nitro/**", ".output/**", ".vercel/**", "dist/**", "src/routeTree.gen.ts", "next-env.d.ts", "test-results/**", "playwright-report/**"]),
  ...tseslint.configs.recommended,
  { files: ["**/*.{ts,tsx}"], ...hooks.configs.flat.recommended },
]);
