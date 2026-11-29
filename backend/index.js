// Local / normal server mode (npm run server). On Vercel this file is not used:
// app/api/[...path]/route.js calls buildApp() directly instead.
import { config } from "./config.js";
import { buildApp } from "./app.js";
import { connectDB } from "./db.js";

async function start() {
  await connectDB();
  const app = await buildApp();
  await app.listen({ port: config.port, host: "0.0.0.0" });
}

start().catch((err) => {
  console.error(err);
  process.exit(1);
});