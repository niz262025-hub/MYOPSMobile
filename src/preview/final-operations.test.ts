import assert from 'node:assert/strict';
import { test } from 'node:test';
import { editTripProduct, financeReportKinds, prepareInventoryDocument, sampleReportCsv, type TripProduct } from './final-operations.ts';
import { findRentalFixture, fixtureBytes } from './rental-fixtures.ts';

test('exports each supported sample report as CSV with report-specific contents', () => {
  const reports = financeReportKinds.map(sampleReportCsv);
  assert.equal(new Set(reports).size, 4);
  assert.ok(reports.every(report => report.endsWith('\r\n')));
  assert.match(sampleReportCsv('profitLoss'), /"net","17.50"/);
});

test('multi-line sale is rejected as a whole when one product has insufficient stock', () => {
  const stock = [{ id: 'A', units: 4, averageCost: 100 }, { id: 'B', units: 1, averageCost: 250 }];
  const lines = [{ id: 'A', quantity: '2', unitPrice: '2' }, { id: 'B', quantity: '2', unitPrice: '3' }];
  assert.equal(prepareInventoryDocument(stock, lines, 'sale'), null);
  assert.equal(stock[0].units, 4);
  const purchase = prepareInventoryDocument(stock, lines, 'purchase');
  assert.ok(purchase);
  assert.equal(purchase.totalCents, 1000);
  assert.equal(purchase.stock[0].averageCost, 800 / 6);
  assert.equal(purchase.stock[1].units, 3);
});

test('trip catalog edits update only the selected variant and preserve the trip', () => {
  const product: TripProduct = { id: 'P', tripId: 'T2', name: 'Sample', category: 'Other', description: '',
    costPrice: '1', sellingPrice: '2', status: 'ready', variants: [
      { id: '1', size: 'S', stock: 4 }, { id: '2', size: 'M', stock: 2 },
    ] };
  const fields = { name: 'New label', description: 'Notes', costPrice: '0.50', sellingPrice: '1.25', size: 'L', stock: '8' };
  const edited = editTripProduct(product, '1', fields);
  assert.equal(edited?.tripId, 'T2');
  assert.deepEqual(edited?.variants, [{ id: '1', size: 'L', stock: 8 }, product.variants[1]]);
  assert.equal(editTripProduct(product, '1', { ...fields, size: 'm' }), null);
  assert.equal(editTripProduct(product, '1', { ...fields, stock: '-1' }), null);
});

test('synthetic documents decode to correct file signatures and unknown paths do not resolve', () => {
  assert.deepEqual([...fixtureBytes('png').slice(0, 8)], [137, 80, 78, 71, 13, 10, 26, 10]);
  assert.equal(Buffer.from(fixtureBytes('pdf').slice(0, 5)).toString(), '%PDF-');
  assert.deepEqual([...fixtureBytes('jpeg').slice(0, 3)], [255, 216, 255]);
  assert.deepEqual([...fixtureBytes('jpeg').slice(-2)], [255, 217]);
  assert.equal(findRentalFixture('myops-sample-rental.pdf'), 'pdf');
  assert.equal(findRentalFixture('../private.pdf'), undefined);
});
