import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type KeyboardTypeOptions } from 'react-native';
import { validateDraft, type DraftForm, type DraftValidation, type DraftValues, type FieldKind } from './drafts';

const keyboards: Partial<Record<FieldKind, KeyboardTypeOptions>> = {
  email: 'email-address',
  money: 'decimal-pad',
  positiveMoney: 'decimal-pad',
  nonnegativeInteger: 'number-pad',
};

export function DraftScreen({ form }: { form: DraftForm }) {
  const [draft, setDraft] = useState<DraftValues>({});
  const [result, setResult] = useState<DraftValidation | null>(null);

  return <View style={styles.form}>
    <Text style={styles.title}>{form.title}</Text>
    <Text style={styles.label}>Development preview. Use sample data only. Drafts are cleared when you leave.</Text>
    {form.fields.map(field => {
      const error = result?.ok === false ? result.errors[field.key] : undefined;
      return <View key={field.key} style={styles.field}>
        <Text style={styles.label}>{field.label}{field.optional ? ' (optional)' : ''}</Text>
        <TextInput
          accessibilityLabel={field.label}
          value={draft[field.key] ?? ''}
          onChangeText={value => {
            setDraft(current => ({ ...current, [field.key]: value }));
            setResult(null);
          }}
          keyboardType={field.kind ? keyboards[field.kind] : undefined}
          autoCapitalize={field.kind === 'email' ? 'none' : undefined}
          multiline={field.multiline}
          style={[styles.input, field.multiline && styles.multiline]}
        />
        {error && <Text accessibilityRole="alert" style={styles.error}>{error}</Text>}
      </View>;
    })}
    <Pressable accessibilityRole="button" style={styles.button} onPress={() => setResult(validateDraft(form, draft))}>
      <Text style={styles.buttonText}>Validate draft</Text>
    </Pressable>
    {result?.ok && <View accessible accessibilityLiveRegion="polite">
      <Text style={styles.label}>Draft validated locally.</Text>
      {form.fields.filter(field => result.values[field.key]).map(field =>
        <Text key={field.key} style={styles.label}>{field.label} · {result.values[field.key]}</Text>
      )}
    </View>}
  </View>;
}

const styles = StyleSheet.create({
  form: { gap: 12, marginTop: 20 },
  title: { color: '#303F94', fontSize: 21, fontWeight: '700' },
  label: { color: '#3E4961', fontSize: 15 },
  field: { gap: 6 },
  input: { color: '#26314B', backgroundColor: '#fff', borderColor: '#9FA9C0', borderWidth: 1, borderRadius: 8, minHeight: 44, padding: 10 },
  multiline: { minHeight: 76, textAlignVertical: 'top' },
  error: { color: '#AA2832' },
  button: { alignSelf: 'flex-start', backgroundColor: '#303F94', padding: 12, borderRadius: 8 },
  buttonText: { color: '#fff', fontWeight: '700' },
});
