import "server-only";
import { createHmac, randomBytes } from "node:crypto";
import { ObjectId } from "mongodb";
import { getDatabase, getMongoClient } from "../lib/mongodb";
import {
  hasActiveOrderStockReservation,
  getOrderStockReservations,
  isAllowedOrderStatusTransition,
  mergeTrackingInfo,
  ORDER_STATUSES,
  UNRECOGNIZED_ORDER_STATUS_FILTER,
} from "../lib/order-update.mjs";
import { getProductImageUrls } from "../lib/product-validation";
import { getProductsCollection } from "./Product";

const globalForOrders = globalThis;
const COLLECTION_PROMISE_KEY = "__kCollectionOrdersCollectionPromise";
const RATE_LIMIT_COLLECTION_KEY = "__kCollectionTrackRateLimitsPromise";
export { ORDER_STATUSES };
const PAYMENT_STATUS_TRANSITIONS = {
  pending: ["paid"],
  pending_verification: ["paid", "failed"],
  paid: ["refunded"],
  failed: [],
  refunded: [],
};

export class OrderValidationError extends Error {
  constructor(message) {
    super(message);
    this.name = "OrderValidationError";
    this.status = 400;
  }
}

export class OrderConflictError extends Error {
  constructor(message) {
    super(message);
    this.name = "OrderConflictError";
    this.status = 409;
  }
}

export class OrderStockError extends Error {
  constructor(message) {
    super(message);
    this.name = "OrderStockError";
    this.status = 409;
  }
}

export async function getOrdersCollection() {
  if (!globalForOrders[COLLECTION_PROMISE_KEY]) {
    const collectionPromise = (async () => {
      const database = await getDatabase();
      const collection = database.collection("orders");
      await collection.createIndex(
        { trackingId: 1 },
        { unique: true, name: "order_tracking_id_unique" },
      );
      await collection.createIndex(
        { idempotencyKey: 1 },
        {
          unique: true,
          name: "order_idempotency_key_unique",
          partialFilterExpression: { idempotencyKey: { $type: "string" } },
        },
      );
      await collection.createIndex(
        { userId: 1, createdAt: -1 },
        { name: "order_user_created" },
      );
      await collection.createIndex(
        { status: 1, createdAt: -1 },
        { name: "order_status_created" },
      );
      return collection;
    })();

    globalForOrders[COLLECTION_PROMISE_KEY] = collectionPromise;
    void collectionPromise.catch(() => {
      if (globalForOrders[COLLECTION_PROMISE_KEY] === collectionPromise) {
        delete globalForOrders[COLLECTION_PROMISE_KEY];
      }
    });
  }

  return globalForOrders[COLLECTION_PROMISE_KEY];
}

export async function getTrackingRateLimitCollection() {
  if (!globalForOrders[RATE_LIMIT_COLLECTION_KEY]) {
    const collectionPromise = (async () => {
      const database = await getDatabase();
      const collection = database.collection("trackingRateLimits");
      await collection.createIndex(
        { expiresAt: 1 },
        { expireAfterSeconds: 0, name: "tracking_rate_limit_expiry" },
      );
      return collection;
    })();

    globalForOrders[RATE_LIMIT_COLLECTION_KEY] = collectionPromise;
    void collectionPromise.catch(() => {
      if (globalForOrders[RATE_LIMIT_COLLECTION_KEY] === collectionPromise) {
        delete globalForOrders[RATE_LIMIT_COLLECTION_KEY];
      }
    });
  }

  return globalForOrders[RATE_LIMIT_COLLECTION_KEY];
}

export function newTrackingId() {
  return `KC-${randomBytes(24).toString("hex").toUpperCase()}`;
}

