import assert from 'node:assert/strict';
import { test } from 'node:test';
import { draftForms, getDraftForm, validateDraft } from './drafts.ts';

test('limits development drafts to the five phase-one modules', () => {
  assert.equal(Object.keys(draftForms).length, 5);
  assert.equal(getDraftForm('opswms'), undefined);
  assert.equal(getDraftForm('constructor'), undefined);
});

test('normalizes draft fields without adding accounts, tenant IDs or blank optional values', () => {
  assert.deepEqual(validateDraft(draftForms.opsfinance, {
    date: '2028-02-29', amount: '12.50', description: ' Sample ', reference: ' ', organization_id: 'ignored',
  }), { ok: true, values: { date: '2028-02-29', amount: '12.50', description: 'Sample' } });
});

test('catches invalid dates, money, email and whole numbers', () => {
  const invalid = [
    [draftForms.opsfinance, { date: '2026-02-29', amount: '0', description: 'Sample' }, ['date', 'amount']],
    [draftForms.opsps, { name: 'Trip', destination: 'Sample', tripDate: '2026-04-31' }, ['tripDate']],
    [draftForms.opshr, { code: 'E1', name: 'Sample', email: 'invalid', department: 'Example' }, ['email']],
    [draftForms.opsrental, { name: 'Sample', address: 'Address', parkingSpaces: '-1' }, ['parkingSpaces']],
    [draftForms.opsflow, { name: 'Sample', sku: 'S1', sellingPrice: '1e3', minStock: '1.5' }, ['sellingPrice', 'minStock']],
  ] as const;
  for (const [form, input, keys] of invalid) {
    const result = validateDraft(form, input);
    assert.equal(result.ok, false);
    if (!result.ok) assert.deepEqual(Object.keys(result.errors), keys);
  }
});
