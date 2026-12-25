# Deploy Vault to Vercel

Import the repository into a Vercel project and use `refactor/tanstack-start-migrate` for a Preview. The root directory is the directory containing `package.json`. The framework preset is **TanStack Start**. Use `npm ci`, the build command `npm run build`, and Vercel's default output-directory setting. Nitro emits the server function and static assets. [TanStack hosting guide](https://tanstack.com/start/latest/docs/framework/react/guide/hosting)

## Environment

The package manifest selects Node 26.x for the build and function runtime. [Vercel Node.js versions](https://vercel.com/docs/functions/runtimes/node-js/node-js-versions)

| Variable | Value |
| --- | --- |
| `DATABASE_MODE` | `turso` for deployed environments |
| `MONGO_URI` | MongoDB connection string for the environment's vault and security collections |
| `TURSO_DATABASE_URL`, `TURSO_AUTH_TOKEN` | Connection URL and token for the auth database |
| `BETTER_AUTH_SECRET` | Persistent server secret for that environment. Preserve the existing production secret at cutover. |
| `BETTER_AUTH_URL` | Exact HTTPS origin of the deployed site. A stable Preview hostname makes this straightforward. |
| `VITE_PUBLIC_BASE_URL` | Optional public API origin set at build time. Leave empty for same-origin requests. |

Use isolated Preview databases and a separate Preview secret. Apply the existing Better Auth schema to an empty database once. A normal build and function invocation do not require a migration command.

## Preview verification

Check `/api/manual/health-check` and direct refreshes on the auth pages. With a synthetic account, verify signup, login, unlock after refresh, credential creation, search, edit, reveal, delete and logout over HTTPS. Verify the MongoDB and Turso environments used for those writes. Review [the existing authorization findings](MIGRATION_FINDINGS.md) before directing production traffic to this project.

Keep the previous deployment available during cutover. The migration preserves database names, schemas and stored credential formats, so the previous deployment can be restored by reassigning the domain.
