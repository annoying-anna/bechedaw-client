import type { NextConfig } from "next";

const DEFAULT_PROD_BACKEND = "https://bechedaw-server-8p7d.onrender.com";
const DEFAULT_DEV_BACKEND = "http://localhost:5000";

const envBackendCandidate = [
  process.env.BACKEND_URL,
  process.env.NEXT_PUBLIC_API_URL,
].find((val) => typeof val === "string" && /^https?:\/\//i.test(val.trim()));

const rawBackendUrl =
  envBackendCandidate ||
  (process.env.VERCEL === "1" || process.env.NODE_ENV === "production"
    ? DEFAULT_PROD_BACKEND
    : DEFAULT_DEV_BACKEND);

const backendOrigin = rawBackendUrl
  .trim()
  .replace(/\/+$/, "")
  .replace(/\/api$/, "");

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  images: {
    unoptimized: true,
    remotePatterns: [
      { protocol: "https", hostname: "**" },
      { protocol: "http", hostname: "**" },
    ],
  },
  async rewrites() {
    return [
      {
        source: "/api/:path*",
        destination: `${backendOrigin}/api/:path*`,
      },
    ];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
