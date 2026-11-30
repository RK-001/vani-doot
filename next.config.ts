import path from "node:path";
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // A stray lockfile in a parent folder otherwise makes Next guess the wrong workspace root.
  turbopack: { root: path.resolve(".") },
};

export default nextConfig;
