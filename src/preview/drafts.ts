export type FieldKind = 'text' | 'email' | 'date' | 'money' | 'positiveMoney' | 'nonnegativeInteger';
type Field = {
  key: string;
  label: string;
  kind?: FieldKind;
  optional?: boolean;
  multiline?: boolean;
};

export type DraftForm = { title: string; fields: readonly Field[] };
export type DraftValues = Record<string, string>;
export type DraftFieldErrors = Record<string, string>;
export type DraftValidation =
  | { ok: true; values: DraftValues }
  | { ok: false; errors: DraftFieldErrors };

// These are local draft fields. Account selectors and all organization IDs belong
// to the future certified integration and are deliberately absent from drafts.
export const draftForms = {
  opsfinance: {
    title: 'Transaction draft',
    fields: [
      { key: 'date', label: 'Date (YYYY-MM-DD)', kind: 'date' },
      { key: 'amount', label: 'Amount (RM)', kind: 'positiveMoney' },
      { key: 'description', label: 'Description', multiline: true },
      { key: 'reference', label: 'Reference', optional: true },
    ],
  },
  opsps: {
    title: 'Shopping trip draft',
    fields: [
      { key: 'name', label: 'Trip name' },
      { key: 'destination', label: 'Shopping destination' },
      { key: 'tripDate', label: 'Trip date (YYYY-MM-DD)', kind: 'date' },
      { key: 'notes', label: 'Notes', optional: true, multiline: true },
    ],
  },
  opshr: {
    title: 'Employee draft',
    fields: [
      { key: 'code', label: 'Employee code' },
      { key: 'name', label: 'Full name' },
      { key: 'email', label: 'Work email', kind: 'email' },
      { key: 'department', label: 'Department' },
    ],
  },
  opsrental: {
    title: 'Property draft',
    fields: [
      { key: 'name', label: 'Property name' },
      { key: 'address', label: 'Address', multiline: true },
      { key: 'unitLabel', label: 'Unit label', optional: true },
      { key: 'parkingSpaces', label: 'Parking spaces', kind: 'nonnegativeInteger', optional: true },
    ],
  },
  opsflow: {
    title: 'Product draft',
    fields: [
      { key: 'name', label: 'Product name' },
      { key: 'sku', label: 'SKU' },
      { key: 'sellingPrice', label: 'Selling price (RM)', kind: 'money' },
      { key: 'minStock', label: 'Minimum stock', kind: 'nonnegativeInteger' },
      { key: 'unit', label: 'Unit', optional: true },
    ],
  },
} satisfies Record<string, DraftForm>;

export function getDraftForm(slug: string): DraftForm | undefined {
  return Object.hasOwn(draftForms, slug) ? draftForms[slug as keyof typeof draftForms] : undefined;
}

function isCalendarDate(value: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value) || value.startsWith('0000')) return false;
  const date = new Date(value + 'T00:00:00Z');
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
}

function fieldError(field: Field, value: string): string | undefined {
  if (!value) return field.optional ? undefined : 'Required.';
  switch (field.kind) {
    case 'email':
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value) ? undefined : 'Enter a valid email address.';
    case 'date':
      return isCalendarDate(value) ? undefined : 'Enter a valid date in YYYY-MM-DD format.';
    case 'money':
    case 'positiveMoney': {
      const valid = /^\d+(?:\.\d{1,2})?$/.test(value) && Number.isFinite(Number(value))
        && (field.kind === 'money' || Number(value) > 0);
      return valid ? undefined : field.kind === 'money'
        ? 'Enter a nonnegative amount with up to two decimal places.'
        : 'Enter an amount greater than zero with up to two decimal places.';
    }
    case 'nonnegativeInteger':
      return /^\d+$/.test(value) && Number.isSafeInteger(Number(value))
        ? undefined : 'Enter a nonnegative whole number.';
  }
}

export function validateDraft(form: DraftForm, draft: DraftValues): DraftValidation {
  const errors: DraftFieldErrors = {};
  const values: DraftValues = {};
  for (const field of form.fields) {
    const value = (draft[field.key] ?? '').trim();
    const error = fieldError(field, value);
    if (error) errors[field.key] = error;
    else if (value) values[field.key] = value;
  }
  return Object.keys(errors).length ? { ok: false, errors } : { ok: true, values };
}
