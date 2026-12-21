import { draftForms, validateDraft, type DraftForm, type DraftValidation, type DraftValues } from './drafts.ts';
import { prepareRentalProperty } from './rental-property.ts';

export const rentalForms = {
  properties: draftForms.opsrental,
  leases: { title: 'Tenancy', fields: [
    { key: 'property_id', label: 'Sample property ID' }, { key: 'tenant_user_id', label: 'Sample tenant UUID' },
    { key: 'monthly_rent', label: 'Monthly rent (RM)', kind: 'money' },
    { key: 'start_date', label: 'Start date (YYYY-MM-DD)', kind: 'date' },
    { key: 'end_date', label: 'End date (YYYY-MM-DD)', kind: 'date', optional: true },
    { key: 'status', label: 'Status (draft, active, ended)' },
  ] },
  payments: { title: 'Rental payment', fields: [
    { key: 'lease_id', label: 'Sample tenancy ID' }, { key: 'amount', label: 'Amount (RM)', kind: 'positiveMoney' },
    { key: 'due_date', label: 'Due date (YYYY-MM-DD)', kind: 'date' },
    { key: 'status', label: 'Status (pending, paid, overdue)' },
    { key: 'reference', label: 'Reference', optional: true },
  ] },
  tickets: { title: 'Maintenance ticket', fields: [
    { key: 'lease_id', label: 'Sample tenancy ID' }, { key: 'title', label: 'Title' },
    { key: 'description', label: 'Description', multiline: true, optional: true },
    { key: 'status', label: 'Status (open, in_progress, resolved, closed)' },
  ] },
  documents: { title: 'Document metadata', fields: [
    { key: 'lease_id', label: 'Sample tenancy ID', optional: true },
    { key: 'property_id', label: 'Sample property ID', optional: true },
    { key: 'filename', label: 'Sample filename' }, { key: 'mime_type', label: 'Media type' },
    { key: 'size', label: 'Sample size in bytes', kind: 'nonnegativeInteger' },
  ] },
} satisfies Record<string, DraftForm>;

export type RentalResource = keyof typeof rentalForms;
export type RentalRecord = { id: string; values: DraftValues };
export type RentalRecords = Record<RentalResource, RentalRecord[]>;

export function rentalSampleId(number: number): string {
  return `00000000-0000-4000-8000-${String(number).padStart(12, '0')}`;
}
export const sampleTenantId = rentalSampleId(2);

export function prepareRentalRecord(resource: RentalResource, draft: DraftValues, records: RentalRecords, now: string): DraftValidation & { payload?: object } {
  if (resource === 'properties') {
    const property = prepareRentalProperty(draft);
    if (!property.ok) return property;
    const validation = validateDraft(rentalForms.properties, draft);
    return validation.ok ? { ...validation, payload: property.payload } : validation;
  }

  const result = validateDraft(rentalForms[resource], draft);
  if (!result.ok) return result;
  const v = result.values;
  const errors: DraftValues = {};
  if (v.property_id && !records.properties.some(row => row.id === v.property_id)) errors.property_id = 'Choose an existing sample property.';
  if (v.lease_id && !records.leases.some(row => row.id === v.lease_id)) errors.lease_id = 'Choose an existing sample tenancy.';
  const allowed = resource === 'leases' ? ['draft', 'active', 'ended']
    : resource === 'payments' ? ['pending', 'paid', 'overdue'] : ['open', 'in_progress', 'resolved', 'closed'];
  if (resource !== 'documents' && !allowed.includes(v.status)) errors.status = 'Choose a listed status.';

  if (resource === 'leases') {
    if (v.tenant_user_id !== sampleTenantId) errors.tenant_user_id = 'Use the displayed sample tenant UUID.';
    if (v.end_date && v.end_date < v.start_date) errors.end_date = 'End date must be on or after the start date.';
    if (Number(v.monthly_rent) >= 10_000_000_000) errors.monthly_rent = 'Amount exceeds the supported range.';
  }
  if (resource === 'payments' && Number(v.amount) >= 10_000_000_000) errors.amount = 'Amount exceeds the supported range.';
  if (resource === 'documents') {
    if (Boolean(v.lease_id) === Boolean(v.property_id)) errors.form = 'Choose exactly one tenancy or property.';
    if (v.filename.length > 180 || /[\\/\x00-\x1f\x7f]/.test(v.filename)) errors.filename = 'Enter a filename without directories or control characters.';
    if (!['application/pdf', 'image/png', 'image/jpeg', 'text/plain'].includes(v.mime_type)) errors.mime_type = 'Use PDF, PNG, JPEG or plain text.';
    if (Number(v.size) < 1 || Number(v.size) > 3 * 1024 * 1024) errors.size = 'Sample size must be between 1 byte and 3 MB.';
  }
  if (Object.keys(errors).length) return { ok: false, errors } as const;

  switch (resource) {
    case 'leases':
      return { ...result, payload: { property_id: v.property_id, tenant_user_id: v.tenant_user_id,
        monthly_rent: Number(v.monthly_rent), currency: 'MYR', start_date: v.start_date, end_date: v.end_date ?? null, status: v.status } };
    case 'payments':
      return { ...result, values: { ...v, paid_at: v.status === 'paid' ? now : '' },
        payload: { lease_id: v.lease_id, amount: Number(v.amount), due_date: v.due_date,
          paid_at: v.status === 'paid' ? now : null, status: v.status, reference: v.reference ?? '' } };
    case 'tickets':
      return { ...result, payload: { lease_id: v.lease_id, title: v.title, description: v.description ?? '', status: v.status } };
    case 'documents':
      return { ...result, values: { ...v, state: 'pending' }, payload: {
        filename: v.filename, mime_type: v.mime_type, ...(v.lease_id ? { lease_id: v.lease_id } : { property_id: v.property_id }),
      } };
  }
}
