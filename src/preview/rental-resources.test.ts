import assert from 'node:assert/strict';
import { test } from 'node:test';
import { prepareRentalRecord, rentalSampleId, sampleTenantId, type RentalRecords } from './rental-resources.ts';
import { sampleStockAdjustment } from './operational-actions.ts';

const property = rentalSampleId(1);
const lease = rentalSampleId(3);
const now = '2026-12-08T09:00:00.000Z';
const records: RentalRecords = {
  properties: [{ id: property, values: { name: 'Sample' } }],
  leases: [{ id: lease, values: { property_id: property } }],
  payments: [], tickets: [], documents: [],
};

test('tenancy validates local associations and date order before mapping', () => {
  const input = { property_id: property, tenant_user_id: sampleTenantId, monthly_rent: '1200.50',
    start_date: '2026-12-08', status: 'active' };
  const created = prepareRentalRecord('leases', input, records, now);
  assert.ok(created.ok);
  assert.deepEqual(created.payload, { ...input, monthly_rent: 1200.5, currency: 'MYR', end_date: null });
  const invalid = prepareRentalRecord('leases', { ...input, property_id: 'other', end_date: '2026-12-07' }, records, now);
  assert.ok(!invalid.ok && invalid.errors.property_id && invalid.errors.end_date);
});

test('payment and ticket payloads stay lease scoped and preserve verified status values', () => {
  const paid = prepareRentalRecord('payments', { lease_id: lease, amount: '1200', due_date: '2026-12-08', status: 'paid' }, records, now);
  assert.ok(paid.ok);
  assert.deepEqual(paid.payload, { lease_id: lease, amount: 1200, due_date: '2026-12-08', paid_at: now, status: 'paid', reference: '' });
  const ticket = prepareRentalRecord('tickets', { lease_id: lease, title: 'Sample repair', status: 'resolved' }, records, now);
  assert.ok(ticket.ok);
  assert.deepEqual(ticket.payload, { lease_id: lease, title: 'Sample repair', description: '', status: 'resolved' });
  assert.equal(prepareRentalRecord('tickets', { lease_id: 'other', title: 'Repair', status: 'invalid' }, records, now).ok, false);
});

test('document preview validates one association, media and size and always starts pending', () => {
  const input = { filename: 'sample.pdf', mime_type: 'application/pdf', size: '500', property_id: property };
  const doc = prepareRentalRecord('documents', { ...input, state: 'ready', content_base64: 'ignored' }, records, now);
  assert.ok(doc.ok);
  assert.deepEqual(doc.payload, { filename: 'sample.pdf', mime_type: 'application/pdf', property_id: property });
  assert.equal(doc.values.state, 'pending');
  const invalid = prepareRentalRecord('documents', { ...input, lease_id: lease, filename: '../bad', size: '3145729', mime_type: 'text/html' }, records, now);
  assert.ok(!invalid.ok && invalid.errors.form && invalid.errors.filename && invalid.errors.size && invalid.errors.mime_type);
});

test('stock adjustment uses the quantity delta and rejects fractional or negative stock', () => {
  assert.deepEqual(sampleStockAdjustment(5, '2', ' Count '),
    { type: 'ADJUSTMENT', quantity: -3, stockAfter: 2, note: 'Count' });
  assert.equal(sampleStockAdjustment(5, '-1', ''), null);
  assert.equal(sampleStockAdjustment(5, '2.5', ''), null);
});
