import { previewField, previewValue } from './legacy-copy';
import type { LocalKey } from './local-copy';
import { useLocalCopy } from './LocalPanels';
import { InventoryDocuments } from './InventoryDocuments';
import { useLanguage } from '../language';
import { WorkspaceFilters, emptyFilters } from './WorkspaceFilters';
import { filterWorkspace } from './workspace-tools';
import { workspaceCopy } from './workspace-copy';
import { FinanceOperations } from './FinanceOperations';
import { FlowOperations, HrOperations, PsOperations } from './ModuleOperations';
import { useEffect, useRef, useState } from 'react';
import { ActivityIndicator, Button, StyleSheet, Text, View } from 'react-native';
import { ReferencePreview, StockAdjustment, type StockMovement } from './OperationalPreview';
import { DraftScreen } from './DraftScreen';
import { decodeModuleList, modulePreviews, prepareModuleRecord, type PreviewModule, type PreviewRecord } from './module-contracts';
import type { DraftValues } from './drafts';

type LoadState = { status: 'loading' | 'error' } | { status: 'ready'; records: PreviewRecord[] };
type Panel = { mode: 'list' | 'create' } | { mode: 'detail' | 'edit'; record: PreviewRecord };

const sampleAccounts = { businessId: 'sample-business', financialAccountId: 'sample-bank', ledgerAccountId: 'sample-ledger' };
const sampleLists: Record<PreviewModule, unknown> = {
  opsfinance: { transactions: [{ id: 'sample-transaction', transaction_type: 'MONEY_IN',
    transaction_date: '2026-12-01', description: 'Sample sale', amount: '25.00', reference_no: 'DEMO-1' }] },
  opsps: [{ id: 'sample-trip', name: 'Sample trip', destination: 'Example Mall', trip_date: '2026-12-01', notes: '' }],
  opshr: { employees: [{ id: 'sample-employee', code: 'DEMO-1', name: 'Sample Employee', email: 'employee@example.invalid',
    department: 'Operasi', position: 'Assistant', startDate: '2026-12-01', status: 'Aktif' }] },
  opsflow: [{ id: 'sample-product', name: 'Sample product', sku: 'DEMO-1', sellingPrice: 25, minStock: 0, unit: 'pcs' }],
};

const fixtureCaptions: Record<string, DraftValues> = {
  'sample-transaction': { description: 'Sample sale' },
  'sample-trip': { name: 'Sample trip', destination: 'Example Mall' },
  'sample-employee': { name: 'Sample Employee', position: 'Assistant' },
  'sample-product': { name: 'Sample product' },
};

