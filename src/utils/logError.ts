const env = process.env.ENV_MODE;

console.log("env => ", env);

export function logError(prefix: string = "error occurred", error: unknown) {
  if (env === "production") return;

  console.error(`[DEBUG] ${prefix} - ${error} `);
}