async function adjustOrderStock(order, products, session, adjustment) {
  const quantities = new Map();
  for (const item of getOrderStockReservations(order)) {
    if (
      !item.productId ||
      !ObjectId.isValid(item.productId) ||
      !Number.isSafeInteger(item.quantity) ||
      item.quantity <= 0
    ) {
      continue;
    }
    const productId = item.productId.toString();
    quantities.set(productId, (quantities.get(productId) || 0) + item.quantity);
  }
  if (!quantities.size) return false;

  const productIds = [...quantities.keys()].map((id) => new ObjectId(id));
  const inventory = await products
    .find(
      { _id: { $in: productIds } },
      { session, projection: { stock: 1 } },
    )
    .toArray();
  const inventoryById = new Map(
    inventory.map((product) => [product._id.toString(), product]),
  );
  let adjusted = false;

  for (const [productId, quantity] of quantities) {
    const product = inventoryById.get(productId);
    if (!product || !Number.isSafeInteger(product.stock)) continue;

    const isRestoring = adjustment === "restore";
    const result = await products.updateOne(
      {
        _id: product._id,
        ...(isRestoring
          ? { stock: { $type: "number" } }
          : { stock: { $gte: quantity } }),
      },
      {
        $inc: { stock: isRestoring ? quantity : -quantity },
        $set: { updatedAt: new Date() },
      },
      { session },
    );
    if (!isRestoring && result.matchedCount !== 1) {
      throw new OrderStockError(
        `${product.name || "A product"} does not have enough stock to reopen this order.`,
      );
    }
    adjusted = true;
  }

  return adjusted;
}

export function serializeOrder(order, { admin = false } = {}) {
  if (!order) return null;

  const serialized = {
    id: order._id.toString(),
    trackingId: order.trackingId,
    status: order.status,
    createdAt: order.createdAt,
    updatedAt: order.updatedAt,
    items: order.items.map((item) => ({
      productId: item.productId?.toString?.() || null,
      name: item.name,
      image: item.image,
      size: item.size,
      color: item.color,
      quantity: item.quantity,
      unitPrice: item.unitPrice,
      lineTotal: item.lineTotal,
    })),
    pricing: order.pricing,
    total: order.total,
    payment: {
      method: order.payment.method,
      status: order.payment.status,
      senderName: order.payment.senderName || null,
      transactionId: order.payment.transactionId || null,
      screenshotInfo: order.payment.screenshot
        ? {
            name: order.payment.screenshot.name,
            type: order.payment.screenshot.type,
            size: order.payment.screenshot.size,
          }
        : null,
    },
    statusHistory: (order.statusHistory || []).map((entry) => ({
      status: entry.status,
      timestamp: entry.timestamp,
      updatedBy: entry.updatedBy,
      ...(admin && entry.note ? { note: entry.note } : {}),
    })),
  };

  if (order.customer) serialized.customer = order.customer;
  if (admin && order.trackingInfo) serialized.trackingInfo = order.trackingInfo;
  return serialized;
}

