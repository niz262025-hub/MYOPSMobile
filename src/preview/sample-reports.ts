import type { PreviewRecord } from './module-contracts';

const financeLedger = [
  { account: 'Cash', class: 'asset', debit: 60_000, credit: 0 },
  { account: 'Opening equity', class: 'equity', debit: 0, credit: 60_000 },
  { account: 'Cash', class: 'asset', debit: 2_500, credit: 0 },
  { account: 'Sales', class: 'income', debit: 0, credit: 2_500 },
  { account: 'Office supplies', class: 'expense', debit: 750, credit: 0 },
  { account: 'Cash', class: 'asset', debit: 0, credit: 750 },
] as const;

export function sampleFinanceReports() {
  const debit = financeLedger.reduce((sum, line) => sum + line.debit, 0);
  const credit = financeLedger.reduce((sum, line) => sum + line.credit, 0);
  const income = financeLedger.filter(line => line.class === 'income').reduce((sum, line) => sum + line.credit - line.debit, 0);
  const expenses = financeLedger.filter(line => line.class === 'expense').reduce((sum, line) => sum + line.debit - line.credit, 0);
  const assets = financeLedger.filter(line => line.class === 'asset').reduce((sum, line) => sum + line.debit - line.credit, 0);
  const openingEquity = financeLedger.filter(line => line.class === 'equity').reduce((sum, line) => sum + line.credit - line.debit, 0);
  return { debit, credit, income, expenses, net: income - expenses, assets, equity: openingEquity + income - expenses, ledger: financeLedger };
}

export function sampleHrCounts(employees: PreviewRecord[]) {
  return { employees: employees.length, active: employees.filter(row => row.values.status === 'Aktif').length };
}
