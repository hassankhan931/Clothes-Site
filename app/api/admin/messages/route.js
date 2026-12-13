import { requireAdmin } from "../../../lib/admin-auth";
import { authFailure, authJson } from "../../../lib/auth-response";
import { listContactMessages } from "../../../models/ContactMessage";

export async function GET(request) {
  try {
    const access = await requireAdmin();
    if (access.error) return access.error;

    const requestedLimit = Number.parseInt(
      new URL(request.url).searchParams.get("limit") || "100",
      10,
    );
    const limit = Math.min(
      Math.max(Number.isFinite(requestedLimit) ? requestedLimit : 100, 1),
      100,
    );
    const messages = await listContactMessages({ limit });
    return authJson({
      messages: messages.map((message) => ({
        id: message._id.toString(),
        name: message.name,
        email: message.email,
        subject: message.subject,
        message: message.message,
        createdAt: message.createdAt,
      })),
    });
  } catch (error) {
    return authFailure(error, "Unable to load customer messages right now.");
  }
}
