import { useState } from 'react';
import { Text } from 'react-native';
import { LocalButton, LocalInput, LocalPanel, Segment, useLocalCopy } from './LocalPanels';
import { prepareInventoryDocument, type SampleStock } from './final-operations';

const catalog: SampleStock[] = [{ id: 'SKU-DEMO-01', units: 5, averageCost: 400 }, { id: 'SKU-DEMO-02', units: 8, averageCost: 250 }];
type Document = { id: number; kind: 'purchase' | 'sale'; result: NonNullable<ReturnType<typeof prepareInventoryDocument>> };
const rm = (cents: number) => 'RM ' + (cents / 100).toFixed(2);

export function InventoryDocuments() {
  const t = useLocalCopy();
  const [stock, setStock] = useState(catalog);
  const [kind, setKind] = useState<'purchase' | 'sale'>('purchase');
  const [input, setInput] = useState(() => catalog.map(({ id }) => ({ id, quantity: '', unitPrice: '' })));
  const [documents, setDocuments] = useState<Document[]>([]);
  const [view, setView] = useState<'draft' | 'documents' | 'report'>('draft');
  const [active, setActive] = useState<Document | null>(null);
  const pending = prepareInventoryDocument(stock, input, kind);

  function edit(id: string, field: 'quantity' | 'unitPrice', value: string) {
    setInput(rows => rows.map(row => row.id === id ? { ...row, [field]: value } : row));
  }

  return <LocalPanel title={t('inventoryDocuments')}>
    <Segment items={([{ key: 'draft', label: t('draft') }, { key: 'documents', label: t('documents') },
      { key: 'report', label: t('report') }])} value={view} onChange={value => { setView(value); setActive(null); }} />
    {view === 'draft' && <>
      <Segment items={(['purchase', 'sale'] as const).map(key => ({ key, label: t(key) }))} value={kind} onChange={setKind} />
      {input.map(row => <LocalPanel key={row.id} title={row.id}>
        <LocalInput title={t('quantity')} value={row.quantity} onChange={value => edit(row.id, 'quantity', value)} numeric />
        <LocalInput title={t('unitPrice')} value={row.unitPrice} onChange={value => edit(row.id, 'unitPrice', value)} />
      </LocalPanel>)}
      {pending ? <Text>{t('total')} · {rm(pending.totalCents)}</Text>
        : input.some(row => row.quantity || row.unitPrice) && <Text accessibilityRole="alert">{t('invalid')}</Text>}
      <LocalButton title={t('save')} disabled={!pending} onPress={() => {
        if (!pending) return;
        const doc = { id: documents.length + 1, kind, result: pending };
        setStock(pending.stock);
        setDocuments(current => [...current, doc]);
        setInput(catalog.map(({ id }) => ({ id, quantity: '', unitPrice: '' })));
        setActive(doc);
        setView('documents');
      }} />
    </>}
    {view === 'documents' && <>
      {documents.length === 0 && <Text>{t('empty')}</Text>}
      {documents.map(doc => <LocalButton key={doc.id} title={`DEMO-${doc.id} · ${t(doc.kind)}`} onPress={() => setActive(doc)} />)}
      {active?.result.entries.map(entry => <Text key={entry.id}>
        {entry.id} · {Math.abs(entry.delta)} × {rm(entry.unitCents)} · {rm(entry.lineCents)}
      </Text>)}
      {active && <Text accessibilityLiveRegion="polite">{t('total')} · {rm(active.result.totalCents)}</Text>}
    </>}
    {view === 'report' && <>
      {stock.map(row => <Text key={row.id}>{row.id} · {t('stock')} {row.units} · {rm(Math.round(row.units * row.averageCost))}</Text>)}
      <Text>{t('valuation')} · {rm(Math.round(stock.reduce((sum, row) => sum + row.units * row.averageCost, 0)))}</Text>
    </>}
  </LocalPanel>;
}
