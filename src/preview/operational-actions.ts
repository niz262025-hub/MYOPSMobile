// Mirrors the quantity delta recorded by the OpsFlow document transaction.
export function sampleStockAdjustment(previous: number, quantity: string, note: string) {
  const value = quantity.trim();
  const stockAfter = Number(value);
  if (!/^\d+$/.test(value) || !Number.isSafeInteger(stockAfter) || !Number.isSafeInteger(previous) || previous < 0) {
    return null;
  }
  return { type: 'ADJUSTMENT' as const, quantity: stockAfter - previous, stockAfter, note: note.trim() };
}
