// backend/scripts/demo-reviews.js
// TEMPORARY helper to test the reviews section with lots of reviews.
//
//   node backend/scripts/demo-reviews.js add        -> adds 30 demo reviews (re-running resets them)
//   node backend/scripts/demo-reviews.js add 50     -> adds 50
//   node backend/scripts/demo-reviews.js remove     -> deletes ONLY the demo reviews + demo users
//
// Demo data is tagged with an email ending in @demo.invalid and a username starting with "demo_",
// so real reviews and real users are never touched. Delete this file after testing.
import mongoose from "mongoose";
import { config } from "../config.js";
import { connectDB } from "../db.js";
import { Review } from "../models/Review.js";
import { User } from "../models/User.js";
import { PRODUCTS } from "../data/catalog.js";

const DEMO_DOMAIN = "@demo.invalid";
const DEMO_USER = /^demo_/;

const NAMES = [
  "Aarav Sharma", "Priya Verma", "Rohan Gupta", "Sneha Patel", "Vikram Singh", "Ananya Iyer",
  "Karan Mehta", "Neha Joshi", "Arjun Reddy", "Pooja Nair", "Rahul Khanna", "Isha Kapoor",
  "Siddharth Rao", "Meera Das", "Aditya Jain", "Kavya Menon", "Manish Tiwari", "Riya Bansal",
  "Harsh Agarwal", "Divya Pillai", "Nikhil Chauhan", "Tanvi Desai", "Sahil Malhotra", "Shreya Ghosh",
  "Yash Thakur", "Simran Kaur", "Deepak Yadav", "Aisha Khan", "Varun Bhatt", "Ritu Saxena",
  "Amit Dubey", "Komal Sinha", "Gaurav Mishra", "Nidhi Arora", "Pranav Kulkarni", "Swati Pandey",
  "Mohit Chawla", "Jyoti Rawat", "Abhishek Soni", "Lakshmi Naidu",
];

const SERVICE_KEYS = [
  "website-development",
  "product-integration",
  "website-and-product-integration",
  "app-development",
];

const MESSAGES = [
  "Great work, the website was delivered on time and looks amazing.",
  "Very professional team. They understood our requirement quickly and the demo helped a lot.",
  "Our enquiries have doubled since the new site went live. Highly recommended!",
  "Smooth integration, no downtime at all. Support replies fast whenever we have a doubt.",
  "Good experience overall. A couple of small revisions were needed but they fixed everything quickly.",
  "The app works perfectly on both Android and iPhone. Clean design and very fast.",
  "Loved the free live demo before committing. Made the decision easy for us.",
  "Excellent communication from start to finish. Would definitely work with them again.",
  "Our old site was slow and confusing. The new one loads instantly and customers love it.",
  "Decent work and fair pricing. The team is friendly and always available on call.",
  "Best decision we made for our business this year. The booking system saves us hours every week.",
  "Really happy with the product integration. Setup was easy and the results were visible within days.",
  "They went above and beyond: suggested improvements we had not even thought about, and the final design looks premium. Everything from the first call to the final handover was smooth, the timeline was respected, and the support after launch has been just as good. Highly recommended for anyone who wants a modern, fast website.",
  "Thank you team, very satisfied.",
  "Fast delivery, neat code and a very responsive mobile layout.",
];

const pick = (arr, i) => arr[i % arr.length];

async function removeDemo() {
  const reviews = await Review.deleteMany({ email: { $regex: `${DEMO_DOMAIN.replace(".", "\\.")}$` } });
  const users = await User.deleteMany({ username: DEMO_USER });
  return { reviews: reviews.deletedCount, users: users.deletedCount };
}

async function addDemo(count) {
  await removeDemo(); // always start clean so re-running never duplicates

  const day = 24 * 60 * 60 * 1000;
  const now = Date.now();

  const users = await User.insertMany(
    Array.from({ length: count }, (_, i) => ({
      username: `demo_${i + 1}`,
      name: i < NAMES.length ? NAMES[i] : `${NAMES[i % NAMES.length]} ${Math.floor(i / NAMES.length) + 1}`,
      email: `demo-${i + 1}${DEMO_DOMAIN}`,
      picture: "", // initials avatar, no external image needed
    }))
  );

  const docs = users.map((u, i) => {
    const service = pick(SERVICE_KEYS, i * 3 + 1);
    const needsProduct = service.includes("product");
    const p = needsProduct ? pick(PRODUCTS, i) : null;
    // mostly 4 and 5 stars, a few 3s
    const rating = [5, 4, 5, 5, 4, 3, 5, 4][i % 8];
    const createdAt = new Date(now - i * 0.7 * day); // newest first, spread over the past weeks
    return {
      user: u._id,
      name: u.name,
      email: u.email,
      picture: "",
      service,
      product: p ? { key: p.key, name: p.name, link: p.link } : null,
      rating,
      message: pick(MESSAGES, i * 7 + 2),
      status: "approved",
      createdAt,
      updatedAt: createdAt,
    };
  });

  // collection.insertMany keeps our custom createdAt (mongoose would overwrite it with timestamps)
  await Review.collection.insertMany(docs);
  return docs.length;
}

const [, , command, arg] = process.argv;

try {
  await connectDB();
  console.log(`Database: ${config.mongoUri.replace(/\/\/[^@]*@/, "//***@")}`);

  if (command === "add") {
    const count = Math.min(200, Math.max(1, parseInt(arg, 10) || 30));
    const added = await addDemo(count);
    console.log(`Added ${added} demo reviews. Refresh the site to see them.`);
  } else if (command === "remove") {
    const r = await removeDemo();
    console.log(`Removed ${r.reviews} demo reviews and ${r.users} demo users.`);
  } else {
    console.log("Usage: node backend/scripts/demo-reviews.js add [count] | remove");
    process.exitCode = 1;
  }
} catch (err) {
  console.error("Failed:", err.message);
  process.exitCode = 1;
} finally {
  await mongoose.disconnect();
}