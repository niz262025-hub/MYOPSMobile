import { prepareInventoryDocument, type SampleStock } from './final-operations.ts';

export function sampleMoney(value: string): number | null {
  const input = value.trim();
  const cents = Math.round(Number(input) * 100);
  return /^\d+(?:\.\d{1,2})?$/.test(input) && Number.isSafeInteger(cents) ? cents : null;
}

export function sampleTotals(subtotal: number, discount: string, taxRate: string) {
  const reduction = sampleMoney(discount);
  const rate = sampleMoney(taxRate);
  if (reduction === null || rate === null || rate > 10_000 || !Number.isSafeInteger(subtotal) || reduction > subtotal) return null;
  const tax = Math.round((subtotal - reduction) * rate / 10_000);
  const total = subtotal - reduction + tax;
  return Number.isSafeInteger(total) ? { subtotal, discount: reduction, tax, total } : null;
}

export type ReceiptLine = { id: string; ordered: number; received: number; unitCents: number };

export function receiveSampleOrder(stock: readonly SampleStock[], order: readonly ReceiptLine[], quantities: Record<string, string>) {
  const batch = order.map(line => ({ id: line.id, unitPrice: (line.unitCents / 100).toFixed(2),
    quantity: quantities[line.id]?.trim() || '0' }));
  if (batch.some((line, index) => !/^\d+$/.test(line.quantity) || Number(line.quantity) > order[index].ordered - order[index].received)) return null;
  const positive = batch.filter(line => Number(line.quantity) > 0);
  if (!positive.length) return null;
  const receipt = prepareInventoryDocument(stock, positive, 'purchase');
  if (!receipt) return null;
  const lines = order.map((line, index) => ({ ...line, received: line.received + Number(batch[index].quantity) }));
  return { stock: receipt.stock, lines, complete: lines.every(line => line.received === line.ordered) };
}

export function refundSampleSale(stock: readonly SampleStock[], entries: readonly { id: string; delta: number }[], refunded: boolean, reason: string) {
  if (refunded || !entries.length || !reason.trim() || reason.trim().length > 200 ||
      new Set(entries.map(entry => entry.id)).size !== entries.length) return null;
  const adjustments = new Map(entries.map(entry => [entry.id, -entry.delta]));
  if (entries.some(entry => !Number.isSafeInteger(entry.delta) || entry.delta >= 0 ||
      !stock.some(row => row.id === entry.id && Number.isSafeInteger(row.units - entry.delta)))) return null;
  return stock.map(row => ({ ...row, units: row.units + (adjustments.get(row.id) ?? 0) }));
}

export function recordSamplePayment(outstanding: number, input: string) {
  const amount = sampleMoney(input);
  if (!Number.isSafeInteger(outstanding) || amount === null || amount <= 0 || amount > outstanding) return null;
  return { amount, outstanding: outstanding - amount };
}
