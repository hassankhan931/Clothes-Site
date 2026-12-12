import "server-only";
import { createHash } from "node:crypto";

const MAX_IMAGE_BYTES = 5 * 1024 * 1024;
const ALLOWED_FORMATS = new Set(["jpg", "jpeg", "png", "webp"]);

export class HistoricalPaymentProofError extends Error {
  constructor(message) {
    super(message);
    this.name = "HistoricalPaymentProofError";
    this.status = 503;
  }
}

function getCredentials() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  const apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  const apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();
  if (!cloudName || !apiKey || !apiSecret) {
    throw new HistoricalPaymentProofError(
      "Historical payment proof access is not configured.",
    );
  }
  return { cloudName, apiKey, apiSecret };
}

function createDownloadUrl(
  { cloudName, apiKey, apiSecret },
  { publicId, format, expiresAt },
) {
  const timestamp = Math.floor(Date.now() / 1000);
  const parameters = {
    attachment: false,
    expires_at: expiresAt,
    format,
    public_id: publicId,
    timestamp,
    type: "authenticated",
  };
  const signingString = Object.entries(parameters)
    .sort(([left], [right]) => left.localeCompare(right))
    .map(([key, value]) => `${key}=${value}`.replace(/&/g, "%26"))
    .join("&");
  const signature = createHash("sha1")
    .update(`${signingString}${apiSecret}`)
    .digest("hex");
  const url = new URL(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/download`,
  );
  for (const [key, value] of Object.entries({
    ...parameters,
    signature,
    api_key: apiKey,
  })) {
    url.searchParams.set(key, String(value));
  }
  return url;
}

async function fetchResource(credentials, publicId) {
  const encodedPublicId = publicId
    .split("/")
    .map((part) => encodeURIComponent(part))
    .join("/");
  const url = `https://api.cloudinary.com/v1_1/${encodeURIComponent(credentials.cloudName)}/resources/image/authenticated/${encodedPublicId}`;

  let response;
  try {
    response = await fetch(url, {
      cache: "no-store",
      headers: {
        Authorization: `Basic ${Buffer.from(
          `${credentials.apiKey}:${credentials.apiSecret}`,
        ).toString("base64")}`,
      },
      signal: AbortSignal.timeout(15000),
    });
  } catch {
    throw new HistoricalPaymentProofError(
      "Unable to verify the historical payment proof.",
    );
  }
  if (response.status === 404) return null;
  if (!response.ok) {
    throw new HistoricalPaymentProofError(
      "Unable to verify the historical payment proof.",
    );
  }

  let resource;
  try {
    resource = await response.json();
  } catch {
    throw new HistoricalPaymentProofError(
      "Unable to verify the historical payment proof.",
    );
  }
  if (
    resource.resource_type !== "image" ||
    resource.type !== "authenticated" ||
    resource.public_id !== publicId ||
    !ALLOWED_FORMATS.has(String(resource.format).toLowerCase()) ||
    !Number.isSafeInteger(resource.bytes) ||
    resource.bytes < 1 ||
    resource.bytes > MAX_IMAGE_BYTES
  ) {
    return null;
  }
  return resource;
}

async function readBoundedBody(response) {
  if (!response.body) return null;
  const declaredLength = Number(response.headers.get("content-length"));
  if (Number.isFinite(declaredLength) && declaredLength > MAX_IMAGE_BYTES) {
    return null;
  }

  const reader = response.body.getReader();
  const chunks = [];
  let size = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > MAX_IMAGE_BYTES) {
        await reader.cancel();
        return null;
      }
      chunks.push(Buffer.from(value));
    }
  } catch {
    throw new HistoricalPaymentProofError(
      "Unable to retrieve the historical payment proof.",
    );
  }
  return Buffer.concat(chunks, size);
}

export async function readPrivateCloudinaryPaymentProof(screenshot) {
  if (
    !screenshot ||
    screenshot.resourceType !== "image" ||
    screenshot.deliveryType !== "authenticated" ||
    typeof screenshot.publicId !== "string" ||
    !screenshot.publicId.startsWith("kcollection/payment-proofs/") ||
    !ALLOWED_FORMATS.has(String(screenshot.format).toLowerCase()) ||
    !Number.isSafeInteger(screenshot.size) ||
    screenshot.size < 1 ||
    screenshot.size > MAX_IMAGE_BYTES
  ) {
    return null;
  }

  const credentials = getCredentials();
  const resource = await fetchResource(credentials, screenshot.publicId);
  if (
    !resource ||
    resource.bytes !== screenshot.size ||
    (screenshot.assetId && resource.asset_id !== screenshot.assetId)
  ) {
    return null;
  }

  const expiresAt = Math.floor(Date.now() / 1000) + 60;
  let response;
  try {
    response = await fetch(
      createDownloadUrl(credentials, {
        publicId: screenshot.publicId,
        format: screenshot.format.toLowerCase(),
        expiresAt,
      }),
      {
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
      },
    );
  } catch {
    throw new HistoricalPaymentProofError(
      "Unable to retrieve the historical payment proof.",
    );
  }
  if (!response.ok) {
    throw new HistoricalPaymentProofError(
      "Unable to retrieve the historical payment proof.",
    );
  }

  const buffer = await readBoundedBody(response);
  const actualFormat = buffer ? detectImageFormat(buffer) : "";
  if (
    !buffer ||
    buffer.length !== resource.bytes ||
    !isMatchingFormat(actualFormat, resource.format)
  ) {
    return null;
  }
  return {
    buffer,
    format: String(resource.format).toLowerCase(),
  };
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

function isMatchingFormat(actual, recorded) {
  const normalized = String(recorded).toLowerCase();
  return actual === normalized || (actual === "jpg" && normalized === "jpeg");
}

export function getHistoricalProofContentType(format) {
  const contentTypes = {
    jpg: "image/jpeg",
    jpeg: "image/jpeg",
    png: "image/png",
    webp: "image/webp",
  };
  return contentTypes[String(format).toLowerCase()] || null;
}
