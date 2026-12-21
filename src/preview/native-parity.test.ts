import assert from 'node:assert/strict';
import { test } from 'node:test';
import { rentalTrialLimit, sampleDocumentText, sampleDocumentTransition, sampleDocumentUpload } from './document-lifecycle.ts';
import { prepareModuleRecord } from './module-contracts.ts';
import { preflightModuleRequest } from './preview-access.ts';
import { sampleFinanceReports, sampleHrCounts } from './sample-reports.ts';

test('synthetic upload matches the verified wire shape and download is ready-only', () => {
  const upload = sampleDocumentUpload({ property_id: 'sample-property' });
  assert.equal(upload.property_id, 'sample-property');
  assert.equal(upload.mime_type, 'text/plain');
  assert.equal(Buffer.from(upload.content_base64, 'base64').toString(), sampleDocumentText);
  assert.equal(sampleDocumentTransition('pending', 'download'), null);
  assert.equal(sampleDocumentTransition('pending', 'upload'), 'ready');
  assert.equal(sampleDocumentTransition('ready', 'download'), 'ready');
  assert.equal(sampleDocumentTransition('ready', 'delete'), 'deleting');
  assert.equal(sampleDocumentTransition('deleting', 'download'), null);
  assert.equal(rentalTrialLimit, 30);
});

test('integration preflight denies uncertified, expired, cross-organization and unentitled requests', () => {
  const active = { organizationId: 'A', expiresAt: 100, idleExpiresAt: 80, entitlement: 'active' } as const;
  assert.equal(preflightModuleRequest(false, active, 'A', 10), 'restricted');
  assert.equal(preflightModuleRequest(true, null, 'A', 10), 'session_expired');
  assert.equal(preflightModuleRequest(true, active, 'A', 80), 'session_expired');
  assert.equal(preflightModuleRequest(true, { ...active, expiresAt: 9 }, 'A', 10), 'session_expired');
  assert.equal(preflightModuleRequest(true, active, 'B', 10), 'organization_denied');
  assert.equal(preflightModuleRequest(true, { ...active, entitlement: 'coming_soon' }, 'A', 10), 'entitlement_denied');
  assert.equal(preflightModuleRequest(true, active, 'A', 10), 'eligible');
});

test('sample finance reports balance and HR counts project active records', () => {
  const finance = sampleFinanceReports();
  assert.equal(finance.debit, finance.credit);
  assert.equal(finance.assets, finance.equity);
  assert.equal(finance.net, 1750);
  assert.deepEqual(sampleHrCounts([{ id: '1', values: { status: 'Aktif' } },
    { id: '2', values: { status: 'Percubaan' } }]), { employees: 2, active: 1 });
});

test('trip edit maps budget without changing lifecycle status', () => {
  const input = { name: 'Trip', destination: 'Venue', tripDate: '2026-12-08', budget: '15.50' };
  const result = prepareModuleRecord('opsps', input, undefined, true);
  assert.ok(result.ok && 'budget' in result.payload);
  assert.equal(result.payload.budget, 15.5);
  assert.equal('status' in result.payload, false);
  assert.equal(prepareModuleRecord('opsps', { ...input, budget: '-1' }).ok, false);
});
