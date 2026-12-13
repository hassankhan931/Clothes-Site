import { ObjectId } from "mongodb";
import { requireAdmin } from "../../../../lib/admin-auth";
import { authFailure, authJson } from "../../../../lib/auth-response";
import {
  findOrderById,
  ORDER_STATUSES,
  OrderConflictError,
  OrderStockError,
  OrderValidationError,
  serializeOrder,
  deleteOrderByAdmin,
  updateOrderByAdmin,
} from "../../../../models/Order";
import { validateTrackingInfoPatch } from "../../../../lib/order-update.mjs";

const PAYMENT_STATUSES = new Set([
  "pending",
  "pending_verification",
  "paid",
  "failed",
  "refunded",
]);
const ALLOWED_FIELDS = new Set([
  "status",
  "paymentStatus",
  "note",
  "trackingInfo",
]);

function errorResponse(error) {
  if (
    error instanceof OrderConflictError ||
    error instanceof OrderStockError ||
    error instanceof OrderValidationError
  ) {
    return authJson({ error: error.message }, error.status);
  }
  return authFailure(error, "Unable to update this order right now.");
}

export async function GET(_request, { params }) {
  try {
    const access = await requireAdmin();
    if (access.error) return access.error;

    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return authJson({ error: "Invalid order ID." }, 400);
    }

    const order = await findOrderById(id);
    if (!order) return authJson({ error: "Order not found." }, 404);
    return authJson({ order: serializeOrder(order, { admin: true }) });
  } catch (error) {
    return authFailure(error, "Unable to load this order right now.");
  }
}

export async function PATCH(request, { params }) {
  try {
    const access = await requireAdmin();
    if (access.error) return access.error;

    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return authJson({ error: "Invalid order ID." }, 400);
    }

    const body = await request.json().catch(() => null);
    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return authJson({ error: "Order changes must be valid JSON." }, 400);
    }
    if (Object.keys(body).some((field) => !ALLOWED_FIELDS.has(field))) {
      return authJson({ error: "Order changes contain unsupported fields." }, 400);
    }
    if (body.status && !ORDER_STATUSES.includes(body.status)) {
      return authJson({ error: "Invalid order status." }, 400);
    }
    if (body.paymentStatus && !PAYMENT_STATUSES.has(body.paymentStatus)) {
      return authJson({ error: "Invalid payment status." }, 400);
    }
    if (body.note != null && (typeof body.note !== "string" || body.note.length > 500)) {
      return authJson({ error: "Order notes must be 500 characters or fewer." }, 400);
    }
    const trackingInfo =
      body.trackingInfo == null
        ? null
        : validateTrackingInfoPatch(body.trackingInfo);
    if (trackingInfo?.error) {
      return authJson({ error: trackingInfo.error }, 400);
    }
    if (!body.status && !body.paymentStatus && !body.trackingInfo) {
      return authJson({ error: "No order changes were provided." }, 400);
    }

    const changes = {
      ...(body.status ? { status: body.status } : {}),
      ...(body.paymentStatus ? { paymentStatus: body.paymentStatus } : {}),
      ...(body.note ? { note: body.note.trim() } : {}),
      ...(trackingInfo ? { trackingInfo: trackingInfo.value } : {}),
    };
    const result = await updateOrderByAdmin(id, changes);
    if (result?.notFound) {
      return authJson({ error: "Order not found." }, 404);
    }
    return authJson({ order: serializeOrder(result.order, { admin: true }) });
  } catch (error) {
    return errorResponse(error);
  }
}

export async function DELETE(_request, { params }) {
  try {
    const access = await requireAdmin();
    if (access.error) return access.error;

    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return authJson({ error: "Invalid order ID." }, 400);
    }

    const result = await deleteOrderByAdmin(id);
    if (result?.notFound) {
      return authJson({ error: "Order not found." }, 404);
    }
    return authJson({ message: "Order deleted." });
  } catch (error) {
    return errorResponse(error);
  }
}
