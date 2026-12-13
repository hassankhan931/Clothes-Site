export const ORDER_STATUSES = [
  "pending",
  "confirmed",
  "processing",
  "shipped",
  "out_for_delivery",
  "delivered",
  "cancelled",
];
export const ORDER_STATUS_TRANSITIONS = Object.fromEntries(
  ORDER_STATUSES.map((status) => [
    status,
    ORDER_STATUSES.filter((candidate) => candidate !== status),
  ]),
);
export const UNRECOGNIZED_ORDER_STATUS_FILTER = "__unrecognized__";

export const ORDER_STATUS_LABELS = {
  pending: "Pending",
  confirmed: "Confirmed",
  processing: "Processing",
  shipped: "Shipped",
  out_for_delivery: "Out for Delivery",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

const TRACKING_FIELDS = new Set([
  "carrier",
  "trackingNumber",
  "trackingUrl",
  "estimatedDelivery",
]);

export function getOrderStatusLabel(status) {
  if (ORDER_STATUS_LABELS[status]) return ORDER_STATUS_LABELS[status];
  return typeof status === "string" && status.trim()
    ? status.trim().replaceAll("_", " ")
    : "Unrecognized status";
}

export function countUnrecognizedOrderStatuses(statusCounts) {
  return Object.entries(statusCounts).reduce(
    (total, [status, count]) =>
      ORDER_STATUSES.includes(status) ? total : total + count,
    0,
  );
}

export function isAllowedOrderStatusTransition(current, next) {
  return (
    typeof current === "string" &&
    Boolean(current.trim()) &&
    ORDER_STATUSES.includes(next)
  );
}

export function hasActiveOrderStockReservation(order) {
  if (typeof order?.stockReservationActive === "boolean") {
    return order.stockReservationActive;
  }
  return order?.status !== "cancelled";
}

export function getOrderStockReservations(order) {
  if (Array.isArray(order?.stockReservations)) return order.stockReservations;

  const quantities = new Map();
  for (const item of order?.items || []) {
    const productId = item.productId?.toString?.();
    if (!productId || !Number.isSafeInteger(item.quantity) || item.quantity <= 0) {
      continue;
    }
    quantities.set(productId, (quantities.get(productId) || 0) + item.quantity);
  }
  return [...quantities].map(([productId, quantity]) => ({
    productId,
    quantity,
  }));
}

function isValidDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00.000Z`);
  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === value
  );
}

function isSafeTrackingUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password;
  } catch {
    return false;
  }
}

export function validateTrackingInfoPatch(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { error: "Shipping information must be an object." };
  }

  const fields = Object.keys(value);
  if (
    fields.length === 0 ||
    fields.some((field) => !TRACKING_FIELDS.has(field))
  ) {
    return { error: "Shipping information is invalid." };
  }

  const patch = {};
  for (const field of fields) {
    const fieldValue = value[field];

    if (field === "estimatedDelivery") {
      if (fieldValue == null || fieldValue === "") {
        patch.estimatedDelivery = null;
      } else if (
        typeof fieldValue === "string" &&
        isValidDate(fieldValue)
      ) {
        patch.estimatedDelivery = new Date(
          `${fieldValue}T00:00:00.000Z`,
        );
      } else {
        return { error: "Shipping information is invalid." };
      }
      continue;
    }

    if (fieldValue == null) {
      patch[field] = "";
      continue;
    }
    if (typeof fieldValue !== "string") {
      return { error: "Shipping information is invalid." };
    }

    const normalized = fieldValue.trim();
    const maxLength = field === "carrier" ? 80 : field === "trackingNumber" ? 120 : 2048;
    if (normalized.length > maxLength) {
      return { error: "Shipping information is invalid." };
    }
    if (field === "trackingUrl" && normalized && !isSafeTrackingUrl(normalized)) {
      return { error: "Shipping information is invalid." };
    }
    patch[field] = normalized;
  }

  return { value: patch };
}

export function mergeTrackingInfo(current, patch) {
  if (patch == null) return current ?? null;
  return {
    ...(current && typeof current === "object" && !Array.isArray(current)
      ? current
      : {}),
    ...patch,
  };
}
