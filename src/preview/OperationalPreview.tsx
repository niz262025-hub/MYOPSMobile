import { useLocalCopy } from './LocalPanels';
import { useLanguage } from '../language';
import { workspaceCopy } from './workspace-copy';
import { useState } from 'react';
import { Button, StyleSheet, Text, TextInput, View } from 'react-native';
import { sampleStockAdjustment } from './operational-actions';
import type { PreviewModule, PreviewRecord } from './module-contracts';
import { sampleFinanceReports, sampleHrCounts } from './sample-reports';

const rm = (cents: number) => 'RM ' + (cents / 100).toFixed(2);

export function ReferencePreview({ module, records }: { module: PreviewModule; records: PreviewRecord[] }) {
  const { locale } = useLanguage();
  const t = useLocalCopy();
  const [visible, setVisible] = useState(false);
  if (module !== 'opsfinance' && module !== 'opshr') return null;
  const label = module === 'opsfinance' ? 'Sample accounts and reports' : 'Sample HR reports';
  const finance = sampleFinanceReports();
  const hr = sampleHrCounts(records);
  return <View style={styles.group}>
    <Button title={visible ? 'Hide ' + label.toLowerCase() : label} onPress={() => setVisible(!visible)} />
    {visible && (module === 'opsfinance' ? <>
      <Text>Financial accounts · sample opening balances</Text>
      <Text>Sample bank · RM 500.00</Text>
      <Text>Sample cash · RM 100.00</Text>
      <Text>{t('trialBalance')} · {t('debit')} {rm(finance.debit)} · {t('credit')} {rm(finance.credit)}</Text>
      <Text>{t('profitLoss')} · {t('income')} {rm(finance.income)} · {t('expenses')} {rm(finance.expenses)} · {t('net')} {rm(finance.net)}</Text>
      <Text>{t('balanceSheet')} · {t('assets')} {rm(finance.assets)} · {t('liabilities')} RM 0.00 · {t('equity')} {rm(finance.equity)}</Text>
      <Text>{workspaceCopy(locale, 'statement')}</Text>
      <Text>{rm(finance.ledger.filter(line => line.account === 'Cash')
        .reduce((balance, line) => balance + line.debit - line.credit, 0))}</Text>
      <Text>{t('generalLedger')}</Text>
      {finance.ledger.map((line, index) =>
        <Text key={index}>{line.account} · {t('debit')} {rm(line.debit)} · {t('credit')} {rm(line.credit)}</Text>)}
    </> : <>
      <Text>Employees · {hr.employees} · Active · {hr.active}</Text>
      <Text>{workspaceCopy(locale, 'netPayroll')} · {rm(350_000 + 25_000 - 12_000)}</Text>
      <Text>Pending leave · 1 (sample)</Text>
      <Text>Leave · Sample employee · Annual · 2026-12-10–2026-12-11 · Pending</Text>
      <Text>Attendance · Sample employee · 2026-12-01 · Hadir</Text>
    </>)}
  </View>;
}

export type StockMovement = NonNullable<ReturnType<typeof sampleStockAdjustment>>;

export function StockAdjustment({ stock, movements, onAdjust }: {
  stock: number; movements: StockMovement[]; onAdjust: (movement: StockMovement) => void;
}) {
  const [quantity, setQuantity] = useState(String(stock));
  const [note, setNote] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string }>();
  return <View style={styles.group}>
    <Text>Sample stock · {stock}</Text>
    <TextInput accessibilityLabel="New sample stock" placeholder="New stock" keyboardType="number-pad" value={quantity} onChangeText={setQuantity} style={styles.input} />
    <TextInput accessibilityLabel="Adjustment note" placeholder="Adjustment note" value={note} onChangeText={setNote} style={styles.input} />
    <Button title="Adjust sample stock" onPress={() => {
      const adjustment = sampleStockAdjustment(stock, quantity, note);
      if (!adjustment) {
        setFeedback({ ok: false, message: 'Enter a nonnegative whole number.' });
        return;
      }
      onAdjust(adjustment);
      setFeedback({ ok: true, message: `Sample adjustment · ${adjustment.quantity} · ${adjustment.note || 'No note'}` });
    }} />
    <Text>Sample stock movements</Text>
    {movements.length === 0 && <Text>No adjustments.</Text>}
    {movements.map((movement, index) =>
      <Text key={index}>{movement.type} · Change {movement.quantity} · Stock {movement.stockAfter} · {movement.note || 'No note'}</Text>)}
    {feedback && <Text accessibilityRole={feedback.ok ? undefined : 'alert'} accessibilityLiveRegion="polite">{feedback.message}</Text>}
  </View>;
}

const styles = StyleSheet.create({
  group: { gap: 8 },
  input: { borderColor: '#9FA9C0', borderWidth: 1, borderRadius: 8, padding: 10 },
});
