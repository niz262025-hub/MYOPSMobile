import assert from 'node:assert/strict';
import { test } from 'node:test';
import { modulePreviews } from './module-contracts.ts';
import { rentalForms } from './rental-resources.ts';
import { localCopy } from './local-copy.ts';
import { previewCaption, previewField, previewValidation, previewValue } from './legacy-copy.ts';

const locales = ['en', 'ms', 'zh', 'ta'] as const;

test('legacy workspace titles, form titles and feedback resolve across four languages', () => {
  for (const key of ['loadingSamples', 'loadFailed', 'tripOpened', 'documentState', 'uploadDone',
    'employeeSample', 'hideReports', 'noAdjustments'] as const) {
    assert.equal(new Set(locales.map(locale => localCopy(locale, key))).size, 4, key);
  }
  for (const form of [...Object.values(modulePreviews).map(value => value.form), ...Object.values(rentalForms)]) {
    assert.equal(new Set(locales.map(locale => previewCaption(locale, form.title))).size, 4, form.title);
    for (const field of form.fields) {
      for (const locale of ['zh', 'ta'] as const) {
        if (field.key !== 'sku') assert.notEqual(previewField(locale, field.key, field.label), field.label, field.label);
      }
    }
  }
});

test('detailed legacy validation retains instructions instead of using generic fallback', () => {
  for (const error of ['Choose exactly one tenancy or property.', 'Amount exceeds the supported range.',
    'Already used in the sample list.', 'Use at most 254 characters.', 'Choose a listed status.']) {
    const messages = locales.map(locale => previewValidation(locale, error, 'fallback'));
    assert.ok(!messages.includes('fallback'));
    assert.equal(new Set(messages).size, 4);
  }
});

test('localizes enum display and unchanged fixtures without translating entered values', () => {
  assert.equal(previewValue('en', 'status', 'Aktif'), 'Active');
  assert.equal(previewValue('zh', 'status', 'closed'), '已关闭');
  assert.equal(previewValue('ta', 'name', 'Sample property', 'Sample property'), 'மாதிரிச் சொத்து');
  assert.equal(previewValue('zh', 'name', 'Sample property'), 'Sample property');
  assert.equal(previewValue('zh', 'name', 'Cash', 'Sample property'), 'Cash');
});
