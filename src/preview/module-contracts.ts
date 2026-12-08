import { draftForms, validateDraft, type DraftForm, type DraftValues } from './drafts.ts';

export const modulePreviews = {
  opsfinance: { label: 'Transactions', form: {
    ...draftForms.opsfinance,
    fields: [{ key: 'type', label: 'Type (MONEY_IN or MONEY_OUT)' }, ...draftForms.opsfinance.fields],
  }, editable: false },
  opsps: { label: 'Trips', form: { ...draftForms.opsps, fields: [...draftForms.opsps.fields,
    { key: 'budget', label: 'Budget', kind: 'money', optional: true },
  ] }, editable: true },
  opshr: { label: 'Employees', form: {
    ...draftForms.opshr,
    fields: [...draftForms.opshr.fields, { key: 'position', label: 'Position' },
      { key: 'startDate', label: 'Start date (YYYY-MM-DD)', kind: 'date' },
      { key: 'status', label: 'Status (Aktif, Percubaan, Tidak aktif)' }],
  }, editable: true },
  opsflow: { label: 'Products', form: draftForms.opsflow, editable: true },
} satisfies Record<string, { label: string; form: DraftForm; editable: boolean }>;

export type PreviewModule = keyof typeof modulePreviews;
export type PreviewRecord = { id: string; values: DraftValues };
export type FinanceAccounts = { businessId: string; financialAccountId: string; ledgerAccountId: string };

export function isPreviewModule(slug: string): slug is PreviewModule {
  return Object.hasOwn(modulePreviews, slug);
}

// Pure mappings for the frozen contracts. Scope and verified account selection
// must be supplied by the future authenticated caller, never by an editable draft.
export function prepareModuleRecord(module: PreviewModule, input: DraftValues, accounts?: FinanceAccounts, editing = false) {
  const validation = validateDraft(modulePreviews[module].form, input);
  if (!validation.ok) return validation;
  const v = validation.values;
  switch (module) {
    case 'opsfinance': {
      if (editing) return { ok: false, errors: { form: 'Posted transactions cannot be edited here.' } } as const;
      if (!['MONEY_IN', 'MONEY_OUT'].includes(v.type)) return { ok: false, errors: { type: 'Choose MONEY_IN or MONEY_OUT.' } } as const;
      if (!accounts?.businessId || !accounts.financialAccountId || !accounts.ledgerAccountId) {
        return { ok: false, errors: { form: 'Select a financial account and ledger account.' } } as const;
      }
      return { ok: true, values: v, payload: {
        businessId: accounts.businessId, financial_account_id: accounts.financialAccountId,
        account_id: accounts.ledgerAccountId, type: v.type, date: v.date, description: v.description,
        amount: v.amount, reference_no: v.reference ?? '',
      } } as const;
    }
    case 'opsps':
      return { ok: true, values: v, payload: {
        name: v.name, destination: v.destination, trip_date: v.tripDate, notes: v.notes ?? '',
        budget: Number(v.budget ?? 0), ...(editing ? {} : { status: 'planning' }),
      } } as const;
    case 'opshr': {
      const errors: DraftValues = {};
      if (!/^[A-Z0-9-]{2,24}$/i.test(v.code)) errors.code = 'Use 2–24 letters, numbers or hyphens.';
      if (v.name.length > 100) errors.name = 'Use at most 100 characters.';
      if (v.position.length > 100) errors.position = 'Use at most 100 characters.';
      if (v.email.length > 254) errors.email = 'Use at most 254 characters.';
      if (!['Operasi', 'Kewangan', 'Pentadbiran', 'Jualan'].includes(v.department)) {
        errors.department = 'Choose Operasi, Kewangan, Pentadbiran or Jualan.';
      }
      if (!['Aktif', 'Percubaan', 'Tidak aktif'].includes(v.status)) errors.status = 'Choose a listed status.';
      if (Object.keys(errors).length) return { ok: false, errors } as const;
      return { ok: true, values: v, payload: {
        code: v.code, name: v.name, email: v.email, department: v.department,
        position: v.position, startDate: v.startDate, status: v.status,
      } } as const;
    }
    case 'opsflow':
      return { ok: true, values: { ...v, unit: v.unit || 'pcs' }, payload: {
        name: v.name, sku: v.sku, sellingPrice: Number(v.sellingPrice), minStock: Number(v.minStock),
        unit: v.unit || 'pcs', ...(editing ? {} : { costPrice: 0, stock: 0, status: 'active' }),
      } } as const;
  }
}

