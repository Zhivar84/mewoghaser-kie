import type { NextConfig } from "next";

const basePath = process.env.NEXT_PUBLIC_BASE_PATH ?? "";
const nextConfig: NextConfig = {
  reactStrictMode: true,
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
