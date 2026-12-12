import { authFailure, authJson } from "../../../lib/auth-response";
import {
  consumeTrackingRateLimit,
  findPublicTrackingOrder,
} from "../../../models/Order";

const TRACKING_ID_PATTERN = /^KC-[A-F0-9]{48}$/;

function getClientAddress(request) {
  const directAddress = request.headers.get("x-real-ip");
  if (directAddress) return directAddress.trim().slice(0, 100);

  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const address = forwarded
      .split(",")
      .map((address) => address.trim())
      .filter(Boolean)
      .slice(-1)[0];
    if (address) return address.slice(0, 100);
  }

  return "unavailable";
}

export async function GET(request) {
  try {
    const trackingId = new URL(request.url).searchParams
      .get("trackingId")
      ?.trim()
      .toUpperCase();
    if (!trackingId) {
      return authJson({ error: "Enter your tracking ID." }, 400);
    }
    if (!TRACKING_ID_PATTERN.test(trackingId)) {
      return authJson({ error: "Enter a valid tracking ID." }, 400);
    }

    const rateLimit = await consumeTrackingRateLimit(getClientAddress(request));
    if (!rateLimit.allowed) {
      return authJson(
        { error: "Too many tracking requests. Please try again shortly." },
        429,
        { "Retry-After": String(rateLimit.retryAfterSeconds) },
      );
    }

    const order = await findPublicTrackingOrder(trackingId);
    if (!order) return authJson({ error: "Order not found." }, 404);

    return authJson({
      order: {
        trackingId: order.trackingId,
        status: order.status,
        createdAt: order.createdAt,
        trackingInfo: order.trackingInfo
          ? {
              carrier: order.trackingInfo.carrier || "",
              trackingNumber: order.trackingInfo.trackingNumber || "",
              trackingUrl: order.trackingInfo.trackingUrl || "",
              estimatedDelivery: order.trackingInfo.estimatedDelivery || null,
            }
          : null,
        items: (order.items || []).map((item) => ({
          name: item.name,
          image: item.image,
          size: item.size,
          color: item.color,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          lineTotal: item.lineTotal,
        })),
        statusHistory: (order.statusHistory || []).map((entry) => ({
          status: entry.status,
          timestamp: entry.timestamp,
        })),
      },
    });
  } catch (error) {
    return authFailure(error, "Unable to track this order right now.");
  }
}
