import { test, expect } from "./fixtures";

test("page guards, direct URLs, assets and not-found layout", async ({ page, request }) => {
  for (const url of ["/", "/credentials", "/auth/unlock"]) {
    const response = await request.get(url, { maxRedirects: 0 });
    expect(response.status()).toBe(307);
    expect(response.headers().location).toMatch(/\/auth\/login$/);
  }
  await page.goto("/auth/login");
  await expect(page.getByRole("button", { name: "Login" })).toBeVisible();
  await expect(page.locator("header")).toHaveCount(0);
  await page.getByRole("link", { name: "Click here" }).click();
  await expect(page).toHaveURL(/\/auth\/signup$/);
  await page.reload();
  await expect(page.getByText("Create Your Vault")).toBeVisible();
  const missing = await page.goto("/missing-page");
  expect(missing?.status()).toBe(404);
  await expect(page.locator("header")).toBeVisible();
  await page.getByRole("button", { name: "Back to Home" }).click();
  await expect(page).toHaveURL(/\/auth\/login$/);
  for (const asset of ["/favicon.ico", "/assets/images/no-data-img.svg", "/assets/images/not-found-img.svg"]) {
    expect((await request.get(asset)).ok()).toBe(true);
  }
});

test("manual auth, cookies, security and vault HTTP contracts", async ({ request, origin }) => {
  const account = { name: "HTTP Test", email: "http@example.test", password: "FixturePassword2!" };
  const headers = { origin };
  const health = await request.get("/api/manual/health-check");
  expect(await health.json()).toMatchObject({ success: true, health: "OK", timestamp: expect.any(Number) });
  expect((await request.post("/api/manual/login", { data: {} })).status()).toBe(400);
  expect((await request.post("/api/manual/sign-up", { data: {} })).status()).toBe(400);
  const signup = await request.post("/api/manual/sign-up", { data: account, headers });
  expect(await signup.json()).toMatchObject({ success: true });
  const login = await request.post("/api/manual/login", { data: account, headers });
  expect(await login.json()).toMatchObject({ success: true });
  const session = await (await request.get("/api/auth/get-session")).json();
  expect(session.user.email).toBe(account.email);
  const userId = session.user.id;
  const security = { userId, salt: "salt", encryptedVerifier: "sample", kdf: { algorithm: "PBKDF2", hash: "SHA-256", iterations: 100000, keyLength: 256 } };
  expect((await request.post("/api/v1/security/register-account", { data: security })).status()).toBe(201);
  expect(await (await request.get("/api/v1/security/user-security/" + userId)).json())
    .toEqual({ success: true, message: "success", errors: null, salt: "salt", encryptedVerifier: "sample" });
  const vault = "/api/v1/vault/";
  expect((await request.post(vault + "add-credential", { data: {} })).status()).toBe(404);
  for (const websiteName of ["Mailbox one", "Mailbox two"]) {
    expect((await request.post(vault + "add-credential", { data: { userId, websiteName } })).status()).toBe(201);
  }
  const list = await request.get(vault + "get-credentials/" + userId + "?page=2&limit=1&search=Mialbox&sort=latest");
  expect(list.headers()["cache-control"]).toContain("no-store");
  const { data } = await list.json();
  expect(data.totalDocs).toBe(2);
  expect(data.docs).toHaveLength(1);
  expect(data.docs[0].websiteName).toBe("Mailbox one");
  const update = await request.put(vault + "update-credential", { data: { ...data.docs[0], websiteName: "Renamed" } });
  expect(await update.json()).toMatchObject({ success: true });
  const del = await request.delete(vault + "delete-credential", { data: { id: data.docs[0]._id } });
  expect(await del.json()).toMatchObject({ success: true, message: "Entry deleted." });
  const deleted = await request.delete("/api/manual/delete-user", { data: { password: account.password }, headers });
  expect(await deleted.json()).toMatchObject({ success: true });
});
