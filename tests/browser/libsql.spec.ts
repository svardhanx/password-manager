import { test, expect } from "./fixtures";

test.use({ storage: "libsql" });

test("the Turso adapter reads and writes the existing auth schema through LibSQL", async ({ request, origin }) => {
  const account = { email: "libsql@example.test", password: "ExampleFixture2!", name: "LibSQL" };
  const headers = { origin };
  const signup = await request.post("/api/auth/sign-up/email", { data: account, headers });
  expect(signup.ok()).toBe(true);
  const login = await request.post("/api/auth/sign-in/email", { data: account, headers });
  expect(login.ok()).toBe(true);
  const session = await request.get("/api/auth/get-session");
  expect(await session.json()).toMatchObject({ user: { email: account.email } });
  const home = await request.get("/", { maxRedirects: 0 });
  expect(home.headers().location).toMatch(/\/credentials$/);
});
