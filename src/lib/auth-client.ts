import { createAuthClient } from "better-auth/react";

export const authClient = createAuthClient();

export const {
  signIn: authClientSignIn,
  signUp: authClientSignUp,
  signOut: authClientSignOut,
  useSession,
} = authClient;
