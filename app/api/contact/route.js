import { authFailure, authJson, readAuthJson } from "../../lib/auth-response";
import { validateContactMessage } from "../../lib/contact-validation.mjs";
import { saveContactMessage } from "../../models/ContactMessage";

export async function POST(request) {
  try {
    const parsed = await readAuthJson(request);
    if (parsed.error) return parsed.error;

    const validated = validateContactMessage(parsed.body);
    if (validated.error) {
      return authJson({ error: validated.error }, 400);
    }

    await saveContactMessage(validated.value);
    return authJson({
      message: "Thanks for contacting us. Your message has been received.",
    });
  } catch (error) {
    return authFailure(error, "Unable to send your message right now.");
  }
}
