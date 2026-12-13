import { requireAdmin } from "../../../lib/admin-auth";
import { authFailure, authJson, readAuthJson } from "../../../lib/auth-response";
import {
  listAdmins,
  normalizeEmail,
  promoteCustomerToAdmin,
} from "../../../models/User";

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function GET() {
  try {
    const access = await requireAdmin();
    if (access.error) return access.error;

    return authJson({
      admins: await listAdmins(),
      currentAdminId: access.user._id.toString(),
    });
  } catch (error) {
    return authFailure(error, "Unable to load admin accounts right now.");
  }
}

export async function POST(request) {
  try {
    const access = await requireAdmin();
    if (access.error) return access.error;

    const parsed = await readAuthJson(request);
    if (parsed.error) return parsed.error;
    const body = parsed.body;
    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body) ||
      Object.keys(body).some((field) => field !== "email")
    ) {
      return authJson({ error: "Provide only the account email address." }, 400);
    }

    const email =
      typeof body.email === "string" ? normalizeEmail(body.email) : "";
    if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
      return authJson({ error: "Enter a valid email address." }, 400);
    }

    const result = await promoteCustomerToAdmin(
      email,
      access.user._id.toString(),
    );
    if (result.status === "actorNotAdmin") {
      return authJson({ error: "Administrator access is required." }, 403);
    }
    if (result.status === "notFound") {
      return authJson({ error: "No registered account was found for that email." }, 404);
    }
    if (result.status === "alreadyAdmin") {
      return authJson({ error: "That account is already an admin." }, 409);
    }
    if (result.status !== "promoted") {
      return authJson({ error: "Only customer accounts can be promoted." }, 409);
    }

    return authJson({
      message: "Admin access granted. The user must sign in again to continue.",
    });
  } catch (error) {
    return authFailure(error, "Unable to promote this account right now.");
  }
}
