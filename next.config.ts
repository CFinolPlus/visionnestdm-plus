import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: { cpus: 2 }, poweredByHeader: false,
  reactCompiler: true,
  turbopack: {
    root: process.cwd(),
  },
};

export default nextConfig;
