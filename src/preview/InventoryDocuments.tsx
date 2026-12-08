import { useState } from 'react';
import { Text } from 'react-native';
import { LocalButton, LocalInput, LocalPanel, Segment, useLocalCopy } from './LocalPanels';
import { receiveSampleOrder, recordSamplePayment, refundSampleSale, sampleTotals, type ReceiptLine } from './inventory-accounting';
import { prepareInventoryDocument, type SampleStock } from './final-operations';

const catalog: SampleStock[] = [{ id: 'SKU-DEMO-01', units: 5, averageCost: 400 }, { id: 'SKU-DEMO-02', units: 8, averageCost: 250 }];
type Document = {
  id: number; kind: 'purchase' | 'sale'; result: NonNullable<ReturnType<typeof prepareInventoryDocument>>;
  totals: NonNullable<ReturnType<typeof sampleTotals>>;
  order?: ReceiptLine[]; refunded?: boolean; outstanding?: number; payments?: number[];
};
const rm = (cents: number) => 'RM ' + (cents / 100).toFixed(2);

export function InventoryDocuments() {
  const t = useLocalCopy();
  const [stock, setStock] = useState(catalog);
  const [kind, setKind] = useState<'purchase' | 'sale'>('purchase');
  const [input, setInput] = useState(() => catalog.map(({ id }) => ({ id, quantity: '', unitPrice: '' })));
  const [documents, setDocuments] = useState<Document[]>([]);
  const [view, setView] = useState<'draft' | 'documents' | 'report'>('draft');
  const [active, setActive] = useState<Document | null>(null);
  const [discount, setDiscount] = useState('0');
  const [taxRate, setTaxRate] = useState('0');
  const [receiving, setReceiving] = useState<Record<string, string>>({});
  const [reason, setReason] = useState('');
  const [payment, setPayment] = useState('');
  const [error, setError] = useState(false);
  const pending = prepareInventoryDocument(stock, input, kind);
  const totals = pending && sampleTotals(pending.totalCents, discount, taxRate);

  function selectDocument(doc: Document) {
    setActive(doc);
    setReceiving({});
    setReason('');
    setPayment('');
    setError(false);
  }

  function updateDocument(doc: Document) {
    setDocuments(current => current.map(row => row.id === doc.id ? doc : row));
    selectDocument(doc);
  }

  function save(asOrder: boolean) {
    if (!pending || !totals) return;
    const order = asOrder ? pending.entries.map(entry => ({
      id: entry.id, ordered: entry.delta, received: 0, unitCents: entry.unitCents,
    })) : undefined;
    const doc = { id: documents.length + 1, kind, result: pending, totals, order };
    if (!order) setStock(pending.stock);
    setDocuments(current => [...current, doc]);
    setInput(catalog.map(({ id }) => ({ id, quantity: '', unitPrice: '' })));
    selectDocument(doc);
    setView('documents');
  }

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
      <LocalInput title={t('discount')} value={discount} onChange={setDiscount} />
      <LocalInput title={t('tax')} value={taxRate} onChange={setTaxRate} />
      {totals ? <Text>{t('taxAmount')} · {rm(totals.tax)} · {t('total')} · {rm(totals.total)}</Text>
        : input.some(row => row.quantity || row.unitPrice) && <Text accessibilityRole="alert">{t('invalid')}</Text>}
      <LocalButton title={t('save')} disabled={!totals} onPress={() => save(false)} />
      {kind === 'purchase' && <LocalButton title={t('purchaseOrder')} disabled={!totals} onPress={() => save(true)} />}
    </>}
    {view === 'documents' && <>
      {documents.length === 0 && <Text>{t('empty')}</Text>}
      {documents.map(doc => <LocalButton key={doc.id} title={`DEMO-${doc.id} · ${t(doc.kind)}`} onPress={() => selectDocument(doc)} />)}
      {active?.result.entries.map(entry => <Text key={entry.id}>
        {entry.id} · {Math.abs(entry.delta)} × {rm(entry.unitCents)} · {rm(entry.lineCents)}
      </Text>)}
      {active && <>
        <Text accessibilityLiveRegion="polite">{t('total')} · {rm(active.totals.total)}</Text>
        {active.order?.map(line => <LocalPanel key={line.id} title={line.id + ' · ' + line.received + '/' + line.ordered}>
          {line.received < line.ordered && <LocalInput title={t('quantity')} numeric value={receiving[line.id] ?? ''}
            onChange={value => setReceiving(current => ({ ...current, [line.id]: value }))} />}
        </LocalPanel>)}
        {active.order?.some(line => line.received < line.ordered) && <LocalButton title={t('receive')} onPress={() => {
          const receipt = active.order && receiveSampleOrder(stock, active.order, receiving);
          if (!receipt) { setError(true); return; }
          setStock(receipt.stock);
          updateDocument({ ...active, order: receipt.lines });
        }} />}
        {active.kind === 'sale' && !active.refunded && <>
          <LocalInput title={t('reason')} value={reason} onChange={setReason} />
          <LocalButton title={t('refund')} onPress={() => {
            const next = refundSampleSale(stock, active.result.entries, Boolean(active.refunded), reason);
            if (!next) { setError(true); return; }
            setStock(next);
            updateDocument({ ...active, refunded: true });
          }} />
        </>}
        {active.refunded && <Text accessibilityLiveRegion="polite">{t('refund')} · {rm(active.totals.total)}</Text>}
        {active.kind === 'purchase' && (!active.order || active.order.every(line => line.received === line.ordered))
          && active.outstanding === undefined && <LocalButton title={t('invoice')}
            onPress={() => updateDocument({ ...active, outstanding: active.totals.total, payments: [] })} />}
        {active.outstanding !== undefined && <>
          <Text>{t('outstanding')} · {rm(active.outstanding)}</Text>
          {active.payments?.map((amount, index) => <Text key={index}>{t('payment')} · {rm(amount)}</Text>)}
          {active.outstanding > 0 && <>
            <LocalInput title={t('payment')} value={payment} onChange={setPayment} />
            <LocalButton title={t('save')} onPress={() => {
              const next = recordSamplePayment(active.outstanding ?? 0, payment);
              if (!next) { setError(true); return; }
              updateDocument({ ...active, outstanding: next.outstanding, payments: [...(active.payments ?? []), next.amount] });
            }} />
          </>}
        </>}
        {error && <Text accessibilityRole="alert">{t('invalid')}</Text>}
      </>}
    </>}
    {view === 'report' && <>
      {stock.map(row => <Text key={row.id}>{row.id} · {t('stock')} {row.units} · {rm(Math.round(row.units * row.averageCost))}</Text>)}
      <Text>{t('valuation')} · {rm(Math.round(stock.reduce((sum, row) => sum + row.units * row.averageCost, 0)))}</Text>
    </>}
  </LocalPanel>;
}
