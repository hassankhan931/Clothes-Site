import {
  clearSessionCookie,
  getCurrentUser,
} from "../../../lib/auth";
import {
  authFailure,
  authJson,
} from "../../../lib/auth-response";

export async function GET() {
  try {
    const user = await getCurrentUser();

    if (!user) {
      return clearSessionCookie(
        authJson({ error: "You are not signed in." }, 401),
      );
    }

    return authJson({ user });
  } catch (error) {
    return authFailure(error, "Unable to check your session right now.");
  }
}
