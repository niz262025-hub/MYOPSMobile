import { useLanguage } from '../language';
import { previewCaption, previewField, previewValidation, previewValue } from './legacy-copy';
import { useLocalCopy } from './LocalPanels';
import { useState } from 'react';
import { Pressable, StyleSheet, Text, TextInput, View, type KeyboardTypeOptions } from 'react-native';
import { prepareRentalProperty } from './rental-property';
import { draftForms, validateDraft, type DraftForm, type DraftValidation, type DraftValues, type FieldKind } from './drafts';

const keyboards: Partial<Record<FieldKind, KeyboardTypeOptions>> = {
  email: 'email-address',
  money: 'decimal-pad',
  positiveMoney: 'decimal-pad',
  nonnegativeInteger: 'number-pad',
};

export function DraftScreen({ form, initialValues = {}, validate, onSave, choices }: {
  form: DraftForm;
  initialValues?: DraftValues;
  validate?: (draft: DraftValues) => DraftValidation;
  onSave?: (values: DraftValues) => void;
  choices?: Record<string, readonly { value: string; label: string }[]>;
}) {
  const t = useLocalCopy();
  const { locale } = useLanguage();
  const [draft, setDraft] = useState<DraftValues>(initialValues);
  const [result, setResult] = useState<DraftValidation | null>(null);

  function review() {
    const validation = validate ? validate(draft) : validateDraft(form, draft);
    if (validation.ok && form === draftForms.opsrental) {
      const property = prepareRentalProperty(validation.values);
      if (!property.ok) {
        setResult(property);
        return;
      }
    }
    setResult(validation);
  }

  if (result?.ok) {
    return <View style={styles.form}>
      <Text style={styles.title}>{t('reviewDraft')} · {previewCaption(locale, form.title)}</Text>
      <Text style={styles.label}>{t('localValidated')}</Text>
      {form.fields.filter(field => result.values[field.key]).map(field =>
        <View key={field.key} style={styles.field}>
          <Text style={styles.label}>{previewField(locale, field.key, field.label)}</Text>
          <Text style={styles.value}>{previewValue(locale, field.key, result.values[field.key])}</Text>
        </View>
      )}
      <View style={styles.actions}>
        {onSave && <Pressable accessibilityRole="button" style={styles.button} onPress={() => onSave(result.values)}>
          <Text style={styles.buttonText}>{t('saveDraft')}</Text>
        </Pressable>}
        <Pressable accessibilityRole="button" style={styles.button} onPress={() => setResult(null)}>
          <Text style={styles.buttonText}>{t('edit')}</Text>
        </Pressable>
        <Pressable accessibilityRole="button" style={styles.button} onPress={() => {
          setDraft({});
          setResult(null);
        }}>
          <Text style={styles.buttonText}>{t('clearDraft')}</Text>
        </Pressable>
      </View>
    </View>;
  }

  return <View style={styles.form}>
    <Text style={styles.title}>{previewCaption(locale, form.title)}</Text>
    <Text style={styles.label}>{t('localDraft')}</Text>
    {form.fields.map(field => {
      const error = result?.ok === false ? result.errors[field.key] : undefined;
      const options = choices?.[field.key];
      const change = (value: string) => {
        setDraft(current => ({ ...current, [field.key]: value }));
        setResult(null);
      };
      return <View key={field.key} style={styles.field}>
        <Text style={styles.label}>{previewField(locale, field.key, field.label)}{field.optional ? ' (' + t('optional') + ')' : ''}</Text>
        {options ? <View style={styles.actions}>
          {(field.optional ? [{ label: t('none'), value: '' }, ...options] : options).map(option =>
            <Pressable key={option.value} accessibilityRole="button"
              accessibilityState={{ selected: (draft[field.key] ?? '') === option.value }}
              onPress={() => change(option.value)} style={styles.button}>
              <Text style={styles.buttonText}>{(draft[field.key] ?? '') === option.value ? '✓ ' : ''}{option.label}</Text>
            </Pressable>)}
          {options.length === 0 && <Text style={styles.label}>{t('relatedFirst')}</Text>}
        </View> : <TextInput
          accessibilityLabel={previewField(locale, field.key, field.label)}
          value={draft[field.key] ?? ''}
          onChangeText={change}
          keyboardType={field.kind ? keyboards[field.kind] : undefined}
          autoCapitalize={field.kind === 'email' ? 'none' : undefined}
          multiline={field.multiline}
          style={[styles.input, field.multiline && styles.multiline]}
        />}
        {error && <Text accessibilityRole="alert" style={styles.error}>{previewValidation(locale, error, t('invalid'))}</Text>}
      </View>;
    })}
    {result?.ok === false && result.errors.form && <Text accessibilityRole="alert" style={styles.error}>{previewValidation(locale, result.errors.form, t('invalid'))}</Text>}
    <Pressable accessibilityRole="button" style={styles.button} onPress={review}>
      <Text style={styles.buttonText}>{t('reviewDraft')}</Text>
    </Pressable>
  </View>;
}

const styles = StyleSheet.create({
  form: { gap: 12, marginTop: 20 },
  title: { color: '#303F94', fontSize: 21, fontWeight: '700' },
  label: { color: '#3E4961', fontSize: 15 },
  field: { gap: 6 },
  value: { color: '#26314B', fontSize: 16, fontWeight: '600' },
  actions: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  input: { color: '#26314B', backgroundColor: '#fff', borderColor: '#9FA9C0', borderWidth: 1, borderRadius: 8, minHeight: 44, padding: 10 },
  multiline: { minHeight: 76, textAlignVertical: 'top' },
  error: { color: '#AA2832' },
  button: { alignSelf: 'flex-start', backgroundColor: '#303F94', padding: 12, borderRadius: 8 },
  buttonText: { color: '#fff', fontWeight: '700' },
});
