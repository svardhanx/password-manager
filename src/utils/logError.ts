export function logError(prefix: string = "error occurred", error: unknown) {
  if (import.meta.env.PROD) return;

  console.error(`[DEBUG] ${prefix} - ${error} `);
}
