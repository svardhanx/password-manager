import { redirect } from "@tanstack/react-router";
import { createServerFn } from "@tanstack/react-start";
import { getRequestHeaders } from "@tanstack/react-start/server";
import { auth } from "./auth";

const hasSession = createServerFn({ method: "GET" }).handler(async () => {
  const session = await auth.api.getSession({ headers: getRequestHeaders() });
  return Boolean(session);
});

export async function requireSession() {
  if (!(await hasSession())) {
    throw redirect({ to: "/auth/login", replace: true, statusCode: 307 });
  }
}
