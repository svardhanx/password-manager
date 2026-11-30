const env = process.env.NODE_ENV;

export function logError(prefix: string = "error occurred", error: unknown) {
  if (env === "production") return;

  console.error(`[DEBUG] ${prefix} - ${error} `);
}
