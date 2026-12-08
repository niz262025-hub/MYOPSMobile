import { useLanguage } from '../language';
import { previewCaption, previewValue } from './legacy-copy';
import { ProductMedia, type ProductMediaChoice } from './ProductMedia';
import { useState } from 'react';
import { Text } from 'react-native';
import { LocalButton, LocalInput, LocalPanel, Segment, useLocalCopy } from './LocalPanels';
import { canFinishSamplePacking } from './workspace-tools';
import { editTripProduct, type TripProduct } from './final-operations';
import { changeSampleInventory, isSampleStockAvailable, samplePayroll } from './local-operations';
import type { LocalKey } from './local-copy';
import type { PreviewRecord } from './module-contracts';

const sampleProducts: TripProduct[] = [1, 2].map(number => ({
  id: 'SKU-DEMO-0' + number, tripId: 'TRIP-DEMO-0' + number, name: 'SKU-DEMO-0' + number,
  category: 'Clothing', description: '', costPrice: '10', sellingPrice: '20', status: 'ready',
  variants: [{ id: 'small', size: 'S', stock: 2 }, { id: 'medium', size: 'M', stock: 5 }],
}));
type SampleOrder = { id: string; tripId: string; phase: 'queued' | 'packing' | 'packed' | 'shipped'; items: boolean[] };
const sampleOrders: SampleOrder[] = [1, 2, 3].map(number => ({
  id: 'ORDER-DEMO-0' + number, tripId: 'TRIP-DEMO-0' + (number === 3 ? 2 : 1), phase: 'queued', items: [false, false],
}));

