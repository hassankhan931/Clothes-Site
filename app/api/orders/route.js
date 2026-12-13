import { ObjectId } from "mongodb";
import { getCurrentUserRecord } from "../../lib/auth";
import {
  authFailure,
  authJson,
  readAuthJson,
} from "../../lib/auth-response";
import {
  isAvailablePaymentMethod,
  PAYMENT_METHOD_IDS,
} from "../../lib/payment-methods.mjs";
import {
  createOrder,
  listOrdersForUser,
  OrderConflictError,
  OrderStockError,
  OrderValidationError,
  serializeOrder,
} from "../../models/Order";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const PAYMENT_METHODS = new Set(PAYMENT_METHOD_IDS);

function validateCustomer(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { error: "Customer and delivery details are required." };
  }

  const customer = {
    fullName: typeof value.fullName === "string" ? value.fullName.trim() : "",
    email: typeof value.email === "string" ? value.email.trim().toLowerCase() : "",
    phone: typeof value.phone === "string" ? value.phone.trim() : "",
    address: typeof value.address === "string" ? value.address.trim() : "",
    city: typeof value.city === "string" ? value.city.trim() : "",
    postalCode:
      typeof value.postalCode === "string" ? value.postalCode.trim() : "",
    notes: typeof value.notes === "string" ? value.notes.trim() : "",
  };

  if (!customer.fullName || customer.fullName.length > 100) {
    return { error: "Name is required and must be 100 characters or fewer." };
  }
  if (
    customer.email.length > 254 ||
    !EMAIL_PATTERN.test(customer.email)
  ) {
    return { error: "Enter a valid email address." };
  }
  if (!customer.phone || customer.phone.length > 40) {
    return { error: "Phone number is required and must be 40 characters or fewer." };
  }
  if (!customer.address || customer.address.length > 500) {
    return { error: "Delivery address is required and must be 500 characters or fewer." };
  }
  if (!customer.city || customer.city.length > 100) {
    return { error: "City is required and must be 100 characters or fewer." };
  }
  if (customer.postalCode.length > 20 || customer.notes.length > 500) {
    return { error: "Postal code or delivery notes are too long." };
  }

  return { value: customer };
}

function validateItems(value) {
  if (!Array.isArray(value) || value.length < 1 || value.length > 50) {
    return { error: "Your order must contain between 1 and 50 items." };
  }

  const items = [];
  for (const item of value) {
    if (
      !item ||
      typeof item !== "object" ||
      !ObjectId.isValid(item.productId) ||
      !Number.isInteger(item.quantity) ||
      item.quantity < 1 ||
      item.quantity > 20
    ) {
      return { error: "One or more order items are invalid." };
    }

    const size = typeof item.size === "string" ? item.size.trim() : "";
    const color = typeof item.color === "string" ? item.color.trim() : "";
    if (size.length > 10 || color.length > 50) {
      return { error: "A selected size or color is invalid." };
    }

    items.push({
      productId: item.productId,
      quantity: item.quantity,
      size,
      color,
    });
  }

  return { value: items };
}

function validatePayment(value) {
  if (
    !value ||
    typeof value !== "object" ||
    !PAYMENT_METHODS.has(value.method)
  ) {
    return { error: "Choose a valid payment method." };
  }

  if (!isAvailablePaymentMethod(value.method)) {
    return {
      error: "This payment method is coming soon. Choose Cash on Delivery.",
    };
  }

  return { value: { method: "cod", status: "pending" } };
}

function orderErrorResponse(error) {
  if (
    error instanceof OrderValidationError ||
    error instanceof OrderConflictError ||
    error instanceof OrderStockError
  ) {
    return authJson({ error: error.message }, error.status);
  }
  if (error?.code === 11000) {
    return authJson(
      { error: "This order submission was already received." },
      409,
    );
  }
  return authFailure(error, "Unable to process your order right now.");
}

export async function GET(request) {
  try {
    const user = await getCurrentUserRecord();
    if (!user) {
      return authJson({ error: "Sign in to view your orders." }, 401);
    }

    const url = new URL(request.url);
    const requestedLimit = Number.parseInt(
      url.searchParams.get("limit") || "50",
      10,
    );
    const requestedSkip = Number.parseInt(url.searchParams.get("skip") || "0", 10);
    const limit = Math.min(
      Math.max(Number.isFinite(requestedLimit) ? requestedLimit : 50, 1),
      100,
    );
    const skip = Math.max(Number.isFinite(requestedSkip) ? requestedSkip : 0, 0);
    const orders = await listOrdersForUser(user._id, { limit, skip });
    return authJson({ orders: orders.map((order) => serializeOrder(order)) });
  } catch (error) {
    return authFailure(error, "Unable to load your orders right now.");
  }
}

export async function POST(request) {
  try {
    const parsed = await readAuthJson(request);
    if (parsed.error) return parsed.error;
    const body = parsed.body;

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return authJson({ error: "Order details must be an object." }, 400);
    }

    const idempotencyKey = request.headers.get("idempotency-key") || "";
    if (!/^[a-zA-Z0-9_-]{16,100}$/.test(idempotencyKey)) {
      return authJson({ error: "A valid order submission key is required." }, 400);
    }

    const customer = validateCustomer(body.customer);
    if (customer.error) return authJson({ error: customer.error }, 400);
    const items = validateItems(body.items);
    if (items.error) return authJson({ error: items.error }, 400);
    const payment = validatePayment(body.payment);
    if (payment.error) return authJson({ error: payment.error }, 400);

    const user = await getCurrentUserRecord();
    const result = await createOrder({
      userId: user?._id || null,
      idempotencyKey,
      customer: customer.value,
      items: items.value,
      payment: payment.value,
    });
    return authJson(
      { order: serializeOrder(result.order), message: "Order received." },
      result.created ? 201 : 200,
    );
  } catch (error) {
    return orderErrorResponse(error);
  }
}
