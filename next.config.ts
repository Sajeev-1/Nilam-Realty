import path from "path";
import type { NextConfig } from "next";

/**
 * Public hostname of the Cloudflare R2 bucket (custom domain or *.r2.dev),
 * e.g. "pub-xxxxxxxx.r2.dev" or "images.nilamrealty.lk". Required so
 * next/image can optimize property photos served from R2.
 * See docs/r2-setup.md.
 */
const r2PublicHostname = process.env.NEXT_PUBLIC_R2_PUBLIC_HOSTNAME;

const nextConfig: NextConfig = {
  turbopack: {
    // Pin the workspace root so a stray lockfile in a parent directory
    // doesn't change module resolution.
    root: path.join(__dirname),
  },
  images: {
    remotePatterns: r2PublicHostname
      ? [{ protocol: "https", hostname: r2PublicHostname }]
      : [],
  },
};

export default nextConfig;
