import type { NextConfig } from "next";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const nextConfig: NextConfig = {
  reactStrictMode: true,
  env: {
    NEXT_PUBLIC_CONNECTED: !basePath && process.env.API_ORIGIN ? "1" : "0",
  },
  basePath,
  ...(!basePath &&
    process.env.API_ORIGIN && {
      async rewrites() {
        return [
          {
            source: "/api/:path*",
            destination: `${process.env.API_ORIGIN}/api/:path*`,
          },
        ];
      },
    }),
  ...(basePath && {
    output: "export",
    trailingSlash: true,
    images: { unoptimized: true },
  }),
};

export default nextConfig;
