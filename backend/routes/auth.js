import bcrypt from "bcryptjs";
import { OAuth2Client } from "google-auth-library";
import { config } from "../config.js";
import { User } from "../models/User.js";
import { publicUser, requireAuth, signToken } from "../lib/auth.js";

const googleClient = new OAuth2Client(config.googleClientId);

const USERNAME_RE = /^[a-z0-9_.]{3,30}$/;

// stricter limit on login-type routes (brute force protection)
const authLimit = { config: { rateLimit: { max: 15, timeWindow: "1 minute" } } };

export default async function authRoutes(app) {
  // ---- Sign up with username + password ----
  app.post("/api/auth/register", authLimit, async (request, reply) => {
    const { username = "", password = "" } = request.body || {};
    const uname = String(username).trim().toLowerCase();

    if (!USERNAME_RE.test(uname)) {
      return reply.code(400).send({
        error: "Username must be 3-30 characters: letters, numbers, dot or underscore",
      });
    }
    if (String(password).length < 6 || String(password).length > 72) {
      return reply.code(400).send({ error: "Password must be 6-72 characters" });
    }
    if (await User.exists({ username: uname })) {
      return reply.code(409).send({ error: "This username is already taken" });
    }

    const user = await User.create({
      username: uname,
      name: uname,
      passwordHash: await bcrypt.hash(String(password), 10),
    });

    return { token: signToken(user), user: publicUser(user) };
  });

  // ---- Sign in with username + password ----
  app.post("/api/auth/login", authLimit, async (request, reply) => {
    const { username = "", password = "" } = request.body || {};
    const user = await User.findOne({ username: String(username).trim().toLowerCase() }).select(
      "+passwordHash"
    );

    const ok = user?.passwordHash && (await bcrypt.compare(String(password), user.passwordHash));
    if (!ok) return reply.code(401).send({ error: "Wrong username or password" });

    return { token: signToken(user), user: publicUser(user) };
  });

  // ---- Sign in with Google (frontend sends the Google ID token "credential") ----
  app.post("/api/auth/google", authLimit, async (request, reply) => {
    const { credential } = request.body || {};
    if (!credential) return reply.code(400).send({ error: "Missing Google credential" });
    if (!config.googleClientId) {
      return reply.code(500).send({ error: "GOOGLE_CLIENT_ID is not set on the server" });
    }

    let payload;
    try {
      const ticket = await googleClient.verifyIdToken({
        idToken: credential,
        audience: config.googleClientId,
      });
      payload = ticket.getPayload();
    } catch {
      return reply.code(401).send({ error: "Google sign-in failed, please try again" });
    }

    const user = await User.findOneAndUpdate(
      { googleId: payload.sub },
      {
        $set: {
          email: payload.email,
          name: payload.name || payload.email,
          picture: payload.picture || "",
        },
        $setOnInsert: { googleId: payload.sub },
      },
      { upsert: true, new: true }
    );

    return { token: signToken(user), user: publicUser(user) };
  });

  // ---- Current user (used to restore the session on page load) ----
  app.get("/api/auth/me", { preHandler: requireAuth }, async (request) => ({
    user: publicUser(request.user),
  }));
}