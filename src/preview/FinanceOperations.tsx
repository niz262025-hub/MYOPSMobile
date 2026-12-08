import { financeReportKinds, sampleReportCsv, type FinanceReportKind } from './final-operations';
import { useState } from 'react';
import { Text } from 'react-native';
import { LocalButton, LocalInput, LocalPanel, Segment, useLocalCopy } from './LocalPanels';
import { selectStatement } from './local-operations';
import { saveSampleFile } from './sample-files';
import type { LocalKey } from './local-copy';

const amounts = (cents: number) => 'RM ' + (cents / 100).toFixed(2);

export function FinanceOperations() {
  const t = useLocalCopy();
  const [tab, setTab] = useState<'statement' | 'accounts' | 'reconciliation'>('statement');
  const [account, setAccount] = useState('bank');
  const [report, setReport] = useState<FinanceReportKind>('trialBalance');
  const [from, setFrom] = useState('2026-12-01');
  const [to, setTo] = useState('2026-12-08');
  const [accounts, setAccounts] = useState([{ id: 'bank', label: '' }, { id: 'cash', label: '' }]);
  const [editId, setEditId] = useState<string | null>(null);
  const [name, setName] = useState('');
  const [reconciliation, setReconciliation] = useState<'unmatched' | 'matched' | 'completed'>('unmatched');
  const [notice, setNotice] = useState<LocalKey>();
  const rows = selectStatement(account, from, to);

  return <LocalPanel title="OpsFinance">
    <Segment items={(['statement', 'accounts', 'reconciliation'] as const).map(key => ({ key, label: t(key) }))}
      value={tab} onChange={value => { setTab(value); setNotice(undefined); }} />
    {tab === 'statement' && <>
      <Segment items={accounts.map(row => ({ key: row.id, label: row.label || t(row.id === 'bank' ? 'bank' : 'cash') }))}
        value={account} onChange={setAccount} />
      <LocalInput title={t('from')} value={from} onChange={setFrom} />
      <LocalInput title={t('to')} value={to} onChange={setTo} />
      {!rows ? <Text accessibilityRole="alert">{t('invalid')}</Text> : rows.length === 0 && <Text>{t('empty')}</Text>}
      {rows?.map(row => <Text key={row.id}>{row.date} · {amounts(row.cents)}</Text>)}
      <LocalButton title={t('export')} disabled={!rows?.length} onPress={() => {
        try {
          saveSampleFile('myops-sample-statement.csv', 'date,amount_myr\n' +
            (rows ?? []).map(row => row.date + ',' + (row.cents / 100).toFixed(2)).join('\n') + '\n');
          setNotice('saved');
        } catch {
          setNotice('failed');
        }
      }} />
      <Segment items={financeReportKinds.map(key => ({ key, label: t(key) }))} value={report} onChange={setReport} />
      <LocalButton title={t('export') + ' · ' + t(report)} onPress={() => {
        try { saveSampleFile('myops-sample-report.csv', sampleReportCsv(report)); setNotice('saved'); }
        catch { setNotice('failed'); }
      }} />
    </>}
    {tab === 'accounts' && <>
      {accounts.map(row => <LocalButton key={row.id} title={t('edit') + ' · ' + (row.label || t(row.id === 'bank' ? 'bank' : 'cash'))}
        onPress={() => { setEditId(row.id); setName(row.label || t(row.id === 'bank' ? 'bank' : 'cash')); }} />)}
      <LocalButton title={t('add')} onPress={() => { setEditId(null); setName(''); }} />
      <LocalInput title={t('name')} value={name} onChange={setName} />
      <LocalButton title={t('save')} disabled={!name.trim()} onPress={() => {
        const label = name.trim();
        setAccounts(current => editId ? current.map(row => row.id === editId ? { ...row, label } : row)
          : [...current, { id: 'sample-' + current.length, label }]);
        setName(''); setEditId(null); setNotice('savedSample');
      }} />
    </>}
    {tab === 'reconciliation' && <>
      <Text>bank-2 ↔ txn-2 · RM 25.00</Text>
      <LocalButton title={t('match')} disabled={reconciliation !== 'unmatched'} onPress={() => setReconciliation('matched')} />
      <LocalButton title={t('complete')} disabled={reconciliation !== 'matched'} onPress={() => setReconciliation('completed')} />
      {reconciliation !== 'unmatched' && <Text accessibilityLiveRegion="polite">{t(reconciliation)}</Text>}
    </>}
    {notice && <Text accessibilityRole={notice === 'failed' ? 'alert' : undefined} accessibilityLiveRegion="polite">{t(notice)}</Text>}
  </LocalPanel>;
}
