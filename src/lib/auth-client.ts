import { jwtClient } from "better-auth/client/plugins";
import { createAuthClient } from "better-auth/react";
import { clientEnv } from "@/lib/env";

export const authClient = createAuthClient({
  baseURL: clientEnv.BETTER_AUTH_URL,
  plugins: [jwtClient()],
});

export const { signIn, signUp, signOut, useSession, getSession } = authClient;
