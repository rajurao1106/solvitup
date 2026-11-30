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

  async redirects() {
    return [
      { source: "/pricing", destination: "/solutions", permanent: true },
    ];
  },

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