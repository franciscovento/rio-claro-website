import fs from "node:fs";
import path from "node:path";
import type { NextConfig } from "next";

const webRoot = process.cwd();
fs.copyFileSync(
  path.join(webRoot, "src/content/site.json"),
  path.join(webRoot, "public/site.json"),
);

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
