// Admin routes, mounted at /api/admin in app.js behind requireLogin and
// requireAdmin (#45), so only the shop owner reaches anything in here.
// Phase 6 fills it in: products (#47-#49) and orders (#51, #52).

import { Router } from "express";
import { prisma } from "../db.js";
import { withPicture } from "../photoFiles.js";
import { cleanText } from "../validation.js";
import { ORDER_STATUSES } from "../orderStatuses.js";

const router = Router();

// Limits for the product form (#48). The form in the browser uses the same.
const MAX_NAME_LENGTH = 80;
const MAX_DESCRIPTION_LENGTH = 2000;
const MAX_CATEGORY_LENGTH = 40;
// $10,000.00, in cents.
const MAX_PRICE_CENTS = 1000000;
// A new product's picture until a library photo is chosen. The file is in
// web/public/images/products/.
const PLACEHOLDER_IMAGE = "/images/products/placeholder.svg";

// Checks the product form, for both add and edit (#48). Returns
// { error: "message" } for the first problem found, or { data } with the
// cleaned values, ready for Prisma. The price arrives as whole cents: the
// browser turns "24.99" into 2499.
async function productFields(body) {
  const name = cleanText(body.name);
  const description = cleanText(body.description);
  const category = cleanText(body.category);
  const { priceCents, allowsPersonalization, isFeatured } = body;
  // A missing photoId means "no photo", the same as null.
  const photoId = body.photoId ?? null;

  if (!name) return { error: "Please enter a name." };
  if (name.length > MAX_NAME_LENGTH) {
    return {
      error: `The name must be ${MAX_NAME_LENGTH} characters or fewer.`,
    };
  }
  if (!description) return { error: "Please enter a description." };
  if (description.length > MAX_DESCRIPTION_LENGTH) {
    return {
      error: `The description must be ${MAX_DESCRIPTION_LENGTH} characters or fewer.`,
    };
  }
  if (!category) return { error: "Please enter a category." };
  if (category.length > MAX_CATEGORY_LENGTH) {
    return {
      error: `The category must be ${MAX_CATEGORY_LENGTH} characters or fewer.`,
    };
  }
  if (
    !Number.isInteger(priceCents) ||
    priceCents < 1 ||
    priceCents > MAX_PRICE_CENTS
  ) {
    return { error: "Please enter a price from $0.01 to $10,000.00." };
  }
  // typeof checks for a real true or false, so "yes" or 1 is refused.
  if (
    typeof allowsPersonalization !== "boolean" ||
    typeof isFeatured !== "boolean"
  ) {
    return { error: "Personalization and Featured must be yes or no." };
  }
  if (photoId !== null) {
    if (!Number.isInteger(photoId)) {
      return { error: "Choose a photo from the library, or No photo." };
    }
    const photo = await prisma.photo.findUnique({ where: { id: photoId } });
    if (!photo) {
      return { error: "That photo is no longer in the library." };
    }
  }

  return {
    data: {
      name,
      description,
      category,
      priceCents,
      allowsPersonalization,
      isFeatured,
      photoId,
    },
  };
}

// GET /api/admin/products: every product, hidden ones too (#47), for her
// product list. Sorted by category, then name, so similar things sit
// together. Each gets the same picture fields the shop uses (withPicture).
router.get("/products", async (req, res) => {
  const products = await prisma.product.findMany({
    orderBy: [{ category: "asc" }, { name: "asc" }],
    include: { photo: true },
  });
  res.json(products.map(withPicture));
});

// GET /api/admin/products/:id: one product, hidden or not, for the edit
// form (#48). It includes photoId, so the form knows which photo is chosen.
router.get("/products/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(404).json({ error: "Product not found." });
  }
  const product = await prisma.product.findUnique({
    where: { id },
    include: { photo: true },
  });
  if (!product) {
    return res.status(404).json({ error: "Product not found." });
  }
  res.json(withPicture(product));
});

// POST /api/admin/products: add a product (#48). It starts visible (the
// schema's default) with the placeholder picture as imageUrl, which shows
// until a library photo is chosen. Answers 201 with the new product.
router.post("/products", async (req, res) => {
  // Express 5 leaves req.body undefined when no JSON was sent.
  const { error, data } = await productFields(req.body ?? {});
  if (error) {
    return res.status(400).json({ error });
  }
  const product = await prisma.product.create({
    data: { ...data, imageUrl: PLACEHOLDER_IMAGE },
  });
  res.status(201).json(product);
});

