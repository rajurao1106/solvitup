/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
  // Backend packages must be loaded by Node as-is, not bundled by Next.js
  serverExternalPackages: [
    "fastify",
    "@fastify/cors",
    "@fastify/rate-limit",
    "mongoose",
    "bcryptjs",
    "jsonwebtoken",
    "google-auth-library",
  ],
};

export default nextConfig;