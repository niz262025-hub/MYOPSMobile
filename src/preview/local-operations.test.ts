import assert from 'node:assert/strict';
import { test } from 'node:test';
import { changeSampleInventory, isSampleStockAvailable, samplePayroll, sampleRentalTotals, selectStatement } from './local-operations.ts';
import { localCopy } from './local-copy.ts';

test('statement limits the rows to the chosen account and inclusive date range', () => {
  assert.deepEqual(selectStatement('bank', '2026-12-07', '2026-12-08')?.map(row => row.id), ['bank-2']);
  assert.deepEqual(selectStatement('sample-new', '2026-12-01', '2026-12-08'), []);
  assert.equal(selectStatement('bank', '2026-02-30', '2026-12-08'), null);
  assert.equal(selectStatement('bank', '2026-12-09', '2026-12-08'), null);
});

test('stock checks and purchases or sales use integer, nonnegative inventory', () => {
  assert.equal(isSampleStockAvailable(2, 3), false);
  assert.equal(isSampleStockAvailable(2, 2), true);
  assert.deepEqual(changeSampleInventory(5, '2', 'sale'), { kind: 'sale', delta: -2, total: 3 });
  assert.deepEqual(changeSampleInventory(5, '2', 'purchase'), { kind: 'purchase', delta: 2, total: 7 });
  assert.equal(changeSampleInventory(1, '2', 'sale'), null);
  assert.equal(changeSampleInventory(1, '1e1', 'purchase'), null);
});

test('demo payroll rejects invalid deductions', () => {
  assert.deepEqual(samplePayroll(350_000, 25_000, 12_000), { gross: 375_000, net: 363_000 });
  assert.equal(samplePayroll(100, 0, 101), null);
});

test('rental dashboard counts active leases, open tickets and paid cents only', () => {
  assert.deepEqual(sampleRentalTotals({
    properties: [{ id: 'p1', values: {} }],
    leases: [{ id: 'l1', values: { status: 'active' } }],
    payments: [{ id: 'p1', values: { amount: '25.30', status: 'paid' } },
      { id: 'p2', values: { amount: '10', status: 'pending' } }],
    tickets: [{ id: 't1', values: { status: 'in_progress' } }, { id: 't2', values: { status: 'resolved' } }],
    documents: [],
  }), { properties: 1, activeLeases: 1, collectedCents: 2530, openTickets: 1 });
});

test('new operations labels have distinct translations', () => {
  const locales = ['en', 'ms', 'zh', 'ta'] as const;
  for (const key of ['export', 'shipping', 'payroll', 'activeLeases', 'movements'] as const) {
    assert.equal(new Set(locales.map(locale => localCopy(locale, key))).size, 4);
  }
});
