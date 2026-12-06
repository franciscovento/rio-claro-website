import type { NextConfig } from "next";

const staticExport = process.env.STATIC_EXPORT === "1";

const nextConfig: NextConfig = {
  transpilePackages: ["@rio-claro/ui"],
  ...(staticExport
    ? {
        output: "export" as const,
        distDir: ".next-preview",
        images: { unoptimized: true },
      }
    : {}),
};

export default nextConfig;