// PUT /api/admin/products/:id: save changes to a product (#48). Only the
// form's fields change. isActive (Hide/Show, #49) and imageUrl are kept.
router.put("/products/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(404).json({ error: "Product not found." });
  }
  const { error, data } = await productFields(req.body ?? {});
  if (error) {
    return res.status(400).json({ error });
  }
  try {
    const product = await prisma.product.update({ where: { id }, data });
    res.json(product);
  } catch (err) {
    // P2025 is Prisma's code for "no row to update": no product has that id.
    if (err.code === "P2025") {
      return res.status(404).json({ error: "Product not found." });
    }
    throw err;
  }
});

// PUT /api/admin/products/:id/active: hide a product from the shop or show
// it again (#49), with { isActive: true } or { isActive: false }. Nothing is
// deleted, and old orders keep their own copy of the name and price. Answers
// with the product in the list's format, so the page can swap in the row.
router.put("/products/:id/active", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(404).json({ error: "Product not found." });
  }
  // Express 5 leaves req.body undefined when no JSON was sent.
  const { isActive } = req.body ?? {};
  if (typeof isActive !== "boolean") {
    return res.status(400).json({ error: "isActive must be true or false." });
  }
  try {
    const product = await prisma.product.update({
      where: { id },
      data: { isActive },
      include: { photo: true },
    });
    res.json(withPicture(product));
  } catch (err) {
    // P2025: no product has that id.
    if (err.code === "P2025") {
      return res.status(404).json({ error: "Product not found." });
    }
    throw err;
  }
});

// GET /api/admin/orders: every customer's orders, newest first (#51), for
// her order list. ?status=Received (or any status in orderStatuses.js)
// shows only those. An unknown status is a 400, so a typo in the URL doesn't
// look like "no orders". Each order gets the customer's name and email, and
// itemCount (the quantities added up, as in GET /api/orders).
router.get("/orders", async (req, res) => {
  const { status } = req.query;
  if (status !== undefined && !ORDER_STATUSES.includes(status)) {
    return res.status(400).json({ error: "Unknown order status." });
  }
  const orders = await prisma.order.findMany({
    // An empty where matches every order.
    where: status ? { status } : {},
    orderBy: { id: "desc" },
    select: {
      id: true,
      status: true,
      totalCents: true,
      deliveryMethod: true,
      createdAt: true,
      user: { select: { firstName: true, lastName: true, email: true } },
      items: { select: { quantity: true } },
    },
  });
  res.json(
    orders.map(({ items, ...order }) => ({
      ...order,
      itemCount: items.reduce((total, item) => total + item.quantity, 0),
    })),
  );
});

// GET /api/admin/orders/:id: one order, anyone's (#51), with its items and
// the customer's contact details, so she can send the invoice.
router.get("/orders/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(404).json({ error: "Order not found." });
  }
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      items: { orderBy: { id: "asc" } },
      // select, so the password hash and address never leave the server.
      user: {
        select: { firstName: true, lastName: true, email: true, phone: true },
      },
    },
  });
  if (!order) {
    return res.status(404).json({ error: "Order not found." });
  }
  res.json(order);
});

// PUT /api/admin/orders/:id/status: move an order to another status (#52),
// with { "status": "In Progress" }. Only the statuses in orderStatuses.js
// are allowed, and the last step must match the delivery: a pickup order
// can't be Shipped, and a shipped one can't be Picked Up. Any status can be
// chosen again later, so a mistake is easy to undo. The customer's order
// page shows the new status the next time it loads.
router.put("/orders/:id/status", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(404).json({ error: "Order not found." });
  }
  // Express 5 leaves req.body undefined when no JSON was sent.
  const { status } = req.body ?? {};
  if (!ORDER_STATUSES.includes(status)) {
    return res.status(400).json({ error: "Unknown order status." });
  }
  const order = await prisma.order.findUnique({
    where: { id },
    select: { deliveryMethod: true },
  });
  if (!order) {
    return res.status(404).json({ error: "Order not found." });
  }
  const isShip = order.deliveryMethod === "ship";
  if (status === (isShip ? "Picked Up" : "Shipped")) {
    return res.status(400).json({
      error: isShip
        ? "This order is being shipped, so it can't be Picked Up."
        : "This order is for pickup, so it can't be Shipped.",
    });
  }
  const updated = await prisma.order.update({
    where: { id },
    data: { status },
    select: { id: true, status: true, updatedAt: true },
  });
  res.json(updated);
});

export default router;
