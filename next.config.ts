import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  output: "standalone",
  typedRoutes: true,
  images: {
    deviceSizes: [640, 828, 1080, 1280, 1920, 2560],
    remotePatterns: [
      {
        protocol: "https",
        hostname: "www.scorpio.pwr.edu.pl",
        pathname: "/**",
      },
    ],
  },
};

export default nextConfig;