export async function createOrder({
  userId,
  idempotencyKey,
  customer,
  items,
  payment,
}) {
  const [orders, products, client] = await Promise.all([
    getOrdersCollection(),
    getProductsCollection(),
    getMongoClient(),
  ]);
  const session = client.startSession();
  let createdOrder;
  let wasCreated = false;

  try {
    await session.withTransaction(async () => {
      const existing = await orders.findOne(
        { idempotencyKey },
        { session },
      );
      if (existing) {
        if (
          (existing.userId?.toString() || null) !==
          (userId?.toString() || null)
        ) {
          throw new OrderConflictError(
            "This submission key has already been used.",
          );
        }
        createdOrder = existing;
        return;
      }

      const requestedItems = items.map((item) => ({
        ...item,
        productObjectId: new ObjectId(item.productId),
      }));
      const uniqueIds = [
        ...new Map(
          requestedItems.map((item) => [
            item.productId,
            item.productObjectId,
          ]),
        ).values(),
      ];
      const productDocuments = await products
        .find(
          { _id: { $in: uniqueIds }, status: "active" },
          { session },
        )
        .toArray();
      const productById = new Map(
        productDocuments.map((product) => [product._id.toString(), product]),
      );
      const snapshotItems = requestedItems.map((item) => {
        const product = productById.get(item.productId);
        if (!product) {
          throw new OrderValidationError(
            "A selected product is no longer available.",
          );
        }

        if (
          item.size &&
          (!Array.isArray(product.sizes) || !product.sizes.includes(item.size))
        ) {
          throw new OrderValidationError(
            `The selected size is not available for ${product.name}.`,
          );
        }

        const selectedColor = item.color || "";
        if (
          selectedColor &&
          Array.isArray(product.colors) &&
          product.colors.length > 0 &&
          !product.colors.some((color) => color.name === selectedColor)
        ) {
          throw new OrderValidationError(
            `The selected color is not available for ${product.name}.`,
          );
        }

        const unitPrice = product.salePrice ?? product.price;
        return {
          productId: product._id,
          name: product.name || product.title || "",
          image: getProductImageUrls(product)[0] || "",
          size: item.size || "",
          color: selectedColor,
          quantity: item.quantity,
          unitPrice,
          lineTotal: unitPrice * item.quantity,
        };
      });

      const quantitiesByProduct = new Map();
      for (const item of requestedItems) {
        quantitiesByProduct.set(
          item.productId,
          (quantitiesByProduct.get(item.productId) || 0) + item.quantity,
        );
      }

      const stockReservations = [];
      for (const [productId, quantity] of quantitiesByProduct) {
        const product = productById.get(productId);
        if (product.stock == null) continue;

        const reservation = await products.updateOne(
          {
            _id: product._id,
            status: "active",
            stock: { $gte: quantity },
          },
          { $inc: { stock: -quantity }, $set: { updatedAt: new Date() } },
          { session },
        );
        if (reservation.matchedCount !== 1) {
          throw new OrderStockError(
            `${product.name} does not have enough stock for this order.`,
          );
        }
        stockReservations.push({ productId: product._id, quantity });
      }

      const subtotal = snapshotItems.reduce(
        (total, item) => total + item.lineTotal,
        0,
      );
      const now = new Date();
      const order = {
        userId: userId || null,
        idempotencyKey,
        trackingId: newTrackingId(),
        customer,
        items: snapshotItems,
        pricing: { subtotal, shipping: 0, total: subtotal },
        total: subtotal,
        payment,
        status: "pending",
        statusHistory: [
          {
            status: "pending",
            timestamp: now,
            updatedBy: "system",
            note: "Order placed.",
          },
        ],
        trackingInfo: null,
        stockReservationActive: stockReservations.length > 0,
        stockReservations,
        createdAt: now,
        updatedAt: now,
      };

      const result = await orders.insertOne(order, { session });
      createdOrder = { ...order, _id: result.insertedId };
      wasCreated = true;
    });

    return { order: createdOrder, created: wasCreated };
  } catch (error) {
    if (error?.code === 11000) {
      const existing = await orders.findOne({ idempotencyKey });
      if (existing) {
        if (
          (existing.userId?.toString() || null) !==
          (userId?.toString() || null)
        ) {
          throw new OrderConflictError(
            "This submission key has already been used.",
          );
        }
        return { order: existing, created: false };
      }
    }
    throw error;
  } finally {
    await session.endSession();
  }
}

export async function findOrderById(id) {
  if (!ObjectId.isValid(id)) return null;
  const orders = await getOrdersCollection();
  return orders.findOne({ _id: new ObjectId(id) });
}

export async function listOrdersForUser(userId, { limit = 50, skip = 0 } = {}) {
  const orders = await getOrdersCollection();
  return orders
    .find({ userId: new ObjectId(userId) })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .toArray();
}

export async function findUserOrderById(id, userId) {
  if (!ObjectId.isValid(id)) return null;
  const orders = await getOrdersCollection();
  return orders.findOne({
    _id: new ObjectId(id),
    userId: new ObjectId(userId),
  });
}

export async function listAdminOrders({
  query = "",
  status = "",
  from = "",
  to = "",
  limit = 50,
  skip = 0,
} = {}) {
  const orders = await getOrdersCollection();
  const filter = {};
  if (status === UNRECOGNIZED_ORDER_STATUS_FILTER) {
    filter.status = { $nin: ORDER_STATUSES };
  } else if (status) {
    filter.status = status;
  }
  if (from || to) {
    filter.createdAt = {};
    if (from) filter.createdAt.$gte = new Date(`${from}T00:00:00.000Z`);
    if (to) filter.createdAt.$lte = new Date(`${to}T23:59:59.999Z`);
  }
  if (query) {
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    filter.$or = [
      { trackingId: { $regex: escaped, $options: "i" } },
      { "customer.fullName": { $regex: escaped, $options: "i" } },
      { "customer.email": { $regex: escaped, $options: "i" } },
    ];
  }

  return orders
    .find(filter)
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit)
    .toArray();
}

