# Existing behavior relevant to release

These observations come from inspecting the original implementation on the migration branch.

| Priority | Evidence | Follow-up |
| --- | --- | --- |
| Release blocker | The six `/api/v1/security` and `/api/v1/vault` handlers use IDs supplied by callers. The page guard checks only page navigation. | Before exposing real vaults, authenticate each API request and enforce record ownership in its database query. |
| High | The unlock component ignores the decrypted verifier value, and the decrypt helper returns an error string on failure. | Make failure explicit and check the verifier against the signed-in user. |
| High | The password generator selects characters with `Math.random()`. | Use a cryptographic random source for generated passwords. |
| Review | The existing key derivation uses PBKDF2 with 100,000 iterations and creates an extractable AES key. | Review key handling separately and retain compatibility with existing ciphertext. |
| Reliability | The Mongo connection helper adds listeners on requests, catches connection failures, and calls `process.exit()` in an error callback. | Reuse the connection promise and propagate errors in a separate database change. |
| Reliability | Manual account deletion starts a Mongo session, but the delete operations omit the session and the auth store is separate. | Define rollback or recovery behavior for partial account deletion. |
| Type coverage | The registration mutation input omits `encryptedVerifier`, although the signup form sends it. | Align the input with the validation schema. |

The migration gives each provider mount its own Redux store and stable QueryClient. The exported auth methods share one same-origin browser client, as the active client methods did before the migration. Axios defaults to the site root and uses `VITE_PUBLIC_BASE_URL` when a separate API origin is configured. The SQL migration is visible to Git, and `clsx` is now a direct dependency.
