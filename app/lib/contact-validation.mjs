export const CONTACT_SUBJECTS = [
  "Order enquiry",
  "Product information",
  "Sizing and fit",
  "Returns and exchange",
  "Other",
];

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const SUBMISSION_ID_PATTERN =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function validateContactMessage(value) {
  if (!value || typeof value !== "object" || Array.isArray(value)) {
    return { error: "Enter your contact details and message." };
  }

  const name = typeof value.name === "string" ? value.name.trim() : "";
  const email =
    typeof value.email === "string" ? value.email.trim().toLowerCase() : "";
  const subject = typeof value.subject === "string" ? value.subject.trim() : "";
  const message =
    typeof value.message === "string" ? value.message.trim() : "";
  const submissionId =
    typeof value.submissionId === "string" ? value.submissionId.trim() : "";

  if (!name || name.length > 100) {
    return { error: "Name is required and must be 100 characters or fewer." };
  }
  if (email.length > 254 || !EMAIL_PATTERN.test(email)) {
    return { error: "Enter a valid email address." };
  }
  if (!CONTACT_SUBJECTS.includes(subject)) {
    return { error: "Choose a valid message subject." };
  }
  if (!message || message.length > 5000) {
    return {
      error: "Message is required and must be 5,000 characters or fewer.",
    };
  }
  if (!SUBMISSION_ID_PATTERN.test(submissionId)) {
    return { error: "Unable to submit this message. Please try again." };
  }

  return {
    value: { name, email, subject, message, submissionId },
  };
}
