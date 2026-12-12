export const PAYMENT_METHOD_IDS = [
  "cod",
  "easypaisa",
  "nayapay",
  "sadapay",
];

export const AVAILABLE_PAYMENT_METHOD_IDS = ["cod"];

export function isAvailablePaymentMethod(method) {
  return AVAILABLE_PAYMENT_METHOD_IDS.includes(method);
}
