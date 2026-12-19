export const clientEnv = {
  // Uses same-origin Next.js proxy rewrite (/api -> BACKEND_URL/api) by default
  API_URL: process.env.NEXT_PUBLIC_API_URL || "/api",
  // Empty string keeps BetterAuth requests same-origin for first-party cookies
  BETTER_AUTH_URL: process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "",
} as const;
