# Migration baseline

The starting branch was `refactor/tanstack-start-migrate` with a clean working tree. The project used npm, Next.js App Router 16.2.6, React 19, Mantine, Tailwind/PostCSS, Redux, React Query, React Table and Axios. Better Auth used SQLite locally and Kysely/LibSQL for Turso. Mongoose stored vault and security documents in MongoDB.

| Original URL | Method and behavior |
| --- | --- |
| `/` | Session check, then redirect to credentials |
| `/credentials` | Protected credentials screen |
| `/auth/login`, `/auth/signup` | Public centered forms |
| `/auth/unlock` | Protected centered unlock form |
| Unknown page | Custom 404 with Home button |
| `/api/auth/*` | GET and POST Better Auth requests |
| `/api/manual/health-check` | GET health, timestamp and date |
| `/api/manual/login`, `/api/manual/sign-up` | POST manual email/password auth |
| `/api/manual/delete-user` | DELETE account and vault records |
| `/api/v1/security/register-account` | POST salt, encrypted verifier and key derivation metadata |
| `/api/v1/security/user-security/:id` | GET salt and encrypted verifier |
| `/api/v1/vault/add-credential` | POST credential |
| `/api/v1/vault/get-credentials/:userId` | GET paginated credentials, sorted by creation date and ID, with fuzzy search |
| `/api/v1/vault/update-credential` | PUT credential |
| `/api/v1/vault/delete-credential` | DELETE credential by ID |

The original lint and TypeScript checks passed on Node 26.15.1. The first build failed to download Inter. With network access the build compiled and type-checked, then failed during page-data collection because the installed better-sqlite3 binary targeted Node ABI 137 and this machine required ABI 147. The original project had no automated tests.
