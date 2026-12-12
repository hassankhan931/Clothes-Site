import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { findUserById, toSafeUser } from "../models/User";
import {
  isCurrentAuthVersion,
  isValidAuthVersion,
} from "./auth-version.mjs";

export const SESSION_COOKIE_NAME = "kcollection_session";

const SESSION_DURATION_SECONDS = 7 * 24 * 60 * 60;
const OBJECT_ID_PATTERN = /^[a-f\d]{24}$/i;

export class AuthConfigurationError extends Error {
  constructor(message) {
    super(message);
    this.name = "AuthConfigurationError";
  }
}

function getJwtSecret() {
  const secret = process.env.JWT_SECRET;

  if (!secret || Buffer.byteLength(secret, "utf8") < 32) {
    throw new AuthConfigurationError(
      "Authentication is not configured. Set JWT_SECRET to a random secret of at least 32 bytes.",
    );
  }

  return secret;
}

export function assertJwtConfiguration() {
  getJwtSecret();
}

function sign(value, secret) {
  return createHmac("sha256", secret).update(value).digest("base64url");
}

export function createSessionToken(subject, authVersion = 0) {
  if (typeof subject !== "string" || !OBJECT_ID_PATTERN.test(subject)) {
    throw new Error("A valid MongoDB user ID is required to create a session.");
  }
  if (!isValidAuthVersion(authVersion)) {
    throw new Error("A valid user session version is required.");
  }

  const now = Math.floor(Date.now() / 1000);
  const header = Buffer.from(
    JSON.stringify({ alg: "HS256", typ: "JWT" }),
  ).toString("base64url");
  const payload = Buffer.from(
    JSON.stringify({
      sub: subject,
      iat: now,
      exp: now + SESSION_DURATION_SECONDS,
      authVersion,
    }),
  ).toString("base64url");
  const unsignedToken = `${header}.${payload}`;

  return `${unsignedToken}.${sign(unsignedToken, getJwtSecret())}`;
}

export function verifySessionToken(token) {
  if (typeof token !== "string" || token.length > 4096) return null;

  const parts = token.split(".");
  if (parts.length !== 3 || parts.some((part) => !part)) return null;

  const [encodedHeader, encodedPayload, encodedSignature] = parts;
  let header;

  try {
    header = JSON.parse(
      Buffer.from(encodedHeader, "base64url").toString("utf8"),
    );
  } catch {
    return null;
  }

  if (header?.alg !== "HS256" || header?.typ !== "JWT") return null;

  const unsignedToken = `${encodedHeader}.${encodedPayload}`;
  const expectedSignature = Buffer.from(
    sign(unsignedToken, getJwtSecret()),
    "base64url",
  );
  const actualSignature = Buffer.from(encodedSignature, "base64url");

  if (
    actualSignature.length !== expectedSignature.length ||
    !timingSafeEqual(actualSignature, expectedSignature)
  ) {
    return null;
  }

  let payload;

  try {
    payload = JSON.parse(
      Buffer.from(encodedPayload, "base64url").toString("utf8"),
    );
  } catch {
    return null;
  }

  const now = Math.floor(Date.now() / 1000);
  const authVersion =
    payload?.authVersion === undefined ? 0 : payload.authVersion;
  if (
    typeof payload?.sub !== "string" ||
    !OBJECT_ID_PATTERN.test(payload.sub) ||
    !Number.isInteger(payload.iat) ||
    !Number.isInteger(payload.exp) ||
    payload.iat > now + 60 ||
    payload.exp <= now ||
    payload.exp <= payload.iat ||
    payload.exp - payload.iat > SESSION_DURATION_SECONDS ||
    !isValidAuthVersion(authVersion)
  ) {
    return null;
  }

  return { sub: payload.sub, authVersion };
}

function sessionCookieOptions() {
  return {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESSION_DURATION_SECONDS,
  };
}

export function setSessionCookie(response, token) {
  response.cookies.set(
    SESSION_COOKIE_NAME,
    token,
    sessionCookieOptions(),
  );
  return response;
}

export function clearSessionCookie(response) {
  response.cookies.set(SESSION_COOKIE_NAME, "", {
    ...sessionCookieOptions(),
    maxAge: 0,
    expires: new Date(0),
  });
  return response;
}

export async function getCurrentUserRecord() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;

  const claims = verifySessionToken(token);
  if (!claims) return null;

  const user = await findUserById(claims.sub);
  if (!user) return null;

  if (!isCurrentAuthVersion(claims.authVersion, user.authVersion)) return null;

  return user;
}

export async function getCurrentUser() {
  return toSafeUser(await getCurrentUserRecord());
}
