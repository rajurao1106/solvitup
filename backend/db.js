import mongoose from "mongoose";
import { config } from "./config.js";

// Serverless functions start and stop all the time. Keeping the connection on
// globalThis lets a warm instance reuse it instead of opening a new one per request.
const cache = globalThis.__mongooseCache || (globalThis.__mongooseCache = { promise: null });

export async function connectDB() {
  if (mongoose.connection.readyState === 1) return mongoose;

  if (!cache.promise) {
    cache.promise = mongoose
      .connect(config.mongoUri, {
        serverSelectionTimeoutMS: 8000,
        maxPoolSize: 5,
      })
      .catch((err) => {
        cache.promise = null; // retry on the next request
        throw err;
      });
  }

  await cache.promise;
  return mongoose;
}