function object(value: unknown): Record<string, unknown> | undefined {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as Record<string, unknown> : undefined;
}

const responseFields: Record<PreviewModule, Record<string, string>> = {
  opsfinance: { type: 'transaction_type', date: 'transaction_date', amount: 'amount', description: 'description', reference: 'reference_no' },
  opsps: { name: 'name', destination: 'destination', tripDate: 'trip_date', notes: 'notes', budget: 'budget' },
  opshr: { code: 'code', name: 'name', email: 'email', department: 'department', position: 'position', startDate: 'startDate', status: 'status' },
  opsflow: { name: 'name', sku: 'sku', sellingPrice: 'sellingPrice', minStock: 'minStock', unit: 'unit' },
};

export function decodeModuleRecord(module: PreviewModule, body: unknown): PreviewRecord {
  const row = object(body);
  if (!row || typeof row.id !== 'string' || !row.id.trim()) throw new Error('Invalid record ID.');
  const values: DraftValues = {};
  const form: DraftForm = modulePreviews[module].form;
  for (const field of form.fields) {
    const value = row[responseFields[module][field.key]];
    const numeric = field.kind === 'money' || field.kind === 'positiveMoney' || field.kind === 'nonnegativeInteger';
    if (typeof value === 'string') values[field.key] = value;
    else if (numeric && typeof value === 'number' && Number.isFinite(value)) values[field.key] = String(value);
    else if (!field.optional || value != null) throw new Error('Invalid record field.');
  }
  if (!validateDraft(modulePreviews[module].form, values).ok) throw new Error('Invalid record fields.');
  return { id: row.id, values };
}

export function decodeModuleList(module: PreviewModule, body: unknown): PreviewRecord[] {
  const envelope = object(body);
  const rows = module === 'opsfinance' ? envelope?.transactions : module === 'opshr' ? envelope?.employees : body;
  if (!Array.isArray(rows)) throw new Error('Invalid list response.');
  const records = rows.map(row => decodeModuleRecord(module, row));
  if (new Set(records.map(row => row.id)).size !== records.length) throw new Error('Duplicate record ID.');
  return records;
}

export type MutationReceipt = { id: string; outcome: 'accepted' | 'duplicate' };

export function decodeModuleMutation(module: PreviewModule, body: unknown, editedId?: string): MutationReceipt {
  const envelope = object(body);
  if (module === 'opsfinance') {
    const transaction = object(envelope?.transaction);
    const id = transaction?.transaction_id;
    if (typeof id === 'string' && id && transaction?.status === 'POSTED' && transaction.idempotent === false) {
      return { id, outcome: 'accepted' };
    }
    if (typeof id === 'string' && id && transaction?.status === 'DUPLICATE' && transaction.idempotent === true) {
      return { id, outcome: 'duplicate' };
    }
  } else if (module === 'opsflow') {
    // The verified create repository returns an ID and update resolves void.
    if (editedId && body === undefined) return { id: editedId, outcome: 'accepted' };
    if (!editedId && typeof body === 'string' && body.trim()) return { id: body, outcome: 'accepted' };
    throw new Error('Invalid product mutation response.');
  } else {
    const record = decodeModuleRecord(module, module === 'opshr' ? envelope?.employee : { ...envelope, trip_date: envelope?.tripDate });
    return { id: record.id, outcome: 'accepted' };
  }
  throw new Error('Invalid mutation response.');
}
