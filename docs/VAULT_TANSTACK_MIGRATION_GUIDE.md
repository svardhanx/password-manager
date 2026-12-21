# Vault on TanStack Start

The migration keeps the page and API URLs listed in [the baseline](MIGRATION_BASELINE.md). File routes live in TanStack Start's default directory, `src/routes`. Vite generates `src/routeTree.gen.ts` from those files during development and builds. Include the generated file when committing the migration so type checking works on a fresh checkout.

- `src/router.tsx` creates a router for each request. The document shell in `src/routes/__root.tsx` loads `src/styles/app.css`, Inter, favicon, providers and not-found UI.
- `src/lib/requireSession.ts` checks the request's Better Auth session on the server before entering `/`, `/credentials` or `/auth/unlock`. The guard sends only a boolean back to the router.
- `src/routes/api/auth/$.ts` forwards GET and POST to Better Auth. Manual auth handlers use the TanStack cookie integration. All other handlers use Web Request and Response APIs.
- The frontend continues to call the same Axios endpoints through React Query. Links inside the app use TanStack Router. Credential website URLs open in a new tab.
- MongoDB keeps the existing `user_security` and `user_vault` collections. Better Auth uses `vault.db` in local mode and the existing Kysely/LibSQL connection for Turso. Existing vault records use the same key derivation and ciphertext format.

## Local development

1. Install Node 26 and run `npm ci`. Local auth uses Node's built-in SQLite driver to open the same `vault.db`. This removes the previous driver’s dependency on a matching native binary or a C++ toolchain.
2. Use the existing ignored environment files, or populate a new `.env.local` from `.env.example`. Set the local MongoDB URI and the same Better Auth secret used by your existing installation.
3. Run `npm run dev`. The development URL is `http://localhost:3000`. Axios and Better Auth use the same origin by default. For a separately configured public API origin, rename `NEXT_PUBLIC_BASE_URL` to `VITE_PUBLIC_BASE_URL`. Use `BETTER_AUTH_URL` for the canonical server origin.
4. Keep the existing auth database when testing with existing accounts. For a fresh database apply the supplied SQL schema once, or use the Better Auth migration CLI against the intended environment.

## Checks

- `npm run lint` and `npm run typecheck` check source and route types.
- `npm test` checks utilities, stored-record compatibility, schemas, model definitions and rendered components.
- `npm run build` creates the Node production server. `npm start` serves that output.
- After a Node build, `npm run test:e2e` runs the HTTP and browser suites against a temporary SQLite database and a temporary MongoDB replica set. Install Chromium with `npx playwright install chromium`, or set `PLAYWRIGHT_CHANNEL=chrome` for an installed Chrome browser. Set `MONGOMS_SYSTEM_BINARY` to an installed `mongod` executable to use it instead of downloading a test binary.
- `npm run test:integration` runs just the HTTP contract test against the same disposable database setup.

Use [the findings](MIGRATION_FINDINGS.md) when reviewing the application for release.

## Verification on this branch

| Check                              | Result                                                                                                                                                                                                                                                                                                                                 |
| ---------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Clean install, lint and TypeScript | `npm ci`, `npm run lint` and `npm run typecheck` passed on Node 26.15.1.                                                                                                                                                                                                                                                               |
| Unit and component tests           | All 7 passed. The stored-record test decrypts a reference payload and round-trips a new record.                                                                                                                                                                                                                                        |
| HTTP and browser tests             | All 4 passed against the built server, temporary SQLite/LibSQL databases, MongoDB 8.0 and Chrome. Coverage includes all 11 API route groups, signed-out redirects, auth forms, session continuity, unlock after refresh, credential CRUD, grid and table views, fuzzy search, sort, pagination, details, reveal, clipboard and logout. |
| Development server                 | Chrome followed a protected-page redirect, validated the hydrated login form and navigated to signup.                                                                                                                                                                                                                                  |
| Database migration command         | The CLI applied the schema to an isolated in-memory SQLite database.                                                                                                                                                                                                                                                                   |
| Vercel build                       | Nitro generated the Node 26 function and static assets. Local calls to the emitted function verified the health response, login page, protected-page redirect and private cache headers.                                                                                                                                               |

The production build reports a client chunk just above Vite's 500 kB warning threshold. The MongoDB helper also produced the repeated-listener warning documented in the findings. Hosted HTTPS cookies, Vercel-to-MongoDB connectivity and hosted Turso connectivity still require a Preview deployment.