export async function findPublicTrackingOrder(trackingId) {
  const orders = await getOrdersCollection();
  return orders.findOne(
    { trackingId },
    {
      projection: {
        _id: 0,
        trackingId: 1,
        status: 1,
        createdAt: 1,
        "items.name": 1,
        "items.image": 1,
        "items.size": 1,
        "items.color": 1,
        "items.quantity": 1,
        "items.unitPrice": 1,
        "items.lineTotal": 1,
        "statusHistory.status": 1,
        "statusHistory.timestamp": 1,
        "trackingInfo.carrier": 1,
        "trackingInfo.trackingNumber": 1,
        "trackingInfo.trackingUrl": 1,
        "trackingInfo.estimatedDelivery": 1,
      },
    },
  );
}

export async function updateOrderByAdmin(id, changes) {
  if (!ObjectId.isValid(id)) return { notFound: true };

  const [orders, products, client] = await Promise.all([
    getOrdersCollection(),
    getProductsCollection(),
    getMongoClient(),
  ]);
  const session = client.startSession();
  let outcome;

  try {
    await session.withTransaction(async () => {
      const order = await orders.findOne(
        { _id: new ObjectId(id) },
        { session },
      );
      if (!order) {
        outcome = { notFound: true };
        return;
      }

      const nextStatus = changes.status ?? order.status;
      const statusChanged = nextStatus !== order.status;
      if (
        statusChanged &&
        !isAllowedOrderStatusTransition(order.status, nextStatus)
      ) {
        throw new OrderConflictError(
          `Order status cannot change from ${order.status} to ${nextStatus}.`,
        );
      }

      if (changes.paymentStatus) {
        const currentPaymentStatus = order.payment.status;
        if (
          changes.paymentStatus !== currentPaymentStatus &&
          !PAYMENT_STATUS_TRANSITIONS[currentPaymentStatus]?.includes(
            changes.paymentStatus,
          )
        ) {
          throw new OrderConflictError(
            `Payment status cannot change from ${currentPaymentStatus} to ${changes.paymentStatus}.`,
          );
        }
        if (
          changes.paymentStatus !== currentPaymentStatus &&
          changes.paymentStatus === "paid" &&
          ((order.payment.method === "cod" && nextStatus !== "delivered") ||
            (order.payment.method !== "cod" &&
              currentPaymentStatus !== "pending_verification"))
        ) {
          throw new OrderConflictError(
            "Payment can only be marked paid after it has been received and verified.",
          );
        }
        if (
          changes.paymentStatus !== currentPaymentStatus &&
          changes.paymentStatus === "failed" &&
          order.payment.method === "cod"
        ) {
          throw new OrderConflictError(
            "Cash on Delivery orders cannot be marked as failed payment.",
          );
        }
      }

      if (
        nextStatus === "cancelled" &&
        order.payment.status === "paid" &&
        changes.paymentStatus !== "refunded"
      ) {
        throw new OrderConflictError(
          "Refund the paid order before cancelling it.",
        );
      }

      const nextPaymentStatus = changes.paymentStatus || order.payment.status;
      const update = { updatedAt: new Date() };
      let stockReservationActive = hasActiveOrderStockReservation(order);
      if (statusChanged) {
        update.status = nextStatus;
        if (nextStatus === "cancelled" && stockReservationActive) {
          await adjustOrderStock(order, products, session, "restore");
          stockReservationActive = false;
        } else if (
          order.status === "cancelled" &&
          nextStatus !== "cancelled" &&
          !stockReservationActive
        ) {
          stockReservationActive = await adjustOrderStock(
            order,
            products,
            session,
            "reserve",
          );
        }
        update.stockReservationActive = stockReservationActive;
      }
      if (changes.paymentStatus) {
        update["payment.status"] = changes.paymentStatus;
      }
      if (changes.trackingInfo) {
        update.trackingInfo = mergeTrackingInfo(
          order.trackingInfo,
          changes.trackingInfo,
        );
      }

      const operations = { $set: update };
      if (statusChanged) {
        operations.$push = {
          statusHistory: {
            status: nextStatus,
            timestamp: update.updatedAt,
            updatedBy: "admin",
            ...(changes.note ? { note: changes.note } : {}),
          },
        };
      }

      const changed = await orders.updateOne(
        {
          _id: order._id,
          status: order.status,
          ...(order.updatedAt ? { updatedAt: order.updatedAt } : {}),
        },
        operations,
        { session },
      );
      if (changed.modifiedCount !== 1) {
        throw new OrderConflictError(
          "This order changed while you were updating it. Refresh and try again.",
        );
      }

      outcome = {
        order: await orders.findOne({ _id: order._id }, { session }),
      };
    });
    return outcome;
  } finally {
    await session.endSession();
  }
}

