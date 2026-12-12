import { NextResponse } from "next/server";
import { AuthConfigurationError } from "./auth";
import { MongoConfigurationError } from "./mongodb";

function hasMongoDatabaseName() {
  const uri = process.env.MONGODB_URI?.trim();
  if (!uri) return false;

  try {
    return decodeURIComponent(new URL(uri).pathname).replace(/^\/+|\/+$/g, "")
      .length > 0;
  } catch {
    return false;
  }
}

export function authJson(data, status = 200, headers = {}) {
  return NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "no-store", ...headers },
  });
}

export async function readAuthJson(request) {
  const contentType = request.headers.get("content-type") || "";

  if (!contentType.toLowerCase().includes("application/json")) {
    return {
      error: authJson({ error: "Content-Type must be application/json." }, 415),
    };
  }

  try {
    return { body: await request.json() };
  } catch {
    return { error: authJson({ error: "Request body must be valid JSON." }, 400) };
  }
}

export function authFailure(error, fallbackMessage) {
  const errorName =
    typeof error?.name === "string" ? error.name : "UnknownError";
  const errorMessage =
    typeof error?.message === "string" ? error.message : "No error message";
  const safeMessage = errorMessage
    .replace(/mongodb(?:\+srv)?:\/\/[^\s"'<>]+/gi, "[REDACTED_MONGODB_URI]")
    .replace(
      /([?&](?:password|passwd|secret|token|key|authMechanismProperties)=)[^&\s]*/gi,
      "$1[REDACTED]",
    )
    .replace(
      /\b(password|passwd|secret|token|authorization|cookie)\s*[:=]\s*([^\s,;]+)/gi,
      "$1=[REDACTED]",
    )
    .slice(0, 500);

  console.error("Authentication request failed:", {
    name: errorName,
    message: safeMessage,
    mongodbUriConfigured: Boolean(process.env.MONGODB_URI?.trim()),
    mongodbDatabaseNameConfigured: hasMongoDatabaseName(),
    jwtSecretConfigured:
      typeof process.env.JWT_SECRET === "string" &&
      Buffer.byteLength(process.env.JWT_SECRET, "utf8") >= 32,
  });

  if (
    error instanceof AuthConfigurationError ||
    error instanceof MongoConfigurationError
  ) {
    return authJson({ error: error.message }, 503);
  }

  if (
    ["MongoNetworkError", "MongoServerSelectionError", "MongoTimeoutError"].includes(
      error?.name,
    )
  ) {
    return authJson(
      { error: "Authentication service is temporarily unavailable." },
      503,
    );
  }

  return authJson({ error: fallbackMessage }, 500);
}

