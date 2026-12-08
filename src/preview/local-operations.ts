export const sampleStatementRows = [
  { id: 'bank-1', account: 'bank', date: '2026-12-01', cents: 50_000 },
  { id: 'bank-2', account: 'bank', date: '2026-12-07', cents: 2_500 },
  { id: 'cash-1', account: 'cash', date: '2026-12-08', cents: -750 },
] as const;

export function selectStatement(account: string, from: string, to: string) {
  const day = (value: string) => {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parsed = new Date(value + 'T00:00:00Z');
    return Number.isFinite(parsed.getTime()) && parsed.toISOString().slice(0, 10) === value;
  };
  if (!day(from) || !day(to) || from > to) return null;
  return sampleStatementRows.filter(row => row.account === account && row.date >= from && row.date <= to);
}

export function changeSampleInventory(onHand: number, quantity: string, kind: 'purchase' | 'sale') {
  const units = Number(quantity);
  if (!/^\d+$/.test(quantity.trim()) || !Number.isSafeInteger(units) || units < 1 ||
      !Number.isSafeInteger(onHand) || onHand < 0) return null;
  const delta = kind === 'purchase' ? units : -units;
  const total = onHand + delta;
  return Number.isSafeInteger(total) && total >= 0 ? { kind, delta, total } : null;
}

export function isSampleStockAvailable(onHand: number, requested: number) {
  return Number.isSafeInteger(requested) && requested > 0 && requested <= onHand;
}

export function samplePayroll(basic: number, allowance: number, deductions: number) {
  const gross = basic + allowance;
  if ([basic, allowance, deductions, gross].some(value => !Number.isSafeInteger(value) || value < 0) || deductions > gross) return null;
  return { gross, net: gross - deductions };
}

export function sampleRentalTotals(records: import('./rental-resources').RentalRecords) {
  return {
    properties: records.properties.length,
    activeLeases: records.leases.filter(row => row.values.status === 'active').length,
    collectedCents: records.payments.filter(row => row.values.status === 'paid')
      .reduce((sum, row) => sum + Math.round(Number(row.values.amount) * 100), 0),
    openTickets: records.tickets.filter(row => ['open', 'in_progress'].includes(row.values.status)).length,
  };
}
