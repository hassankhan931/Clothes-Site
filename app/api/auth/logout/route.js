import {
  clearSessionCookie,
} from "../../../lib/auth";
import { authJson } from "../../../lib/auth-response";

export async function POST() {
  return clearSessionCookie(authJson({ message: "Signed out successfully." }));
}
