import "server-only";
import { authJson } from "./auth-response";
import { getCurrentUserRecord } from "./auth";

export async function requireAdmin() {
  const user = await getCurrentUserRecord();

  if (!user) {
    return {
      error: authJson({ error: "Authentication is required." }, 401),
    };
  }

  if (user.role !== "admin") {
    return {
      error: authJson({ error: "Administrator access is required." }, 403),
    };
  }

  return { user };
}
