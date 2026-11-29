import dotenv from "dotenv";

// Load the same env files Next.js does (the first file that sets a variable wins):
// .env.local > .env.<NODE_ENV> (e.g. .env.development) > .env
// On Vercel there are no files, the variables come from the dashboard and this does nothing.
const mode = process.env.NODE_ENV || "development";
for (const file of [".env.local", `.env.${mode}`, ".env"]) {
  dotenv.config({ path: file, quiet: true });
}

const toBool = (value, fallback) =>
  value === undefined ? fallback : ["1", "true", "yes"].includes(String(value).toLowerCase());

const isProd = process.env.NODE_ENV === "production";

if (isProd && !process.env.JWT_SECRET) {
  throw new Error("JWT_SECRET is required in production");
}

export const config = {
  isProd,
  port: Number(process.env.PORT) || 4000,
  mongoUri: process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/solvitup",
  jwtSecret: process.env.JWT_SECRET || "dev-only-secret-change-me",
  googleClientId: process.env.GOOGLE_CLIENT_ID || "",
  clientOrigins: (process.env.CLIENT_ORIGIN || "http://localhost:3000")
    .split(",")
    .map((s) => s.trim())
    .filter(Boolean),
  autoApprove: toBool(process.env.REVIEW_AUTO_APPROVE, true),
};