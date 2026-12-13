export const MAX_BAG_QUANTITY = 20;

export function isValidBagQuantity(quantity, { allowZero = false } = {}) {
  return (
    Number.isInteger(quantity) &&
    quantity >= (allowZero ? 0 : 1) &&
    quantity <= MAX_BAG_QUANTITY
  );
}