export async function deleteOrderByAdmin(id) {
  if (!ObjectId.isValid(id)) return { notFound: true };

  const [orders, products, client] = await Promise.all([
    getOrdersCollection(),
    getProductsCollection(),
    getMongoClient(),
  ]);
  const session = client.startSession();
  let outcome;

  try {
    await session.withTransaction(async () => {
      const order = await orders.findOne(
        { _id: new ObjectId(id) },
        { session },
      );
      if (!order) {
        outcome = { notFound: true };
        return;
      }

      if (
        order.status !== "cancelled" &&
        hasActiveOrderStockReservation(order)
      ) {
        await adjustOrderStock(order, products, session, "restore");
      }

      const deleted = await orders.deleteOne(
        {
          _id: order._id,
          status: order.status,
          ...(order.updatedAt ? { updatedAt: order.updatedAt } : {}),
        },
        { session },
      );
      if (deleted.deletedCount !== 1) {
        throw new OrderConflictError(
          "This order changed while you were deleting it. Refresh and try again.",
        );
      }

      outcome = { deleted: true };
    });
    return outcome;
  } finally {
    await session.endSession();
  }
}

export async function getAdminOrderOverview() {
  const orders = await getOrdersCollection();
  const products = await getProductsCollection();
  const [totalOrders, statusCounts, totals, recentOrders, recentProducts] =
    await Promise.all([
      orders.countDocuments(),
      orders
        .aggregate([
          { $group: { _id: "$status", count: { $sum: 1 } } },
        ])
        .toArray(),
      orders
        .aggregate([
          { $match: { status: { $ne: "cancelled" } } },
          { $group: { _id: null, sales: { $sum: "$total" } } },
        ])
        .toArray(),
      orders.find({}).sort({ createdAt: -1 }).limit(5).toArray(),
      products.find({ kind: { $ne: "system" } }).sort({ updatedAt: -1 }).limit(5).toArray(),
    ]);

  return {
    totalOrders,
    totalProducts: await products.countDocuments({ kind: { $ne: "system" } }),
    ordersByStatus: Object.fromEntries(
      statusCounts.map(({ _id, count }) => [_id, count]),
    ),
    totalSales: totals[0]?.sales || 0,
    recentOrders,
    recentProducts,
  };
}

export async function consumeTrackingRateLimit(ipAddress) {
  const secret = process.env.JWT_SECRET;
  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new Error("Tracking rate limiting is not configured.");
  }

  const fingerprint = createHmac("sha256", secret)
    .update(ipAddress)
    .digest("hex");
  const windowSizeMs = 60 * 1000;
  const windowStart = Math.floor(Date.now() / windowSizeMs) * windowSizeMs;
  const bucketId = `${fingerprint}:${windowStart}`;
  const collection = await getTrackingRateLimitCollection();

  try {
    await collection.updateOne(
      { _id: bucketId },
      {
        $inc: { count: 1 },
        $setOnInsert: { expiresAt: new Date(windowStart + 2 * windowSizeMs) },
      },
      { upsert: true },
    );
  } catch (error) {
    if (error?.code !== 11000) throw error;
    await collection.updateOne({ _id: bucketId }, { $inc: { count: 1 } });
  }

  const bucket = await collection.findOne({ _id: bucketId });
  return {
    allowed: bucket.count <= 10,
    retryAfterSeconds: Math.max(
      1,
      Math.ceil((windowStart + windowSizeMs - Date.now()) / 1000),
    ),
  };
}
