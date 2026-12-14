// Order routes, mounted at /api/orders in app.js behind requireLogin, so every
// route here can rely on req.session.userId (#39).
// Orders are requests, not payments (README section 12, #36): an order is
// saved as "Received" and she invoices the customer afterwards, adding any
// shipping there. So totalCents is the item subtotal.
// The big rule: never trust prices from the browser. The browser only says
// which products and how many; every name and price comes from the database.

import { Router } from "express";
import { prisma } from "../db.js";
import { cleanText, optionalText } from "../validation.js";

const router = Router();

// The same limits the browser uses (CartContext.jsx and ProductPage.jsx).
const MAX_QUANTITY = 99;
const MAX_NOTE_LENGTH = 500;
// Real orders have a few lines. This stops a giant request.
const MAX_LINES = 50;

// POST /api/orders: place an order from the cart.
// Body: { deliveryMethod: "ship" or "pickup",
//         shipName, shipStreet, shipCity, shipState, shipZip (ship only),
//         customerNotes,
//         items: [{ productId, quantity, personalization }] }
// Success: 201 with { id }, the new order's number.
router.post("/", async (req, res) => {
  // Express 5 leaves req.body undefined when no JSON was sent.
  const body = req.body ?? {};

  // 1. Delivery. Shipping needs a whole address; pickup needs none.
  const deliveryMethod = body.deliveryMethod;
  if (deliveryMethod !== "ship" && deliveryMethod !== "pickup") {
    return res.status(400).json({ error: "Choose shipping or local pickup." });
  }
  let address = {};
  if (deliveryMethod === "ship") {
    address = {
      shipName: cleanText(body.shipName),
      shipStreet: cleanText(body.shipStreet),
      shipCity: cleanText(body.shipCity),
      shipState: cleanText(body.shipState),
      shipZip: cleanText(body.shipZip),
    };
    // Object.values gives the five values; .some is true if any is empty.
    if (Object.values(address).some((value) => !value)) {
      return res
        .status(400)
        .json({ error: "Please fill in the whole shipping address." });
    }
  }

  const customerNotes = optionalText(body.customerNotes);
  if (customerNotes && customerNotes.length > MAX_NOTE_LENGTH) {
    return res.status(400).json({
      error: `Order notes must be ${MAX_NOTE_LENGTH} characters or fewer.`,
    });
  }

  // 2. The cart lines.
  const lines = Array.isArray(body.items) ? body.items : [];
  if (lines.length === 0) {
    return res.status(400).json({ error: "Your cart is empty." });
  }
  if (lines.length > MAX_LINES) {
    return res
      .status(400)
      .json({ error: `An order can have at most ${MAX_LINES} lines.` });
  }

  // 3. Look up every product in one query. Only active (not hidden) ones
  //    count, so a product hidden since it went in the cart can't be ordered.
  //    line?.productId: ?. means a broken line (null) gives undefined
  //    instead of crashing.
  const ids = lines
    .map((line) => line?.productId)
    .filter((id) => Number.isInteger(id));
  const products = await prisma.product.findMany({
    where: { id: { in: ids }, isActive: true },
  });
  // A Map finds a product by id directly (the same idea as syncPrices).
  const byId = new Map(products.map((product) => [product.id, product]));

  // 4. Build the order lines from the DATABASE copy of each product.
  const items = [];
  for (const line of lines) {
    const product = byId.get(line?.productId);
    if (!product) {
      return res.status(400).json({
        error:
          "Some items in your cart are no longer available. Please check your cart.",
      });
    }

    const quantity = line.quantity;
    if (
      !Number.isInteger(quantity) ||
      quantity < 1 ||
      quantity > MAX_QUANTITY
    ) {
      return res
        .status(400)
        .json({ error: `Quantities must be from 1 to ${MAX_QUANTITY}.` });
    }

    // A note only counts for products that allow one.
    const personalization = product.allowsPersonalization
      ? optionalText(line.personalization)
      : null;
    if (personalization && personalization.length > MAX_NOTE_LENGTH) {
      return res.status(400).json({
        error: `Personalization notes must be ${MAX_NOTE_LENGTH} characters or fewer.`,
      });
    }

    items.push({
      productId: product.id,
      // Copies, so a later rename or price change doesn't rewrite this order.
      productName: product.name,
      priceCents: product.priceCents,
      quantity,
      personalization,
    });
  }

  // 5. The total, worked out here from the database prices.
  const totalCents = items.reduce(
    (total, item) => total + item.priceCents * item.quantity,
    0,
  );

  // 6. Save the order and all its lines together. A nested create is one
  //    database transaction: either everything is saved, or nothing is.
  //    status isn't set here: the schema's default is "Received".
  try {
    const order = await prisma.order.create({
      data: {
        userId: req.session.userId,
        deliveryMethod,
        ...address,
        customerNotes,
        totalCents,
        items: { create: items },
      },
    });
    res.status(201).json({ id: order.id });
  } catch (err) {
    // P2003 is Prisma's code for "the linked row doesn't exist": the
    // account was deleted after login. Same answer as GET /api/users/me.
    if (err.code === "P2003") {
      return res.status(404).json({ error: "Account not found." });
    }
    throw err;
  }
});

// GET /api/orders: the logged-in customer's own orders, newest first (#42).
// Only what the list on the profile page shows. Each order's full details
// come from GET /api/orders/:id.
router.get("/", async (req, res) => {
  const orders = await prisma.order.findMany({
    where: { userId: req.session.userId },
    // Ids count up, so the biggest id is the newest order.
    orderBy: { id: "desc" },
    // select: only these fields, not the address and notes.
    select: {
      id: true,
      status: true,
      totalCents: true,
      deliveryMethod: true,
      createdAt: true,
      // Just each line's quantity, to count the items below.
      items: { select: { quantity: true } },
    },
  });
  // Swap the items list for one number, e.g. 2 mugs + 1 shirt = 3.
  // ({ items, ...order }) takes items out and keeps the rest as `order`.
  res.json(
    orders.map(({ items, ...order }) => ({
      ...order,
      itemCount: items.reduce((total, item) => total + item.quantity, 0),
    })),
  );
});

// GET /api/orders/:id: one of the logged-in customer's own orders, with its
// lines (#41). Someone else's order gets the same 404 as one that doesn't
// exist, so nobody can try order numbers to see other customers' orders.
router.get("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id)) {
    return res.status(404).json({ error: "Order not found." });
  }

  // findFirst, not findUnique: the where checks userId as well as id, so
  // only an order that belongs to this customer is found.
  const order = await prisma.order.findFirst({
    where: { id, userId: req.session.userId },
    // Its lines too, in the order they were added.
    include: { items: { orderBy: { id: "asc" } } },
  });
  if (!order) {
    return res.status(404).json({ error: "Order not found." });
  }
  res.json(order);
});

export default router;
