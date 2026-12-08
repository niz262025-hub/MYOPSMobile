import assert from 'node:assert/strict';
import { test } from 'node:test';
import { prepareRentalProperty } from './rental-property.ts';

test('maps only verified Rental property body fields', () => {
  assert.deepEqual(prepareRentalProperty({
    name: ' Sample ', address: ' Test address ', unitLabel: ' A-02 ', parkingSpaces: '0',
    organization_id: 'ignored', created_by: 'ignored',
  }), { ok: true, payload: { name: 'Sample', address: 'Test address', unit_label: 'A-02', parking_spaces: 0 } });
});

test('omits optional fields and rejects unsafe parking values', () => {
  const input = { name: 'Sample', address: 'Test address' };
  assert.deepEqual(prepareRentalProperty(input), { ok: true, payload: input });
  for (const parkingSpaces of ['1.5', '-1', '2147483648']) {
    const result = prepareRentalProperty({ ...input, parkingSpaces });
    assert.ok(!result.ok && result.errors.parkingSpaces);
  }
});
