const env = process.env.ENV_MODE;

export function logError(prefix: string = "error occurred", error: unknown) {
  if (env === "production") return;

  console.error(`[DEBUG] ${prefix} - ${error} `);
}
