import mongoose from "mongoose";
import { config } from "./config.js";
import { buildApp } from "./app.js";

async function start() {
  await mongoose.connect(config.mongoUri);
  const app = await buildApp();
  await app.listen({ port: config.port, host: "0.0.0.0" });
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});