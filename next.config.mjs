import { eclipsePaths } from "./scripts/build-eclipse.mjs";

/** @type {import('next').NextConfig} */
const nextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return {
      beforeFiles: [
        { source: "/", destination: "/eclipse/index.html" },
        ...eclipsePaths.map((path) => ({
          source: "/" + path,
          destination: "/eclipse/" + path,
        })),
      ],
    };
  },
  images: {
    remotePatterns: [
      { protocol: "https", hostname: "img.shields.io" },
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
    ],
  },
};

export default nextConfig;
