import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // @acme/icons는 빌드 없이 TS 원본을 내보낸다(@acme/ui dist가 import한다).
  transpilePackages: ["@acme/ui", "@acme/icons"],
};

export default nextConfig;
