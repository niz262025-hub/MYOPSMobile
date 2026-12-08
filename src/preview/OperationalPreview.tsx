import { previewCaption, previewValidation, previewValue } from './legacy-copy';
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
  const label = t(module === 'opsfinance' ? 'financeReports' : 'hrReports');
  const finance = sampleFinanceReports();
  const hr = sampleHrCounts(records);
  return <View style={styles.group}>
    <Button title={visible ? t('hideReports') : label} onPress={() => setVisible(!visible)} />
    {visible && (module === 'opsfinance' ? <>
      <Text>{t('accounts')} · {t('openingBalances')}</Text>
      <Text>{t('bank')} · RM 500.00</Text>
      <Text>{t('cash')} · RM 100.00</Text>
      <Text>{t('trialBalance')} · {t('debit')} {rm(finance.debit)} · {t('credit')} {rm(finance.credit)}</Text>
      <Text>{t('profitLoss')} · {t('income')} {rm(finance.income)} · {t('expenses')} {rm(finance.expenses)} · {t('net')} {rm(finance.net)}</Text>
      <Text>{t('balanceSheet')} · {t('assets')} {rm(finance.assets)} · {t('liabilities')} RM 0.00 · {t('equity')} {rm(finance.equity)}</Text>
      <Text>{workspaceCopy(locale, 'statement')}</Text>
      <Text>{rm(finance.ledger.filter(line => line.account === 'Cash')
        .reduce((balance, line) => balance + line.debit - line.credit, 0))}</Text>
      <Text>{t('generalLedger')}</Text>
      {finance.ledger.map((line, index) =>
        <Text key={index}>{previewCaption(locale, line.account)} · {t('debit')} {rm(line.debit)} · {t('credit')} {rm(line.credit)}</Text>)}
    </> : <>
      <Text>{t('employees')} · {hr.employees} · {previewValue(locale, 'status', 'active')} · {hr.active}</Text>
      <Text>{workspaceCopy(locale, 'netPayroll')} · {rm(350_000 + 25_000 - 12_000)}</Text>
      <Text>{t('pendingLeave')} · 1</Text>
      <Text>{t('leave')} · {t('employeeSample')} · {t('annual')} · 2026-12-10–2026-12-11 · {previewValue(locale, 'status', 'pending')}</Text>
      <Text>{t('attendance')} · {t('employeeSample')} · 2026-12-01 · {t('present')}</Text>
    </>)}
  </View>;
}

export type StockMovement = NonNullable<ReturnType<typeof sampleStockAdjustment>>;

export function StockAdjustment({ stock, movements, onAdjust }: {
  stock: number; movements: StockMovement[]; onAdjust: (movement: StockMovement) => void;
}) {
  const { locale } = useLanguage();
  const t = useLocalCopy();
  const [quantity, setQuantity] = useState(String(stock));
  const [note, setNote] = useState('');
  const [feedback, setFeedback] = useState<{ ok: true; quantity: number; note: string } | { ok: false }>();
  return <View style={styles.group}>
    <Text>{t('stock')} · {stock}</Text>
    <TextInput accessibilityLabel={t('newStock')} placeholder={t('newStock')} keyboardType="number-pad" value={quantity} onChangeText={setQuantity} style={styles.input} />
    <TextInput accessibilityLabel={t('adjustNote')} placeholder={t('adjustNote')} value={note} onChangeText={setNote} style={styles.input} />
    <Button title={t('adjustStock')} onPress={() => {
      const adjustment = sampleStockAdjustment(stock, quantity, note);
      if (!adjustment) {
        setFeedback({ ok: false });
        return;
      }
      onAdjust(adjustment);
      setFeedback({ ok: true, quantity: adjustment.quantity, note: adjustment.note });
    }} />
    <Text>{t('movements')}</Text>
    {movements.length === 0 && <Text>{t('noAdjustments')}</Text>}
    {movements.map((movement, index) =>
      <Text key={index}>{t('adjustment')} · {t('change')} {movement.quantity} · {t('stock')} {movement.stockAfter} · {movement.note || t('noNote')}</Text>)}
    {feedback && <Text accessibilityRole={feedback.ok ? undefined : 'alert'} accessibilityLiveRegion="polite">{feedback.ok ? [t('adjustment'), feedback.quantity, feedback.note || t('noNote')].join(' · ')
        : previewValidation(locale, 'Enter a nonnegative whole number.', t('invalid'))}</Text>}
  </View>;
}

const styles = StyleSheet.create({
  group: { gap: 8 },
  input: { borderColor: '#9FA9C0', borderWidth: 1, borderRadius: 8, padding: 10 },
});
