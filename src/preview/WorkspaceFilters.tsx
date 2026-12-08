import { Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { useLanguage } from '../language';
import { workspaceCopy } from './workspace-copy';
import { employeeDepartments, employeeStatuses } from './workspace-tools';

export type Filters = { query: string; department: string; status: string };
export const emptyFilters: Filters = { query: '', department: '', status: '' };

const translations: Record<string, readonly string[]> = {
  Operasi: ['Operations', 'Operasi', '运营', 'செயல்பாடுகள்'],
  Kewangan: ['Finance', 'Kewangan', '财务', 'நிதி'],
  Pentadbiran: ['Administration', 'Pentadbiran', '行政', 'நிர்வாகம்'],
  Jualan: ['Sales', 'Jualan', '销售', 'விற்பனை'],
  Aktif: ['Active', 'Aktif', '在职', 'செயலில்'],
  Percubaan: ['Probation', 'Percubaan', '试用期', 'தகுதிகாண் காலம்'],
  'Tidak aktif': ['Inactive', 'Tidak aktif', '非在职', 'செயலற்றது'],
};

export function WorkspaceFilters({ employee, value, onChange }: {
  employee: boolean; value: Filters; onChange: (filters: Filters) => void;
}) {
  const { locale } = useLanguage();
  const index = { en: 0, ms: 1, zh: 2, ta: 3 }[locale];
  const groups = [
    { key: 'department', options: employeeDepartments },
    { key: 'status', options: employeeStatuses },
  ] as const;
  return <View style={styles.group}>
    <TextInput
      accessibilityLabel={workspaceCopy(locale, 'search')}
      placeholder={workspaceCopy(locale, 'search')}
      value={value.query}
      onChangeText={query => onChange({ ...value, query })}
      style={styles.input}
    />
    {employee && groups.map(({ key, options }) => <View key={key} style={styles.group}>
      <Text>{workspaceCopy(locale, key)}</Text>
      <View style={styles.options}>
        {['', ...options].map(option => <Pressable key={option} accessibilityRole="button"
          accessibilityState={{ selected: value[key] === option }}
          onPress={() => onChange({ ...value, [key]: option })}
          style={[styles.option, value[key] === option && styles.selected]}>
          <Text>{option ? translations[option][index] : workspaceCopy(locale, 'all')}</Text>
        </Pressable>)}
      </View>
    </View>)}
  </View>;
}

const styles = StyleSheet.create({
  group: { gap: 6 },
  input: { minHeight: 44, borderWidth: 1, borderColor: '#9FA9C0', borderRadius: 8, padding: 10 },
  options: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  option: { minHeight: 44, justifyContent: 'center', paddingHorizontal: 10, borderRadius: 8, backgroundColor: '#fff' },
  selected: { backgroundColor: '#DCE4FF' },
});
