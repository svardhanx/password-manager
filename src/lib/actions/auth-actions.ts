import { auth } from "../auth";
import { logError } from "@/utils/logError";

export async function signUp(name: string, email: string, password: string) {
  const result = await auth.api.signUpEmail({
    body: {
      name,
      email,
      password,
    },
  });

  return result;
}

export async function signIn(email: string, password: string) {
  const result = await auth.api.signInEmail({
    body: {
      email,
      password,
    },
  });

  return result;
}

export async function deleteUser(password: string, headers: Headers) {
  try {
    const result = await auth.api.deleteUser({
      body: { password },
      headers,
    });
    return result;
  } catch (error) {
    if (error instanceof Error) {
      logError("ERROR: ", error);
      return {
        success: false,
        message: error?.message ?? "Unknown error",
      };
    }
  }
}
