// Fills the database with sample products for development.
// Run with `npm run db:seed`. Uses the shared Prisma client from src/db.js.
// Images live in web/public/images/products/.

import { prisma } from "../src/db.js";

// Safety guard (#59): this file deletes every product and order item before
// adding the samples, so it only runs against the development database.
// The live database (/data/shop.db on Railway) is never touched.
if (!process.env.DATABASE_URL?.endsWith("dev.db")) {
  console.error(
    `Refusing to seed: DATABASE_URL is "${process.env.DATABASE_URL}", not the development dev.db.`,
  );
  process.exit(1);
}

const products = [
  {
    name: "Teacher Appreciation Tumbler",
    description:
      "20 oz stainless steel tumbler with a custom vinyl name and apple design.",
    priceCents: 2499,
    imageUrl: "/images/products/teacher-tumbler.svg",
    category: "Tumblers",
    allowsPersonalization: true,
    isFeatured: true,
  },
  {
    name: "Mama Bear T-Shirt",
    description:
      "Soft cotton tee with a heat-transfer vinyl design. Sizes S–XXL.",
    priceCents: 2200,
    imageUrl: "/images/products/mama-bear-shirt.svg",
    category: "Shirts",
  },
  {
    name: "Floral Car Decal",
    description:
      "Weatherproof vinyl decal, about 6 inches wide. Choose your color.",
    priceCents: 600,
    imageUrl: "/images/products/floral-decal.svg",
    category: "Decals",
    allowsPersonalization: true,
  },
  {
    name: "Family Name Wood Sign",
    description:
      "12 x 24 inch stained wood sign with your family name and established year.",
    priceCents: 4500,
    imageUrl: "/images/products/family-sign.svg",
    category: "Signs",
    allowsPersonalization: true,
    isFeatured: true,
  },
  {
    name: "Personalized Tote Bag",
    description:
      "Canvas tote with a name or monogram. Great for teachers and bridesmaids.",
    priceCents: 1800,
    imageUrl: "/images/products/tote-bag.svg",
    category: "Gifts",
    allowsPersonalization: true,
  },
];

// Start fresh each time so running the seed twice doesn't make duplicates.
// Order items point at products, so they have to go first.
await prisma.orderItem.deleteMany();
await prisma.product.deleteMany();

for (const product of products) {
  await prisma.product.create({ data: product });
}

console.log(`Seeded ${products.length} products.`);
await prisma.$disconnect();
