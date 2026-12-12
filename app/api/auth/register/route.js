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
import { hashPassword } from "../../../lib/password";
import {
  createUser,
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
    return authJson({ error: "Provide a name, email, and password." }, 400);
  }

  const name = typeof body.name === "string" ? body.name.trim() : "";
  const email =
    typeof body.email === "string" ? normalizeEmail(body.email) : "";
  const password = typeof body.password === "string" ? body.password : "";

  if (!name || name.length > 100) {
    return authJson(
      { error: "Name is required and must be 100 characters or fewer." },
      400,
    );
  }

  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return authJson({ error: "Enter a valid email address." }, 400);
  }

  if (password.length < 8 || password.length > 128) {
    return authJson(
      { error: "Password must be between 8 and 128 characters." },
      400,
    );
  }

  try {
    assertJwtConfiguration();

    if (await findUserByEmail(email)) {
      return authJson(
        { error: "An account with this email already exists." },
        409,
      );
    }

    const hashedPassword = await hashPassword(password);
    const user = await createUser({
      name,
      email,
      passwordHash: hashedPassword,
    });
    const token = createSessionToken(
      user._id.toString(),
      user.authVersion ?? 0,
    );
    const response = authJson(
      { message: "Account created successfully.", user: toSafeUser(user) },
      201,
    );

    return setSessionCookie(response, token);
  } catch (error) {
    if (error?.code === 11000) {
      return authJson(
        { error: "An account with this email already exists." },
        409,
      );
    }

    return authFailure(error, "Unable to create your account right now.");
  }
}
