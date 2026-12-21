import assert from 'node:assert/strict';
import { test } from 'node:test';
import { canApplyScopedResponse, canFinishSamplePacking, filterWorkspace } from './workspace-tools.ts';
import { workspaceCopy } from './workspace-copy.ts';

test('HR combines employee text, department and status filtering', () => {
  const rows = [
    { id: '1', values: { name: 'Sample One', code: 'HR-1', department: 'Operasi', status: 'Aktif' } },
    { id: '2', values: { name: 'Sample Two', code: 'HR-2', department: 'Jualan', status: 'Aktif' } },
  ];
  assert.deepEqual(filterWorkspace('opshr', rows, ' hr-1 ', 'Operasi', 'Aktif'), [rows[0]]);
  assert.deepEqual(filterWorkspace('opshr', rows, 'sample', 'Operasi', 'Percubaan'), []);
});

test('Flow matches SKU and hides archived products even with a matching query', () => {
  const rows = [
    { id: '1', values: { name: 'Sample One', sku: 'SKU-1', status: 'active' } },
    { id: '2', values: { name: 'Sample Two', sku: 'SKU-2', status: 'archived' } },
  ];
  assert.deepEqual(filterWorkspace('opsflow', rows, 'sku'), [rows[0]]);
  assert.deepEqual(filterWorkspace('opsflow', rows, 'sku-2'), []);
});

test('packing requires a nonempty order with all items packed', () => {
  assert.equal(canFinishSamplePacking([]), false);
  assert.equal(canFinishSamplePacking([true, false]), false);
  assert.equal(canFinishSamplePacking([true, true]), true);
});

test('responses from a prior organization or session cannot be applied', () => {
  const scope = { sessionGeneration: 4, organizationId: 'sample-a' };
  assert.equal(canApplyScopedResponse(scope, { ...scope }), true);
  assert.equal(canApplyScopedResponse(scope, null), false);
  assert.equal(canApplyScopedResponse(scope, { ...scope, organizationId: 'sample-b' }), false);
  assert.equal(canApplyScopedResponse(scope, { ...scope, sessionGeneration: 5 }), false);
});

test('new search copy is available in all four supported languages', () => {
  assert.equal(new Set((['en', 'ms', 'zh', 'ta'] as const).map(locale => workspaceCopy(locale, 'search'))).size, 4);
});
