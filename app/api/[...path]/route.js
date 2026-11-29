// Vercel entry point: runs the whole Fastify backend inside a Next.js route.
// Every request to /api/* lands here and is handed to Fastify via app.inject().
import { buildApp } from "../../../backend/app.js";
import { connectDB } from "../../../backend/db.js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";
export const maxDuration = 30;

// Reused between requests while the serverless instance stays warm.
let appPromise;
function getApp() {
  if (!appPromise) {
    appPromise = buildApp().then(async (app) => {
      await app.ready();
      return app;
    });
    appPromise.catch(() => {
      appPromise = undefined; // let the next request retry
    });
  }
  return appPromise;
}

const SKIP_RESPONSE_HEADERS = new Set(["content-length", "transfer-encoding", "connection"]);
const NO_BODY_STATUS = new Set([101, 204, 205, 304]);

async function handler(request) {
  try {
    await connectDB();
    const app = await getApp();

    const url = new URL(request.url);
    const hasBody = request.method !== "GET" && request.method !== "HEAD";
    const payload = hasBody ? await request.text() : undefined;

    const headers = Object.fromEntries(request.headers);
    delete headers["content-length"]; // Fastify recalculates it from the payload

    const res = await app.inject({
      method: request.method,
      url: url.pathname + url.search,
      headers,
      payload,
    });

    const outHeaders = new Headers();
    for (const [key, value] of Object.entries(res.headers)) {
      if (SKIP_RESPONSE_HEADERS.has(key) || value === undefined) continue;
      if (Array.isArray(value)) value.forEach((v) => outHeaders.append(key, String(v)));
      else outHeaders.set(key, String(value));
    }

    return new Response(NO_BODY_STATUS.has(res.statusCode) ? null : res.rawPayload, {
      status: res.statusCode,
      headers: outHeaders,
    });
  } catch (err) {
    console.error("API error:", err);
    return Response.json({ error: "Something went wrong" }, { status: 500 });
  }
}

export {
  handler as GET,
  handler as POST,
  handler as PUT,
  handler as PATCH,
  handler as DELETE,
  handler as OPTIONS,
  handler as HEAD,
};