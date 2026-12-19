export const clientEnv = {
  API_URL: process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api",
  BETTER_AUTH_URL:
    process.env.NEXT_PUBLIC_BETTER_AUTH_URL || "http://localhost:5000",
} as const;
