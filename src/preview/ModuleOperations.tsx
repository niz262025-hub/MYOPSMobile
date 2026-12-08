import { useState } from 'react';
import { Text } from 'react-native';
import { LocalButton, LocalInput, LocalPanel, Segment, useLocalCopy } from './LocalPanels';
import { SamplePacking } from './SamplePacking';
import { changeSampleInventory, isSampleStockAvailable, samplePayroll } from './local-operations';
import type { LocalKey } from './local-copy';
import type { PreviewRecord } from './module-contracts';

export function PsOperations() {
  const t = useLocalCopy();
  const [tab, setTab] = useState<'products' | 'orders' | 'shipping'>('products');
  const [variant, setVariant] = useState<'S' | 'M'>('S');
  const [requested, setRequested] = useState('1');
  const [result, setResult] = useState<LocalKey>();
  const [state, setState] = useState<'queued' | 'packed' | 'shipped'>('queued');
  const stock = variant === 'S' ? 2 : 5;
  return <LocalPanel title="OpsPS">
    <Segment items={(['products', 'orders', 'shipping'] as const).map(key => ({ key, label: t(key) }))}
      value={tab} onChange={setTab} />
    {tab === 'products' && <>
      <Text>DEMO-TRIP-01 · SKU-DEMO-01</Text>
      <Segment items={[{ key: 'S', label: 'S' }, { key: 'M', label: 'M' }]} value={variant}
        onChange={value => { setVariant(value); setResult(undefined); }} />
      <Text>{t('stock')} · {stock}</Text>
      <LocalInput title={t('quantity')} value={requested} onChange={value => { setRequested(value); setResult(undefined); }} numeric />
      <LocalButton title={t('checkStock')} onPress={() => setResult(
        !/^\d+$/.test(requested.trim()) || Number(requested) < 1 ? 'invalid'
          : isSampleStockAvailable(stock, Number(requested)) ? 'available' : 'unavailable',
      )} />
      {result && <Text accessibilityLiveRegion="polite">{t(result)}</Text>}
    </>}
    {tab === 'orders' && <>
      <Text>ORDER-DEMO-01</Text>
      {state === 'queued' ? <SamplePacking onReady={() => setState('packed')} /> : <Text>{t(state === 'shipped' ? 'shipped' : 'ready')}</Text>}
    </>}
    {tab === 'shipping' && <>
      {state === 'queued' ? <Text>{t('empty')}</Text> : <Text>ORDER-DEMO-01</Text>}
      <LocalButton title={t('dispatch')} disabled={state !== 'packed'} onPress={() => setState('shipped')} />
      {state === 'shipped' && <Text accessibilityLiveRegion="polite">{t('tracking')} · DEMO-TRACK-01</Text>}
    </>}
  </LocalPanel>;
}

export function HrOperations({ records }: { records: PreviewRecord[] }) {
  const t = useLocalCopy();
  const [tab, setTab] = useState<'staff' | 'letters' | 'payroll' | 'documents'>('staff');
  const [employeeId, setEmployeeId] = useState('');
  const employee = records.find(row => row.id === employeeId) ?? records[0];
  const payroll = samplePayroll(350_000, 25_000, 12_000);
  const rm = (cents: number) => 'RM ' + (cents / 100).toFixed(2);
  return <LocalPanel title="OpsHR">
    <Segment items={(['staff', 'letters', 'payroll', 'documents'] as const).map(key => ({ key, label: t(key) }))}
      value={tab} onChange={setTab} />
    {!employee ? <Text>{t('empty')}</Text> : <>
      <Segment items={records.map(row => ({ key: row.id, label: row.values.name }))}
        value={employee.id} onChange={setEmployeeId} />
      {tab === 'staff' && <Text>{employee.values.code} · {employee.values.position} · {employee.values.department} · {employee.values.status}</Text>}
      {tab === 'letters' && <><Text>{t('draft')}</Text><Text>{employee.values.name}</Text><Text>{t('employmentLetter')}</Text></>}
      {tab === 'payroll' && payroll && <>
        <Text>{t('gross')} · {rm(payroll.gross)}</Text><Text>{t('deductions')} · {rm(12_000)}</Text>
        <Text>{t('net')} · {rm(payroll.net)}</Text>
      </>}
      {tab === 'documents' && <Text>{employee.values.name} · employment-sample.pdf · 2026-12-08</Text>}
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
