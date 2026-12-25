import { describe, expect, it } from "vitest";
import { pbkdf2Sync, webcrypto } from "node:crypto";
import buildUrl from "@/utils/buildUrlForGetRequest";
import encrypt from "@/utils/encrypt";
import decrypt from "@/utils/decrypt";
import deriveKey from "@/utils/encryptionKeyGenerator";
import { generatePassword } from "@/utils/generatePassword";
import { checkPasswordStrength } from "@/utils/checkPasswordStrength";
import { formatCredentialTimestamp } from "@/utils/formatCredentialTimestamp";
import { credentialSchema } from "@/lib/schema/credentialSchema";
import { loginSchema, signupSchema } from "@/lib/schema/loginSchema";
import vaultItemSchema from "@/lib/schema/vaultItemSchema";
import { userSecuritySchema } from "@/types/user-security-schema";
import { UserVault } from "@/models/userVaultModel";
import { UserSecurity } from "@/models/userSecurityModel";

describe("existing Vault contracts", () => {
  it("builds paths and encodes search text", () => {
    expect(buildUrl("api/:id", { params: { id: "sample" }, queryParams: { page: 2, search: "a & b" } }))
      .toBe("api/sample?page=2&search=a+%26+b");
    expect(buildUrl("api/vault", { params: "sample" })).toBe("api/vault/sample");
  });

  it("opens the existing base64 IV + AES-GCM record format", async () => {
    const password = "synthetic master";
    const salt = "synthetic salt";
    const key = await deriveKey(password, salt);
    const rawKey = pbkdf2Sync(password, salt, 100_000, 32, "sha256");
    const referenceKey = await webcrypto.subtle.importKey("raw", rawKey, "AES-GCM", false, ["encrypt"]);
    const iv = new Uint8Array(12);
    const data = new TextEncoder().encode("sample credential");
    const ciphertext = await webcrypto.subtle.encrypt({ name: "AES-GCM", iv }, referenceKey, data);
    const record = Buffer.concat([iv, Buffer.from(ciphertext)]).toString("base64");
    expect(await decrypt(record, key)).toBe("sample credential");
    expect(await decrypt(await encrypt("round trip", key), key)).toBe("round trip");
    expect(await decrypt("!", key)).toEqual(expect.any(String));
  });

  it("retains password generation, strength and timestamp presentation", () => {
    const password = generatePassword();
    expect(password).toHaveLength(20);
    expect(password.match(/[A-Z]/g)).toHaveLength(5);
    expect(password.match(/[0-9]/g)).toHaveLength(3);
    expect(checkPasswordStrength("")).toEqual({ score: 0, strength: null });
    expect(checkPasswordStrength("abc").strength).toBe("Weak");
    expect(formatCredentialTimestamp("invalid")).toBe("---");
    expect(formatCredentialTimestamp("2025-08-10T13:12:00")).toBe("10 Aug 2025, 1:12 PM");
  });

  it("validates account, security record and credential forms", () => {
    const login = { email: "vault@example.test", password: "Example123!" };
    expect(loginSchema.safeParse(login).success).toBe(true);
    expect(signupSchema.safeParse(login).success).toBe(false);
    expect(signupSchema.safeParse({ ...login, username: "Tester" }).success).toBe(true);
    const item = { userId: "sample", websiteName: "Example" };
    expect(vaultItemSchema.parse(item)).toMatchObject({ email: "", password: "" });
    expect(credentialSchema.safeParse({ ...item, email: "", password: "", emailOptional: true, passwordOptional: true }).success).toBe(true);
    expect(userSecuritySchema.safeParse({ ...item, salt: "x" }).success).toBe(false);
  });

  it("retains the collections and indexes used by existing records", () => {
    expect(UserSecurity.collection.name).toBe("user_security");
    expect(UserVault.collection.name).toBe("user_vault");
    expect(UserSecurity.schema.indexes()).toContainEqual([{ userId: 1 }, expect.objectContaining({ unique: true })]);
    expect(UserVault.schema.indexes()).toContainEqual([{ websiteName: "text" }, expect.any(Object)]);
  });
});