export function PsOperations() {
  const { locale } = useLanguage();
  const t = useLocalCopy();
  const [tab, setTab] = useState<'products' | 'orders' | 'shipping'>('products');
  const [tripId, setTripId] = useState(sampleProducts[0].tripId);
  const [variantId, setVariantId] = useState('small');
  const [products, setProducts] = useState(sampleProducts);
  const [media, setMedia] = useState<Record<string, ProductMediaChoice>>({});
  const [orders, setOrders] = useState(sampleOrders);
  const [orderId, setOrderId] = useState('');
  const [requested, setRequested] = useState('1');
  const [result, setResult] = useState<LocalKey>();
  const [edit, setEdit] = useState<Parameters<typeof editTripProduct>[2]>();
  const product = products.find(row => row.tripId === tripId)!;
  const variant = product.variants.find(row => row.id === variantId)!;
  const queue = orders.filter(row => row.tripId === tripId);
  const order = queue.find(row => row.id === orderId) ?? queue[0];

  function updateOrder(next: SampleOrder) {
    setOrders(current => current.map(row => row.id === next.id ? next : row));
  }

  return <LocalPanel title="OpsPS">
    <Segment items={sampleProducts.map(row => ({ key: row.tripId, label: row.tripId }))} value={tripId}
      onChange={value => { setTripId(value); setOrderId(''); setEdit(undefined); setResult(undefined); }} />
    <Segment items={(['products', 'orders', 'shipping'] as const).map(key => ({ key, label: t(key) }))}
      value={tab} onChange={setTab} />
    {tab === 'products' && <>
      <Text>{product.name} · {previewCaption(locale, product.category)} · RM {product.sellingPrice}</Text>
      <Segment items={product.variants.map(row => ({ key: row.id, label: row.size }))} value={variantId}
        onChange={value => { setVariantId(value); setEdit(undefined); setResult(undefined); }} />
      <Text>{t('stock')} · {variant.stock}</Text>
      <LocalInput title={t('quantity')} value={requested} onChange={value => { setRequested(value); setResult(undefined); }} numeric />
      <LocalButton title={t('checkStock')} onPress={() => setResult(
        !/^\d+$/.test(requested.trim()) || Number(requested) < 1 ? 'invalid'
          : isSampleStockAvailable(variant.stock, Number(requested)) ? 'available' : 'unavailable',
      )} />
      <LocalButton title={t('edit')} onPress={() => {
        setEdit({ name: product.name, description: product.description, costPrice: product.costPrice,
          sellingPrice: product.sellingPrice, size: variant.size, stock: String(variant.stock),
          category: product.category, status: product.status });
        setResult(undefined);
      }} />
      {edit && <>
        <Segment items={([{ key: 'Clothing', label: t('clothing') }, { key: 'Shoes', label: t('shoes') },
          { key: 'Other', label: t('other') }] as const)} value={edit.category ?? product.category}
          onChange={category => setEdit({ ...edit, category })} />
        <Segment items={([{ key: 'ready', label: t('readyStock') }, { key: 'preorder', label: t('preorder') }] as const)}
          value={edit.status ?? product.status} onChange={status => setEdit({ ...edit, status })} />
        {(['name', 'description', 'costPrice', 'sellingPrice', 'size', 'stock'] as const).map(key =>
          <LocalInput key={key} title={t(key === 'costPrice' ? 'cost' : key === 'sellingPrice' ? 'unitPrice' : key)}
            value={edit[key]} onChange={value => setEdit({ ...edit, [key]: value })} />)}
        <LocalButton title={t('save')} onPress={() => {
          const updated = editTripProduct(product, variantId, edit);
          if (!updated) { setResult('invalid'); return; }
          setProducts(current => current.map(row => row.id === updated.id ? updated : row));
          setEdit(undefined); setResult('savedSample');
        }} />
      </>}
      <ProductMedia value={media[product.id] ?? {}} onChange={value => setMedia(current => ({ ...current, [product.id]: value }))} />
      {result && <Text accessibilityLiveRegion="polite">{t(result)}</Text>}
    </>}
    {tab !== 'products' && <>
      <Segment items={queue.map(row => ({ key: row.id, label: row.id }))} value={order.id} onChange={setOrderId} />
      {tab === 'orders' && <>
        {order.phase === 'queued' && <LocalButton title={t('pack')} onPress={() => updateOrder({ ...order, phase: 'packing' })} />}
        {order.phase === 'packing' && <>
          {order.items.map((done, index) => <LocalButton key={index} title={`${t('quantity')} ${index + 1} · ${done ? '✓' : '○'}`}
            onPress={() => updateOrder({ ...order, items: order.items.map((value, i) => i === index ? !value : value) })} />)}
          <LocalButton title={t('complete')} disabled={!canFinishSamplePacking(order.items)}
            onPress={() => { if (canFinishSamplePacking(order.items)) updateOrder({ ...order, phase: 'packed' }); }} />
        </>}
        {order.phase === 'packed' && <Text>{t('ready')}</Text>}
      </>}
      {tab === 'shipping' && <LocalButton title={t('dispatch')} disabled={order.phase !== 'packed'}
        onPress={() => { if (order.phase === 'packed') updateOrder({ ...order, phase: 'shipped' }); }} />}
      {order.phase === 'shipped' && <Text accessibilityLiveRegion="polite">{t('tracking')} · TRACK-{order.id}</Text>}
    </>}
  </LocalPanel>;
}

