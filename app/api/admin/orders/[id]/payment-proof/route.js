import { ObjectId } from "mongodb";
import { requireAdmin } from "../../../../../lib/admin-auth";
import {
  authFailure,
  authJson,
} from "../../../../../lib/auth-response";
import {
  getHistoricalProofContentType,
  HistoricalPaymentProofError,
  readPrivateCloudinaryPaymentProof,
} from "../../../../../lib/private-payment-proof";
import { getOrdersCollection } from "../../../../../models/Order";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;

export const runtime = "nodejs";

function getLegacyScreenshotBuffer(value) {
  if (Buffer.isBuffer(value)) return value;
  if (value instanceof Uint8Array) return Buffer.from(value);
  if (value && Buffer.isBuffer(value.buffer)) {
    const length = Number.isSafeInteger(value.position)
      ? value.position
      : value.buffer.length;
    return value.buffer.subarray(0, length);
  }
  return null;
}

function detectImageFormat(buffer) {
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return "jpg";
  }
  if (
    buffer.length >= 8 &&
    buffer
      .subarray(0, 8)
      .equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  ) {
    return "png";
  }
  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return "webp";
  }
  return "";
}

function createImageResponse(buffer, format) {
  const contentType = getHistoricalProofContentType(format);
  if (!contentType || buffer.length < 1 || buffer.length > MAX_IMAGE_BYTES) {
    return authJson({ error: "Payment screenshot not found." }, 404);
  }

  return new Response(buffer, {
    headers: {
      "Cache-Control": "private, no-store, max-age=0",
      "Content-Type": contentType,
      "Content-Length": String(buffer.length),
      "X-Content-Type-Options": "nosniff",
      "Content-Security-Policy": "default-src 'none'; sandbox",
      "Content-Disposition": "inline; filename=\"payment-proof\"",
    },
  });
}

export async function GET(_request, { params }) {
  try {
    const access = await requireAdmin();
    if (access.error) return access.error;

    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return authJson({ error: "Invalid order ID." }, 400);
    }

    const orders = await getOrdersCollection();
    const order = await orders.findOne(
      { _id: new ObjectId(id) },
      { projection: { "payment.screenshot": 1 } },
    );
    const screenshot = order?.payment?.screenshot;
    if (screenshot?.data) {
      const buffer = getLegacyScreenshotBuffer(screenshot.data);
      const format = buffer ? detectImageFormat(buffer) : "";
      const recordedFormat = screenshot.type === "image/jpeg" ? "jpg" : null;
      if (
        !buffer ||
        buffer.length < 1 ||
        buffer.length > MAX_IMAGE_BYTES ||
        !format ||
        (recordedFormat && recordedFormat !== format)
      ) {
        return authJson({ error: "Payment screenshot not found." }, 404);
      }
      return createImageResponse(buffer, format);
    }

    const proof = await readPrivateCloudinaryPaymentProof(screenshot);
    if (!proof) {
      return authJson({ error: "Payment screenshot not found." }, 404);
    }
    return createImageResponse(proof.buffer, proof.format);
  } catch (error) {
    if (error instanceof HistoricalPaymentProofError) {
      return authJson({ error: error.message }, error.status);
    }
    return authFailure(error, "Unable to load payment evidence right now.");
  }
}
