import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeProductStates } from '../catalog.ts';

test('maps the Central OpsPS slug for display', () => {
  assert.deepEqual(normalizeProductStates({ opsp: 'active', opshr: 'none' }),
    { opsp: 'active', opsps: 'active', opshr: 'none' });
});
test('conflicting OpsPS states fail closed', () => {
  assert.equal(normalizeProductStates({ opsp: 'none', opsps: 'active' }).opsps, undefined);
  assert.equal(normalizeProductStates({ opsp: 'active', opsps: 'none' }).opsps, undefined);
});
test('unknown states and invalid payloads cannot show active access', () => {
  assert.deepEqual(normalizeProductStates(null), {});
  assert.deepEqual(normalizeProductStates([]), {});
  assert.equal(normalizeProductStates({ opsp: true }).opsps, undefined);
  assert.equal(normalizeProductStates({ opsps: 'coming_soon' }).opsps, 'coming_soon');
});
