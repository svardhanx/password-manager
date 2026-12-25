# Vault

Vault is a password manager built with TanStack Start, Better Auth, MongoDB and React. Install dependencies with `npm ci` and run `npm run dev` to open the app at `http://localhost:3000`. Local configuration is described in [.env.example](.env.example).

The [migration guide](VAULT_TANSTACK_MIGRATION_GUIDE.md) covers routing, storage compatibility and tests. The [Vercel deployment guide](VERCEL_DEPLOYMENT_GUIDE.md) lists the deployment settings and required environment variables.

Run `npm run db:migrate` to apply Better Auth migrations explicitly to the database selected by `.env.production`. Verify the target before running the command.
