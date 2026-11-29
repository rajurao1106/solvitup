import jwt from "jsonwebtoken";
import { config } from "../config.js";
import { User } from "../models/User.js";

export const signToken = (user) =>
  jwt.sign({ sub: String(user._id) }, config.jwtSecret, { expiresIn: "30d" });

export const publicUser = (user) => ({
  id: String(user._id),
  name: user.name,
  picture: user.picture || "",
  username: user.username || null,
});

// Fastify preHandler: requires "Authorization: Bearer <token>"
export async function requireAuth(request, reply) {
  const header = request.headers.authorization || "";
  const token = header.startsWith("Bearer ") ? header.slice(7) : "";
  if (!token) return reply.code(401).send({ error: "Please sign in first" });

  try {
    const payload = jwt.verify(token, config.jwtSecret);
    const user = await User.findById(payload.sub);
    if (!user) return reply.code(401).send({ error: "Account not found" });
    request.user = user;
  } catch {
    return reply.code(401).send({ error: "Session expired, please sign in again" });
  }
}