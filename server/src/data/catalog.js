// Single source of truth for the review form (services + integration products).
// The frontend reads this through GET /api/meta, so edit it only here.
import "../config.js"; // makes sure .env is loaded before reading process.env below

export const SERVICES = [
  { key: "website-development", label: "Website Development", needsProduct: false },
  { key: "product-integration", label: "Product Integration", needsProduct: true },
  {
    key: "website-and-product-integration",
    label: "Website Development & Product Integration",
    needsProduct: true,
  },
  { key: "app-development", label: "App Development", needsProduct: false },
];

// The link is attached to the review automatically when the user picks the product.
export const PRODUCTS = [
  {
    key: "mockup-tshirt-design",
    name: "Mockup T-Shirt Design",
    link: process.env.PRODUCT_MOCKUP_URL || "https://example.com/mockup-tshirt-design",
  },
  {
    key: "astrology-app",
    name: "Astrology App",
    link: process.env.PRODUCT_ASTROLOGY_URL || "https://example.com/astrology-app",
  },
];

export const getService = (key) => SERVICES.find((s) => s.key === key);
export const getProduct = (key) => PRODUCTS.find((p) => p.key === key);