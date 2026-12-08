import { changeSampleInventory } from './local-operations.ts';
import { sampleFinanceReports } from './sample-reports.ts';

export const financeReportKinds = ['trialBalance', 'profitLoss', 'balanceSheet', 'generalLedger'] as const;
export type FinanceReportKind = typeof financeReportKinds[number];

export function sampleReportCsv(kind: FinanceReportKind) {
  const r = sampleFinanceReports();
  const money = (cents: number) => (cents / 100).toFixed(2);
  const rows = {
    trialBalance: [['account', 'debit', 'credit'], ...Object.entries(r.ledger.reduce<Record<string, number[]>>((totals, row) => {
      const [debit, credit] = totals[row.account] ?? [0, 0];
      totals[row.account] = [debit + row.debit, credit + row.credit];
      return totals;
    }, {})).map(([account, [debit, credit]]) => [account, money(debit), money(credit)])],
    profitLoss: [['line', 'amount'], ['income', money(r.income)], ['expenses', money(r.expenses)], ['net', money(r.net)]],
    balanceSheet: [['line', 'amount'], ['assets', money(r.assets)], ['liabilities', '0.00'], ['equity', money(r.equity)]],
    generalLedger: [['account', 'debit', 'credit'], ...r.ledger.map(row => [row.account, money(row.debit), money(row.credit)])],
  };
  return rows[kind].map(row => row.map(value => '"' + value.replaceAll('"', '""') + '"').join(',')).join('\r\n') + '\r\n';
}

export type SampleStock = { id: string; units: number; averageCost: number };
type InventoryLine = { id: string; quantity: string; unitPrice: string };

export function prepareInventoryDocument(stock: readonly SampleStock[], input: readonly InventoryLine[], kind: 'purchase' | 'sale') {
  const lines = input.filter(line => line.quantity.trim() || line.unitPrice.trim());
  if (!lines.length || new Set(lines.map(line => line.id)).size !== lines.length) return null;

  const updates = new Map<string, SampleStock>();
  const entries = [];
  let totalCents = 0;
  for (const line of lines) {
    const row = stock.find(product => product.id === line.id);
    const price = line.unitPrice.trim();
    const move = row && changeSampleInventory(row.units, line.quantity, kind);
    const unitCents = Math.round(Number(price) * 100);
    if (!row || !move || !/^\d+(?:\.\d{1,2})?$/.test(price) || !Number.isSafeInteger(unitCents)) return null;
    const lineCents = Math.abs(move.delta) * unitCents;
    if (!Number.isSafeInteger(lineCents) || !Number.isSafeInteger(totalCents + lineCents)) return null;
    totalCents += lineCents;
    const averageCost = kind === 'purchase' ? (row.units * row.averageCost + lineCents) / move.total : row.averageCost;
    updates.set(row.id, { ...row, units: move.total, averageCost });
    entries.push({ ...move, id: row.id, unitCents, lineCents });
  }
  return { stock: stock.map(row => updates.get(row.id) ?? row), entries, totalCents };
}

export type TripProduct = {
  id: string; tripId: string; name: string; category: 'Clothing' | 'Shoes' | 'Other';
  description: string; costPrice: string; sellingPrice: string; status: 'ready' | 'preorder';
  variants: { id: string; size: string; stock: number }[];
};

export function editTripProduct(product: TripProduct, variantId: string, fields: {
  name: string; description: string; costPrice: string; sellingPrice: string; size: string; stock: string;
  category?: TripProduct['category']; status?: TripProduct['status'];
}): TripProduct | null {
  const name = fields.name.trim();
  const size = fields.size.trim();
  const costPrice = fields.costPrice.trim();
  const sellingPrice = fields.sellingPrice.trim();
  const money = (value: string) => /^\d+(?:\.\d{1,2})?$/.test(value) && Number.isSafeInteger(Math.round(Number(value) * 100));
  const stock = Number(fields.stock);
  if (!name || !size || !money(costPrice) || !money(sellingPrice) || !/^\d+$/.test(fields.stock.trim())
      || !Number.isSafeInteger(stock) || !product.variants.some(row => row.id === variantId)
      || product.variants.some(row => row.id !== variantId && row.size.toLowerCase() === size.toLowerCase())) return null;
  return { ...product, name, description: fields.description.trim(), costPrice, sellingPrice,
    category: fields.category ?? product.category, status: fields.status ?? product.status,
    variants: product.variants.map(row => row.id === variantId ? { ...row, size, stock } : row) };
}
