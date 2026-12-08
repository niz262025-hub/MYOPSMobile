import assert from 'node:assert/strict';
import { test } from 'node:test';
import { decodeModuleList, decodeModuleMutation, decodeModuleRecord, prepareModuleRecord } from './module-contracts.ts';

test('Finance requires selected scope and sends decimal strings with the Web keys', () => {
  const draft = { type: 'MONEY_IN', date: '2026-12-07', amount: '20.50', description: ' Test ', businessId: 'ignored' };
  assert.equal(prepareModuleRecord('opsfinance', draft).ok, false);
  const accounts = { businessId: 'verified', financialAccountId: 'bank', ledgerAccountId: 'ledger' };
  const result = prepareModuleRecord('opsfinance', draft, accounts);
  assert.ok(result.ok);
  assert.deepEqual(result.payload, { businessId: 'verified', account_id: 'ledger', financial_account_id: 'bank',
    type: 'MONEY_IN', date: '2026-12-07', description: 'Test', amount: '20.50', reference_no: '' });
  assert.equal(prepareModuleRecord('opsfinance', draft, accounts, true).ok, false);
});

test('PS maps trip date and only sets planning defaults when creating', () => {
  const draft = { name: 'Trip', destination: 'Mall', tripDate: '2026-12-07' };
  const result = prepareModuleRecord('opsps', draft);
  assert.ok(result.ok);
  assert.deepEqual(result.payload, { name: 'Trip', destination: 'Mall', trip_date: '2026-12-07', notes: '', budget: 0, status: 'planning' });
  const edit = prepareModuleRecord('opsps', draft, undefined, true);
  assert.ok(edit.ok);
  assert.equal('status' in edit.payload, false);
});

test('HR enforces the verified employee fields, department and status', () => {
  const draft = { code: 'E-02', name: 'Sample', email: 'person@example.invalid', department: 'Operasi',
    position: 'Assistant', startDate: '2026-12-07', status: 'Aktif' };
  const result = prepareModuleRecord('opshr', { ...draft, organization_id: 'ignored' });
  assert.ok(result.ok);
  assert.deepEqual(result.payload, draft);
  const invalid = prepareModuleRecord('opshr', { ...draft, code: '!', department: 'Unknown', status: 'active' });
  assert.ok(!invalid.ok);
  assert.deepEqual(Object.keys(invalid.errors), ['code', 'department', 'status']);
});

test('Flow uses document fields and preserves stock and status on edit', () => {
  const input = { name: 'Product', sku: 'SKU1', sellingPrice: '12.25', minStock: '0' };
  const result = prepareModuleRecord('opsflow', input, undefined, true);
  assert.ok(result.ok);
  assert.deepEqual(result.payload, { name: 'Product', sku: 'SKU1', sellingPrice: 12.25, minStock: 0, unit: 'pcs' });
  const creation = prepareModuleRecord('opsflow', input);
  assert.ok(creation.ok);
  assert.deepEqual(creation.payload, { ...result.payload, costPrice: 0, stock: 0, status: 'active' });
});

test('decodes Web list shapes, preserves empty state and rejects malformed or duplicate rows', () => {
  assert.deepEqual(decodeModuleList('opshr', { employees: [] }), []);
  assert.throws(() => decodeModuleList('opsfinance', []));
  assert.throws(() => decodeModuleList('opshr', { employees: [{ id: 'sample' }] }));
  const trip = { id: 'sample', name: 'Trip', destination: 'Mall', trip_date: '2026-12-07', notes: null };
  assert.equal(decodeModuleRecord('opsps', trip).values.tripDate, '2026-12-07');
  assert.throws(() => decodeModuleList('opsps', [trip, trip]), /Duplicate/);
  assert.equal(decodeModuleList('opsfinance', { transactions: [{ id: 'txn', transaction_type: 'MONEY_IN',
    transaction_date: '2026-12-07', description: 'Sample', amount: 12.5 }] })[0].values.amount, '12.5');
});

test('validates mutation receipts and distinguishes Finance duplicate posts', () => {
  assert.deepEqual(decodeModuleMutation('opsfinance', { transaction: {
    status: 'DUPLICATE', transaction_id: 'txn', idempotent: true,
  } }), { id: 'txn', outcome: 'duplicate' });
  assert.throws(() => decodeModuleMutation('opsfinance', { transaction: null }));
  assert.equal(decodeModuleMutation('opsps', {
    id: 'trip', name: 'Trip', destination: 'Mall', tripDate: '2026-12-07',
  }).id, 'trip');
  assert.equal(decodeModuleMutation('opshr', { employee: {
    id: 'employee', name: 'Example', code: 'E1', email: 'e@example.invalid', department: 'Operasi',
    position: 'Assistant', startDate: '2026-12-07', status: 'Aktif',
  } }).id, 'employee');
  assert.equal(decodeModuleMutation('opsflow', 'new-product').id, 'new-product');
  assert.equal(decodeModuleMutation('opsflow', undefined, 'edited-product').id, 'edited-product');
});