export function HrOperations({ records }: { records: PreviewRecord[] }) {
  const { locale } = useLanguage();
  const t = useLocalCopy();
  const [tab, setTab] = useState<'staff' | 'letters' | 'payroll' | 'documents'>('staff');
  const [letterKind, setLetterKind] = useState<'offer' | 'disciplinary' | 'showCause' | 'confirmation'>('confirmation');
  const [documentKind, setDocumentKind] = useState<'contract' | 'policy' | 'letter'>('contract');
  const [employeeId, setEmployeeId] = useState('');
  const employee = records.find(row => row.id === employeeId) ?? records[0];
  const payroll = samplePayroll(350_000, 25_000, 12_000);
  const rm = (cents: number) => 'RM ' + (cents / 100).toFixed(2);
  return <LocalPanel title="OpsHR">
    <Segment items={(['staff', 'letters', 'payroll', 'documents'] as const).map(key => ({ key, label: t(key) }))}
      value={tab} onChange={setTab} />
    {!employee ? <Text>{t('empty')}</Text> : <>
      <Segment items={records.map(row => ({ key: row.id, label: previewValue(locale, 'name', row.values.name, row.id === 'sample-employee' ? 'Sample Employee' : undefined) }))}
        value={employee.id} onChange={setEmployeeId} />
      {tab === 'staff' && <Text>{employee.values.code} · {previewValue(locale, 'position', employee.values.position, employee.id === 'sample-employee' ? 'Assistant' : undefined)} · {previewValue(locale, 'department', employee.values.department)} · {previewValue(locale, 'status', employee.values.status)}</Text>}
      {tab === 'letters' && <>
        <Segment items={(['offer', 'disciplinary', 'showCause', 'confirmation'] as const).map(key => ({ key, label: t(key) }))}
          value={letterKind} onChange={setLetterKind} />
        <Text accessibilityRole="header">{t(letterKind)}</Text><Text>{t('draft')}</Text>
        <Text>{previewValue(locale, 'name', employee.values.name, employee.id === 'sample-employee' ? 'Sample Employee' : undefined)} · {previewValue(locale, 'position', employee.values.position, employee.id === 'sample-employee' ? 'Assistant' : undefined)}</Text>
        <Text>{t(({ offer: 'offerBody', disciplinary: 'disciplinaryBody', showCause: 'showCauseBody', confirmation: 'employmentLetter' } as const)[letterKind])}</Text>
      </>}
      {tab === 'payroll' && payroll && <>
        <Text>{t('gross')} · {rm(payroll.gross)}</Text><Text>{t('deductions')} · {rm(12_000)}</Text>
        <Text>{t('net')} · {rm(payroll.net)}</Text>
      </>}
      {tab === 'documents' && <>
        <Segment items={(['contract', 'policy', 'letter'] as const).map(key => ({ key, label: t(key) }))}
          value={documentKind} onChange={setDocumentKind} />
        <Text>{t(documentKind)} · {previewValue(locale, 'name', employee.values.name, employee.id === 'sample-employee' ? 'Sample Employee' : undefined)} · demo-{documentKind}.pdf · 2026-12-08</Text>
      </>}
    </>}
  </LocalPanel>;
}

export function FlowOperations() {
  const t = useLocalCopy();
  const [tab, setTab] = useState<'products' | 'movements' | 'report'>('products');
  const [category, setCategory] = useState('CAT-1');
  const [supplier, setSupplier] = useState('SUP-1');
  const [quantity, setQuantity] = useState('');
  const [movements, setMovements] = useState<NonNullable<ReturnType<typeof changeSampleInventory>>[]>([]);
  const [filter, setFilter] = useState<'all' | 'purchase' | 'sale'>('all');
  const [error, setError] = useState(false);
  const stock = movements.at(-1)?.total ?? 5;
  const visible = movements.filter(row => filter === 'all' || row.kind === filter);

  function record(kind: 'purchase' | 'sale') {
    const move = changeSampleInventory(stock, quantity, kind);
    setError(!move);
    if (move) {
      setMovements(current => [...current, move]);
      setQuantity('');
    }
  }

  return <LocalPanel title="OpsFlow">
    <Segment items={(['products', 'movements', 'report'] as const).map(key => ({ key, label: t(key) }))}
      value={tab} onChange={setTab} />
    {tab === 'products' && <>
      <Text>SKU-DEMO-01 · {t('stock')} {stock}</Text>
      <Text>{t('category')}</Text>
      <Segment items={['CAT-1', 'CAT-2'].map(key => ({ key, label: key }))} value={category} onChange={setCategory} />
      <Text>{t('supplier')}</Text>
      <Segment items={['SUP-1', 'SUP-2'].map(key => ({ key, label: key }))} value={supplier} onChange={setSupplier} />
      <LocalInput title={t('quantity')} value={quantity} onChange={value => { setQuantity(value); setError(false); }} numeric />
      <LocalButton title={t('purchase')} onPress={() => record('purchase')} />
      <LocalButton title={t('sale')} onPress={() => record('sale')} />
      {error && <Text accessibilityRole="alert">{t('invalid')}</Text>}
    </>}
    {tab === 'movements' && <>
      <Segment items={(['all', 'purchase', 'sale'] as const).map(key => ({ key, label: t(key) }))}
        value={filter} onChange={setFilter} />
      {visible.length === 0 && <Text>{t('empty')}</Text>}
      {visible.map((row, index) => <Text key={index}>{t(row.kind)} · {row.delta} · {t('stock')} {row.total}</Text>)}
    </>}
    {tab === 'report' && <Text>{category} · {supplier} · {t('stock')} {stock} · {t('movements')} {movements.length}</Text>}
  </LocalPanel>;
}
