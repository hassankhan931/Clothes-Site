import {
  assertJwtConfiguration,
  createSessionToken,
  setSessionCookie,
} from "../../../lib/auth";
import {
  authFailure,
  authJson,
  readAuthJson,
} from "../../../lib/auth-response";
import { verifyPassword } from "../../../lib/password";
import {
  findUserByEmail,
  normalizeEmail,
  toSafeUser,
} from "../../../models/User";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function POST(request) {
  const parsed = await readAuthJson(request);
  if (parsed.error) return parsed.error;

  const body = parsed.body;
  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return authJson({ error: "Enter your email and password." }, 400);
  }

  const email =
    typeof body.email === "string" ? normalizeEmail(body.email) : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (email.length > 254 || !EMAIL_PATTERN.test(email) || !password) {
    return authJson({ error: "Enter a valid email and password." }, 400);
  }

  if (password.length > 128) {
    return authJson({ error: "Invalid email or password." }, 401);
  }

  try {
    assertJwtConfiguration();

    const user = await findUserByEmail(email);
    const passwordMatches =
      user && (await verifyPassword(password, user.password));

    if (!passwordMatches) {
      return authJson({ error: "Invalid email or password." }, 401);
    }

    const token = createSessionToken(
      user._id.toString(),
      user.authVersion ?? 0,
    );
    const response = authJson({
      message: "Signed in successfully.",
      user: toSafeUser(user),
    });

    return setSessionCookie(response, token);
  } catch (error) {
    return authFailure(error, "Unable to sign in right now.");
  }
}
