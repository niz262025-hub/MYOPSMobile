import assert from 'node:assert/strict';
import { test } from 'node:test';
import { receiveSampleOrder, recordSamplePayment, refundSampleSale, sampleTotals } from './inventory-accounting.ts';
import { previewField, previewValidation } from './legacy-copy.ts';

test('computes sample tax after discount in cents and rejects excessive discounts', () => {
  assert.deepEqual(sampleTotals(1000, '2.00', '6'), { subtotal: 1000, discount: 200, tax: 48, total: 848 });
  assert.equal(sampleTotals(1000, '10.01', '6'), null);
  assert.equal(sampleTotals(1000, '0', '101'), null);
});

test('partial receipts add only received quantities and reject an over-receipt atomically', () => {
  const stock = [{ id: 'A', units: 5, averageCost: 100 }];
  const order = [{ id: 'A', ordered: 4, received: 0, unitCents: 150 }];
  const partial = receiveSampleOrder(stock, order, { A: '2' });
  assert.ok(partial);
  assert.equal(partial.complete, false);
  assert.equal(partial.stock[0].units, 7);
  assert.equal(partial.lines[0].received, 2);
  assert.equal(receiveSampleOrder(partial.stock, partial.lines, { A: '3' }), null);
  assert.equal(receiveSampleOrder(partial.stock, partial.lines, { A: '2' })?.complete, true);
});

test('full sale return restores original quantities once with a reason', () => {
  const stock = [{ id: 'A', units: 3, averageCost: 100 }];
  assert.deepEqual(refundSampleSale(stock, [{ id: 'A', delta: -2 }], false, 'Sample return'),
    [{ id: 'A', units: 5, averageCost: 100 }]);
  assert.equal(refundSampleSale(stock, [{ id: 'A', delta: -2 }], true, 'Repeated'), null);
  assert.equal(refundSampleSale(stock, [{ id: 'another', delta: -2 }], false, 'Wrong item'), null);
});

test('sample payment cannot exceed invoice balance', () => {
  assert.deepEqual(recordSamplePayment(1000, '3.25'), { amount: 325, outstanding: 675 });
  assert.equal(recordSamplePayment(675, '6.76'), null);
  assert.deepEqual(recordSamplePayment(675, '6.75'), { amount: 675, outstanding: 0 });
});

test('draft labels and common errors resolve in all supported locales', () => {
  for (const locale of ['en', 'ms', 'zh', 'ta'] as const) {
    assert.match(previewField(locale, 'due_date', 'Due date (YYYY-MM-DD)'), /YYYY-MM-DD/);
    assert.notEqual(previewValidation(locale, 'Required.', 'fallback'), 'fallback');
  }
  assert.equal(previewValidation('ms', 'Unlisted detailed English error.', 'Semak input'), 'Semak input');
});
