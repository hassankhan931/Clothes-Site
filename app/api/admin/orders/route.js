import { requireAdmin } from "../../../lib/admin-auth";
import { authFailure, authJson } from "../../../lib/auth-response";
import {
  listAdminOrders,
  ORDER_STATUSES,
  serializeOrder,
} from "../../../models/Order";
import { UNRECOGNIZED_ORDER_STATUS_FILTER } from "../../../lib/order-update.mjs";

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

export async function GET(request) {
  try {
    const access = await requireAdmin();
    if (access.error) return access.error;

    const url = new URL(request.url);
    const status = url.searchParams.get("status") || "";
    const from = url.searchParams.get("from") || "";
    const to = url.searchParams.get("to") || "";
    if (
      status &&
      status !== UNRECOGNIZED_ORDER_STATUS_FILTER &&
      !ORDER_STATUSES.includes(status)
    ) {
      return authJson({ error: "Invalid order status filter." }, 400);
    }
    if ((from && !isValidDate(from)) || (to && !isValidDate(to))) {
      return authJson({ error: "Enter valid date filters." }, 400);
    }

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
    const orders = await listAdminOrders({
      query: (url.searchParams.get("q") || "").trim().slice(0, 100),
      status,
      from,
      to,
      limit: limit + 1,
      skip,
    });
    const hasMore = orders.length > limit;
    orders.length = Math.min(orders.length, limit);

    return authJson({
      orders: orders.map((order) => serializeOrder(order, { admin: true })),
      page: { limit, skip, hasMore },
    });
  } catch (error) {
    return authFailure(error, "Unable to load orders right now.");
  }
}