export function ModuleWorkspace({ module }: { module: PreviewModule }) {
  const { locale } = useLanguage();
  const t = useLocalCopy();
  const [filters, setFilters] = useState(emptyFilters);
  const [confirmArchive, setConfirmArchive] = useState(false);
  const [attempt, setAttempt] = useState(0);
  const { form, editable } = modulePreviews[module];
  const [state, setState] = useState<LoadState>({ status: 'loading' });
  const [panel, setPanel] = useState<Panel>({ mode: 'list' });
  const [movements, setMovements] = useState<Record<string, StockMovement[]>>({});
  const [notice, setNotice] = useState<LocalKey>();
  const [includeSample, setIncludeSample] = useState(true);
  const nextId = useRef(1);

  useEffect(() => {
    const timer = setTimeout(() => {
      try {
        const empty = module === 'opsfinance' ? { transactions: [] } : module === 'opshr' ? { employees: [] } : [];
        setState({ status: 'ready', records: decodeModuleList(module, includeSample ? sampleLists[module] : empty) });
      } catch {
        setState({ status: 'error' });
      }
    }, 0);
    return () => clearTimeout(timer);
  }, [module, includeSample, attempt]);

  if (state.status !== 'ready') return <View style={styles.section}>
    {state.status === 'loading'
      ? <ActivityIndicator accessibilityLabel={t('loadingSamples')} />
      : <>
        <Text accessibilityRole="alert">{t('loadFailed')}</Text>
        <Button title={workspaceCopy(locale, 'retry')} onPress={() => {
          setState({ status: 'loading' });
          setAttempt(value => value + 1);
        }} />
      </>}
  </View>;

  if (panel.mode === 'create' || panel.mode === 'edit') {
    const editing = panel.mode === 'edit' ? panel.record : undefined;
    return <View style={styles.section}>
      <Button title={t('sampleList')} onPress={() => setPanel({ mode: 'list' })} />
      <DraftScreen form={form} initialValues={editing?.values}
        validate={draft => {
          const result = prepareModuleRecord(module, draft, sampleAccounts, Boolean(editing));
          if (!result.ok) return result;
          const normalized: DraftValues = result.values;
          const duplicates = state.records.filter(record => record.id !== editing?.id);
          const fields = module === 'opshr' ? ['code', 'email'] : module === 'opsflow' ? ['sku'] : [];
          const duplicate = fields.find(key => duplicates.some(record =>
            record.values[key]?.toLowerCase() === normalized[key]?.toLowerCase()));
          return duplicate ? { ok: false, errors: { [duplicate]: 'Already used in the sample list.' } } : result;
        }}
        onSave={values => {
          const record = { id: editing?.id ?? `local-${nextId.current++}`, values: { ...editing?.values, ...values } };
          for (const field of form.fields) {
            if (!(field.key in values)) delete record.values[field.key];
          }
          const records = editing ? state.records.map(row => row.id === record.id ? record : row) : [record, ...state.records];
          setState({ status: 'ready', records });
          setNotice(editing ? 'changesSaved' : 'created');
          setPanel({ mode: 'detail', record });
        }}
      />
    </View>;
  }

  function updateSample(record: PreviewRecord, updates: DraftValues) {
    const updated = { ...record, values: { ...record.values, ...updates } };
    if (state.status !== 'ready') return;
    setState({ status: 'ready', records: state.records.map(row => row.id === updated.id ? updated : row) });
    setPanel({ mode: 'detail', record: updated });
  }

  if (panel.mode === 'detail') return <View style={styles.section}>
    <Button title={t('sampleList')} onPress={() => { setConfirmArchive(false); setPanel({ mode: 'list' }); }} />
    {notice ? <Text accessibilityLiveRegion="polite">{t(notice)}</Text> : null}
    {form.fields.map(field => <Text key={field.key} style={styles.text}>
      {previewField(locale, field.key, field.label)} · {previewValue(locale, field.key, panel.record.values[field.key] || '—', fixtureCaptions[panel.record.id]?.[field.key])}
    </Text>)}
    {module === 'opsps' && <>
      <Text>{t('tripStatus')} · {previewValue(locale, 'status', panel.record.values.status ?? 'planning')}</Text>
      {(!panel.record.values.status || panel.record.values.status === 'planning') && <Button title={t('tripOpen')} onPress={() => {
        updateSample(panel.record, { status: 'open' });
        setNotice('tripOpened');
      }} />}
      {panel.record.values.status !== 'closed' && <Button title={t('tripClose')} onPress={() => {
        updateSample(panel.record, { status: 'closed' });
        setNotice('tripClosed');
      }} />}
    </>}
    {module === 'opsflow' && <StockAdjustment key={panel.record.id}
      stock={Number(panel.record.values.stock ?? 0)}
      movements={movements[panel.record.id] ?? []}
      onAdjust={movement => {
        const id = panel.record.id;
        setMovements(current => ({ ...current, [id]: [...(current[id] ?? []), movement] }));
        updateSample(panel.record, { stock: String(movement.stockAfter) });
      }} />}
    {module === 'opsflow' && (confirmArchive ? <View style={styles.section}>
      <Button title={workspaceCopy(locale, 'archiveConfirm')} onPress={() => {
        updateSample(panel.record, { status: 'archived' });
        setConfirmArchive(false);
        setPanel({ mode: 'list' });
      }} />
      <Button title={workspaceCopy(locale, 'cancel')} onPress={() => setConfirmArchive(false)} />
    </View> : <Button title={workspaceCopy(locale, 'archive')} onPress={() => setConfirmArchive(true)} />)}
    {editable && <Button title={t('edit')} onPress={() => setPanel({ mode: 'edit', record: panel.record })} />}
  </View>;

  const filterable = module === 'opshr' || module === 'opsflow';
  const visible = filterable
    ? filterWorkspace(module, state.records, filters.query, filters.department, filters.status)
    : state.records;
  return <View style={styles.section}>
    <Text style={styles.text}>{t(({ opsfinance: 'transactions', opsps: 'trips', opshr: 'employees', opsflow: 'productList' } as const)[module])} · {t('sampleWorkspace')}</Text>
    <ReferencePreview module={module} records={state.records} />
    {module === 'opsfinance' && <FinanceOperations />}
    {module === 'opsps' && <PsOperations />}
    {module === 'opshr' && <HrOperations records={state.records} />}
    {module === 'opsflow' && <><FlowOperations /><InventoryDocuments /></>}
    {filterable && <WorkspaceFilters employee={module === 'opshr'} value={filters} onChange={setFilters} />}
    <Button title={t('createSample')} onPress={() => setPanel({ mode: 'create' })} />
    {state.records.length === 0 && <Text style={styles.text}>{t('empty')}</Text>}
    {state.records.length > 0 && visible.length === 0 && <Text>{workspaceCopy(locale, 'noMatches')}</Text>}
    {visible.map(record => <Button key={record.id}
      title={previewValue(locale, 'caption', record.values.name || record.values.description || record.values.reference || record.id,
        fixtureCaptions[record.id]?.name ?? fixtureCaptions[record.id]?.description)}
      onPress={() => {
        setNotice(undefined);
        setPanel({ mode: 'detail', record });
      }} />)}
    {includeSample && state.records.length === 1 && !state.records[0].id.startsWith('local-') &&
      <Button title={t('emptyStart')} onPress={() => {
        setState({ status: 'loading' });
        setIncludeSample(false);
      }} />}
  </View>;
}

const styles = StyleSheet.create({
  section: { gap: 12, marginTop: 20 },
  text: { color: '#3E4961', fontSize: 16 },
});
