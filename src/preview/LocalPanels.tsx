import type { ReactNode } from 'react';
import { Button, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLanguage } from '../language';
import { localCopy, type LocalKey } from './local-copy';

export function useLocalCopy() {
  const { locale } = useLanguage();
  return (key: LocalKey) => localCopy(locale, key);
}

export function Segment<T extends string>({ items, value, onChange }: {
  items: readonly { key: T; label: string }[]; value: T; onChange: (key: T) => void;
}) {
  return <View style={styles.row}>{items.map(item =>
    <Pressable key={item.key} accessibilityRole="button" accessibilityState={{ selected: item.key === value }}
      onPress={() => onChange(item.key)} style={[styles.tab, item.key === value && styles.selected]}>
      <Text>{item.label}</Text>
    </Pressable>)}</View>;
}

export function LocalInput({ title, value, onChange, numeric }: {
  title: string; value: string; onChange: (value: string) => void; numeric?: boolean;
}) {
  return <View style={styles.group}><Text>{title}</Text><TextInput accessibilityLabel={title}
    value={value} onChangeText={onChange} keyboardType={numeric ? 'number-pad' : 'default'} style={styles.input} /></View>;
}

export function LocalPanel({ title, children }: { title: string; children: ReactNode }) {
  return <View style={styles.panel}><Text accessibilityRole="header" style={styles.heading}>{title}</Text>{children}</View>;
}

export function LocalButton({ title, onPress, disabled }: { title: string; onPress: () => void; disabled?: boolean }) {
  return <Button title={title} onPress={onPress} disabled={disabled} />;
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  group: { gap: 4 },
  tab: { padding: 10, minHeight: 44, justifyContent: 'center', backgroundColor: '#fff', borderRadius: 8 },
  selected: { backgroundColor: '#DCE4FF' },
  input: { padding: 10, minHeight: 44, borderRadius: 8, borderWidth: 1, borderColor: '#9FA9C0' },
  heading: { fontSize: 17, fontWeight: '700', color: '#303F94' },
  panel: { padding: 12, gap: 10, backgroundColor: '#EDF1FA', borderRadius: 10 },
});
