/** Per-line ceiling shared by product selection and cart writes. */
export const MAX_QUANTITY = 20;

export function quantityLimit(stock?: number | null): number {
  return Math.max(0, Math.min(MAX_QUANTITY, stock ?? MAX_QUANTITY));
}

export function clampQuantity(quantity: number): number {
  return Math.max(1, Math.min(MAX_QUANTITY, Number.isFinite(quantity) ? Math.floor(quantity) : 1));
}
