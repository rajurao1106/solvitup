import { config } from "../config.js";
import { PRODUCTS, SERVICES, getProduct, getService } from "../data/catalog.js";
import { requireAuth } from "../lib/auth.js";
import { Review } from "../models/Review.js";

// Never expose email or user id to the public.
const publicReview = (r) => ({
  id: String(r._id),
  name: r.name,
  picture: r.picture || "",
  service: r.service,
  serviceLabel: getService(r.service)?.label || r.service,
  product: r.product?.key ? { name: r.product.name, link: r.product.link } : null,
  rating: r.rating || null,
  message: r.message,
  createdAt: r.createdAt,
});

export default async function reviewRoutes(app) {
  // Services + products for the review form
  app.get("/api/meta", async () => ({
    services: SERVICES,
    products: PRODUCTS.map(({ key, name, link }) => ({ key, name, link })),
  }));

  // Hero avatars: total count, average rating + latest two reviewers
  app.get("/api/reviews/summary", async () => {
    const filter = { status: "approved" };
    const [total, latest, rated] = await Promise.all([
      Review.countDocuments(filter),
      Review.find(filter).sort({ createdAt: -1 }).limit(2),
      Review.find({ ...filter, rating: { $gte: 1 } }).select("rating").lean(),
    ]);
    const average = rated.length
      ? Math.round((rated.reduce((sum, r) => sum + r.rating, 0) / rated.length) * 10) / 10
      : null;
    return {
      total,
      average,
      latest: latest.map((r) => ({ id: String(r._id), name: r.name, picture: r.picture || "" })),
    };
  });

  // Reviewers section: all approved reviews, paginated
  app.get("/api/reviews", async (request) => {
    const page = Math.max(1, parseInt(request.query.page, 10) || 1);
    const limit = Math.min(50, Math.max(1, parseInt(request.query.limit, 10) || 24));
    const filter = { status: "approved" };

    const [total, items] = await Promise.all([
      Review.countDocuments(filter),
      Review.find(filter)
        .sort({ createdAt: -1 })
        .skip((page - 1) * limit)
        .limit(limit),
    ]);

    return {
      total,
      page,
      hasMore: page * limit < total,
      reviews: items.map(publicReview),
    };
  });

  // The signed-in user's own review (to pre-fill the form)
  app.get("/api/reviews/mine", { preHandler: requireAuth }, async (request) => {
    const review = await Review.findOne({ user: request.user._id });
    return {
      review: review
        ? {
            ...publicReview(review),
            productKey: review.product?.key || "",
            status: review.status,
          }
        : null,
    };
  });

  // Create (or update) the signed-in user's review
  app.post("/api/reviews", { preHandler: requireAuth }, async (request, reply) => {
    const { service, productKey, message } = request.body || {};

    const rating = Number(request.body?.rating);
    if (!Number.isInteger(rating) || rating < 1 || rating > 5) {
      return reply.code(400).send({ error: "Please give a star rating (1 to 5)" });
    }

    const svc = getService(service);
    if (!svc) return reply.code(400).send({ error: "Please select a service" });

    let product = null;
    if (svc.needsProduct) {
      const found = getProduct(productKey);
      if (!found) return reply.code(400).send({ error: "Please select a product" });
      // the link is attached by the server, never trusted from the client
      product = { key: found.key, name: found.name, link: found.link };
    }

    const text = String(message || "").trim();
    if (text.length < 10) {
      return reply.code(400).send({ error: "Review must be at least 10 characters" });
    }
    if (text.length > 1000) {
      return reply.code(400).send({ error: "Review must be under 1000 characters" });
    }

    const user = request.user;
    const review = await Review.findOneAndUpdate(
      { user: user._id },
      {
        $set: {
          name: user.name,
          email: user.email || "",
          picture: user.picture || "",
          service: svc.key,
          product,
          rating,
          message: text,
          status: config.autoApprove ? "approved" : "pending",
        },
        $setOnInsert: { user: user._id },
      },
      { upsert: true, new: true }
    );

    return { review: publicReview(review), status: review.status };
  });
}