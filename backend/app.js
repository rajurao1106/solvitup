import Fastify from "fastify";
import cors from "@fastify/cors";
import rateLimit from "@fastify/rate-limit";
import { config } from "./config.js";
import authRoutes from "./routes/auth.js";
import reviewRoutes from "./routes/reviews.js";

export async function buildApp() {
  const app = Fastify({ logger: true, trustProxy: true });

  await app.register(cors, {
    origin: config.clientOrigins,
    methods: ["GET", "POST", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  });
  await app.register(rateLimit, { max: 120, timeWindow: "1 minute" });

  app.get("/health", async () => ({ ok: true }));
  app.get("/api/health", async () => ({ ok: true }));
  await app.register(authRoutes);
  await app.register(reviewRoutes);

  app.setErrorHandler((error, request, reply) => {
    request.log.error(error);
    const status = error.statusCode && error.statusCode < 500 ? error.statusCode : 500;
    reply.code(status).send({ error: status === 500 ? "Something went wrong" : error.message });
  });

  return app;
}