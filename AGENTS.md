# AGENTS.md — Vault coding instructions

These instructions apply throughout the Vault repository. Follow the user's requirements and relevant project conventions. Prioritize correctness, clear behavior, and the smallest complete change.

## Environment files and secrets

- **Codex must never read `.env`, `.env.local`, or `.env.production`. `.env.example` is the only environment file Codex may read.** This applies to all tools, scripts, subprocesses, file searches, and delegated work. Exclude private environment files from searches and inspect only `.env.example` for environment-file contents.
- Avoid commands that load private environment files, even when their output would hide the values. The current `start` script loads multiple private files, `db:migrate` loads `.env.production`, and Vite can load private files during development and builds. Use an isolated workspace without private environment files and supply synthetic values through process variables when configuration is required.
- Keep server secrets, database URLs, and auth tokens out of client code, fixtures, logs, and responses. `VITE_PUBLIC_BASE_URL` is public and defaults to the current origin. Document new user-facing environment variables in `.env.example` using safe placeholders.

## Project structure

| Area | Location and conventions |
| --- | --- |
| Routing and runtime | React 19, TypeScript, TanStack Start file routes in `src/routes/`, and Vite with Nitro. The router entry is `src/router.tsx`. |
| Authentication | Better Auth server and client modules in `src/lib/auth.ts` and `src/lib/auth-client.ts`. The auth handler is under `src/routes/api/auth/`, and `src/lib/requireSession.ts` guards protected pages. |
| Data storage | `src/db/dbConfig.ts` provides MongoDB and libSQL connections. Better Auth uses Node SQLite in local mode and Turso through Kysely/libSQL in deployed mode. Vault credentials and per-user security records use Mongoose models in `src/models/`. Better Auth SQL migrations live in `better-auth_migrations/`. |
| API contracts | File-route handlers live under `src/routes/api/v1/` and `src/routes/api/manual/`. Shared request and form schemas live in `src/lib/schema/` and `src/types/`. |
| UI and state | `src/components/` and `src/ui/` contain Mantine components and the TanStack Table integration. `src/styles/app.css` contains global styles. `src/components/ClientProviders.tsx` wires Mantine, TanStack Query, Redux Toolkit, and the vault context. |
| Client data | Use the existing Axios instance and endpoint definitions in `src/services/`. TanStack Query hooks in `src/hooks/` handle server data. Redux slices in `src/store/` coordinate shared UI state, including credential dialogs. |
| Checks and docs | Vitest suites are in `tests/unit/`. Playwright suites and fixtures are in `tests/browser/`. `docs/` contains the migration baseline, migration guide, and Vercel deployment guide. |

## Coding and change scope

- Read the relevant implementation and tests before editing. Define the expected behavior and how to verify it. Proceed directly on clear tasks, state consequential assumptions, and ask a focused question when ambiguity blocks a correct implementation.
- Keep the diff surgical. Preserve existing behavior, file organization, and formatting outside the requested change. Remove imports or code made unused by your change and leave unrelated cleanup for separate work.
- Use strict TypeScript, descriptive names, explicit conversions, and the existing `@/` alias for imports from `src/`. Check the condition that matters and distinguish `null`, `undefined`, `false`, `0`, and empty strings when they have different meanings.
- Prefer direct control flow and focused functions with clear inputs, outputs, and side effects. Give domain constants meaningful names when useful. Reuse existing helpers and packages. Add wrappers, dependencies, or abstractions only when they solve a concrete problem.
- Add concise JSDoc to every new helper function. Describe its purpose, parameters, return value, and relevant side effects, errors, or constraints. Let TypeScript express types.
- Use React Hook Form's `Controller` for form fields and reuse existing Zod schemas and resolvers where applicable. Use plain functions for logic that does not need React state or lifecycle. Derive values from existing props and state and add effects or memoization only for a concrete correctness or performance reason.
- Use existing components and layout conventions for new UI. Verify changed flows on a narrow touch viewport and desktop. Keep controls tappable, prevent horizontal overflow, and make actions available without hover.

## Routing, APIs, and vault data

- Define routes in `src/routes/` and let TanStack Start regenerate the tracked `src/routeTree.gen.ts` when routes change. Keep database and server auth imports on the server side of route handlers and server functions.
- Preserve established URLs, redirects, status codes, response shapes, and private, no-store caching where applicable. For protected server operations, check the session and record ownership on the server. A page guard and a client-supplied user ID do not authorize an API request.
- Validate user input, external responses, and persisted data at the boundary with Zod or explicit checks. Check nested fields and array items where needed, then use the validated result. Handle malformed or missing data explicitly and follow the existing error conventions without swallowing failures or exposing secrets.
- Keep TanStack Query keys and invalidation consistent with existing hooks when changing reads or writes. Preserve search, sorting, pagination, and supported persisted records when changing credential flows.
- Treat Better Auth sign-in and vault unlock as distinct steps. Keep the vault key in memory through `src/context/VaultProvider.tsx`. Keep vault password encryption and decryption in the browser, and preserve the stored ciphertext and verifier formats. Never send a plaintext vault item password or key to vault APIs or persist either in browser storage.
- Preserve existing MongoDB collection names, field names, and indexes, and the Better Auth SQL schema unless the task requires a compatible migration. Use isolated test databases for verification.

## Verification

Use Node.js 26.x as specified in `package.json`. Use pnpm in this checkout because `pnpm-lock.yaml` is the tracked lockfile. Preserve the existing lockfile unless a dependency change requires an update.

| Check | Command |
| --- | --- |
| Lint | `pnpm lint` |
| Type checking | `pnpm typecheck` |
| Unit tests | `pnpm test` |
| Production build | `pnpm build` in an isolated workspace without private environment files |
| HTTP contract test | `pnpm test:integration` after an isolated production build |
| Browser and integration suites | `pnpm test:e2e` after an isolated production build |

- Playwright starts `.output/server/index.mjs` with disposable auth and MongoDB databases. The libSQL suite exercises the Turso adapter against a local file. Use Chromium or an installed browser selected through `PLAYWRIGHT_CHANNEL` for browser tests.
- Run checks relevant to the changed behavior. Add or update focused coverage when existing tests would miss a regression, especially for invalid inputs, HTTP contracts, and stored-data compatibility. Use synthetic accounts and data.
- Review the final diff against the request. Report what changed, the checks actually run and their outcomes, and any material assumptions or verification limits.
