import assert from "node:assert/strict";
import test from "node:test";
import {
  countUnrecognizedOrderStatuses,
  getOrderStockReservations,
  hasActiveOrderStockReservation,
  isAllowedOrderStatusTransition,
  mergeTrackingInfo,
  ORDER_STATUSES,
  getOrderStatusLabel,
  ORDER_STATUS_TRANSITIONS,
  validateTrackingInfoPatch,
} from "../app/lib/order-update.mjs";

test("accepts every supported order status transition", () => {
  for (const [current, nextStatuses] of Object.entries(
    ORDER_STATUS_TRANSITIONS,
  )) {
    assert.equal(isAllowedOrderStatusTransition(current, current), true);
    for (const next of nextStatuses) {
      assert.equal(isAllowedOrderStatusTransition(current, next), true);
    }
  }

  for (const current of [...ORDER_STATUSES, "legacy_status"]) {
    for (const next of ORDER_STATUSES) {
      assert.equal(isAllowedOrderStatusTransition(current, next), true);
    }
  }
  assert.equal(isAllowedOrderStatusTransition("pending", "unknown"), false);
  assert.equal(isAllowedOrderStatusTransition("", "pending"), false);
});

test("covers all supported statuses and keeps unknown legacy statuses visible", () => {
  assert.deepEqual(ORDER_STATUSES, [
    "pending",
    "confirmed",
    "processing",
    "shipped",
    "out_for_delivery",
    "delivered",
    "cancelled",
  ]);
  assert.equal(getOrderStatusLabel("out_for_delivery"), "Out for Delivery");
  assert.equal(getOrderStatusLabel("legacy_status"), "legacy status");
  assert.equal(
    countUnrecognizedOrderStatuses({
      pending: 2,
      legacy_status: 3,
    }),
    3,
  );
  assert.equal(isAllowedOrderStatusTransition("legacy_status", "legacy_status"), false);
  assert.equal(isAllowedOrderStatusTransition("legacy_status", "pending"), true);
});

test("infers legacy stock reservation state without restoring cancelled orders", () => {
  assert.equal(hasActiveOrderStockReservation({ status: "pending" }), true);
  assert.equal(hasActiveOrderStockReservation({ status: "cancelled" }), false);
  assert.equal(
    hasActiveOrderStockReservation({
      status: "cancelled",
      stockReservationActive: true,
    }),
    true,
  );
  assert.equal(
    hasActiveOrderStockReservation({
      status: "pending",
      stockReservationActive: false,
    }),
    false,
  );
});

test("tracks only reserved inventory and aggregates legacy order items", () => {
  assert.deepEqual(
    getOrderStockReservations({
      stockReservations: [{ productId: "tracked", quantity: 2 }],
      items: [
        { productId: "tracked", quantity: 2 },
        { productId: "untracked", quantity: 1 },
      ],
    }),
    [{ productId: "tracked", quantity: 2 }],
  );
  assert.deepEqual(
    getOrderStockReservations({
      items: [
        { productId: "legacy", quantity: 1 },
        { productId: "legacy", quantity: 2 },
        { productId: "invalid", quantity: 0 },
      ],
    }),
    [{ productId: "legacy", quantity: 3 }],
  );
});

test("preserves old or incomplete shipping data when no shipping patch is sent", () => {
  const oldShippingInfo = { carrier: "Courier" };
  assert.equal(mergeTrackingInfo(oldShippingInfo, undefined), oldShippingInfo);
  assert.equal(mergeTrackingInfo(null, undefined), null);
});

test("applies only supplied shipping fields and allows clearing optional values", () => {
  const existing = {
    carrier: "Courier",
    trackingNumber: "KC123",
    trackingUrl: "https://carrier.example/track/KC123",
    legacyField: "preserved",
  };
  const patch = validateTrackingInfoPatch({ carrier: "New courier" });

  assert.deepEqual(patch, { value: { carrier: "New courier" } });
  assert.deepEqual(mergeTrackingInfo(existing, patch.value), {
    ...existing,
    carrier: "New courier",
  });
  assert.deepEqual(validateTrackingInfoPatch({ trackingUrl: "" }), {
    value: { trackingUrl: "" },
  });
  assert.deepEqual(validateTrackingInfoPatch({ estimatedDelivery: null }), {
    value: { estimatedDelivery: null },
  });
});

test("rejects unsafe URLs, invalid dates, unknown fields, and empty patches", () => {
  assert.ok(validateTrackingInfoPatch({ trackingUrl: "javascript:alert(1)" }).error);
  assert.ok(validateTrackingInfoPatch({ estimatedDelivery: "2026-02-31" }).error);
  assert.ok(validateTrackingInfoPatch({ arbitrary: "value" }).error);
  assert.ok(validateTrackingInfoPatch({}).error);
});
