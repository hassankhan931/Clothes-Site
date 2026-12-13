import { ObjectId } from "mongodb";
import { requireAdmin } from "../../../../lib/admin-auth";
import {
  authFailure,
  authJson,
  readAuthJson,
} from "../../../../lib/auth-response";
import { demoteAdminToCustomer } from "../../../../models/User";

export async function PATCH(request, { params }) {
  try {
    const access = await requireAdmin();
    if (access.error) return access.error;

    const { id } = await params;
    if (!ObjectId.isValid(id)) {
      return authJson({ error: "Invalid admin account ID." }, 400);
    }

    const parsed = await readAuthJson(request);
    if (parsed.error) return parsed.error;
    const body = parsed.body;
    if (
      !body ||
      typeof body !== "object" ||
      Array.isArray(body) ||
      Object.keys(body).length !== 1 ||
      body.role !== "customer"
    ) {
      return authJson({ error: "The requested role change is invalid." }, 400);
    }

    const result = await demoteAdminToCustomer(
      id,
      access.user._id.toString(),
    );
    if (result.status === "actorNotAdmin") {
      return authJson({ error: "Administrator access is required." }, 403);
    }
    if (result.status === "notFound") {
      return authJson({ error: "Admin account not found." }, 404);
    }
    if (result.status === "self") {
      return authJson({ error: "You cannot demote your own account." }, 409);
    }
    if (result.status === "lastAdmin") {
      return authJson({ error: "The last remaining admin cannot be demoted." }, 409);
    }
    if (result.status !== "demoted") {
      return authJson({ error: "That account is no longer an admin." }, 409);
    }

    return authJson({ message: "Admin access removed." });
  } catch (error) {
    return authFailure(error, "Unable to update this admin account right now.");
  }
}
