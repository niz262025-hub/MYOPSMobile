import { useState } from 'react';
import { Button, StyleSheet, Text, TextInput, View } from 'react-native';
import { sampleStockAdjustment } from './operational-actions';
import type { PreviewModule } from './module-contracts';

export function ReferencePreview({ module }: { module: PreviewModule }) {
  const [visible, setVisible] = useState(false);
  if (module !== 'opsfinance' && module !== 'opshr') return null;
  const label = module === 'opsfinance' ? 'Sample financial accounts' : 'Sample leave and attendance';
  return <View style={styles.group}>
    <Button title={visible ? 'Hide ' + label.toLowerCase() : label} onPress={() => setVisible(!visible)} />
    {visible && (module === 'opsfinance' ? <>
      <Text>Financial accounts · sample opening balances</Text>
      <Text>Sample bank · RM 500.00</Text>
      <Text>Sample cash · RM 100.00</Text>
    </> : <>
      <Text>Leave · Sample employee · Annual · 2026-12-10–2026-12-11 · Pending</Text>
      <Text>Attendance · Sample employee · 2026-12-01 · Hadir</Text>
    </>)}
  </View>;
}

export function StockAdjustment({ stock, onAdjust }: { stock: number; onAdjust: (stock: number) => void }) {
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
      onAdjust(adjustment.stockAfter);
      setFeedback({ ok: true, message: `Sample adjustment · ${adjustment.quantity} · ${adjustment.note || 'No note'}` });
    }} />
    {feedback && <Text accessibilityRole={feedback.ok ? undefined : 'alert'} accessibilityLiveRegion="polite">{feedback.message}</Text>}
  </View>;
}

const styles = StyleSheet.create({
  group: { gap: 8 },
  input: { borderColor: '#9FA9C0', borderWidth: 1, borderRadius: 8, padding: 10 },
});
