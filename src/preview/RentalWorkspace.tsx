import { previewField } from './legacy-copy';
import { sampleRentalTotals } from './local-operations';
import { findRentalFixture, fixtureBytes, rentalFixtures, type RentalFixture } from './rental-fixtures';
import { Segment, useLocalCopy } from './LocalPanels';
import { saveSampleFile } from './sample-files';
import { useLanguage } from '../language';
import { workspaceCopy } from './workspace-copy';
import { rentalTrialLimit, sampleDocumentText, sampleDocumentTransition } from './document-lifecycle';
import { useRef, useState } from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import { DraftScreen } from './DraftScreen';
import { prepareRentalRecord, rentalForms, rentalSampleId, sampleTenantId, type RentalRecord, type RentalRecords, type RentalResource } from './rental-resources';

const labels: Record<RentalResource, string> = {
  properties: 'Properties', leases: 'Tenancies', payments: 'Payments', tickets: 'Maintenance', documents: 'Documents',
};
const sampleRecords: RentalRecords = {
  properties: [{ id: rentalSampleId(1), values: { name: 'Sample property', address: 'Sample address' } }],
  leases: [{ id: rentalSampleId(3), values: {
    property_id: rentalSampleId(1), tenant_user_id: sampleTenantId, monthly_rent: '1200',
    start_date: '2026-12-01', status: 'active',
  } }],
  payments: [],
  tickets: [],
  documents: [],
};

type Panel = { mode: 'list' | 'create' } | { mode: 'detail' | 'edit'; record: RentalRecord };

export function RentalWorkspace() {
  const { locale } = useLanguage();
  const t = useLocalCopy();
  const [resource, setResource] = useState<RentalResource>('properties');
  const [records, setRecords] = useState(sampleRecords);
  const [panel, setPanel] = useState<Panel>({ mode: 'list' });
  const nextId = useRef(10);
  const [used, setUsed] = useState(0);
  const [fileMessage, setFileMessage] = useState('');
  const countedUploads = useRef(new Set<string>());
  const [selectedFile, setSelectedFile] = useState<RentalFixture>();
  const [previewFile, setPreviewFile] = useState(false);
  const form = rentalForms[resource];
  const readyFixture = panel.mode === 'detail' ? findRentalFixture(panel.record.values.filename) : undefined;
  const totals = sampleRentalTotals(records);
  const back = () => {
    setSelectedFile(undefined);
    setPreviewFile(false);
    setFileMessage('');
    setPanel({ mode: 'list' });
  };

  return <View style={styles.section}>
    <Text>OpsRental · sample workspace</Text>
    <Text>Sample trial usage · {used}/{rentalTrialLimit} counted operations</Text>
    {!!fileMessage && <Text accessibilityLiveRegion="polite">{fileMessage}</Text> }
    {panel.mode === 'list' && <>
      <Text accessibilityRole="header">{t('properties')} · {totals.properties}</Text>
      <Text>{t('activeLeases')} · {totals.activeLeases}</Text>
      <Text>{t('collected')} · RM {(totals.collectedCents / 100).toFixed(2)}</Text>
      <Text>{t('openTickets')} · {totals.openTickets}</Text>
      <View style={styles.tabs}>
        {(Object.keys(labels) as RentalResource[]).map(key =>
          <Button key={key} title={labels[key]} disabled={key === resource} onPress={() => setResource(key)} />)}
      </View>
      <Text style={styles.heading}>{labels[resource]}</Text>
      <Button title={t('createSample')} disabled={resource !== 'documents' && used >= rentalTrialLimit} onPress={() => setPanel({ mode: 'create' })} />
      {records[resource].length === 0 && <Text>{t('empty')}</Text>}
      {records[resource].map(record => <Button key={record.id}
        title={record.values.name || record.values.title || record.values.filename || record.values.reference || record.id}
        onPress={() => setPanel({ mode: 'detail', record })} />)}
    </>}
    {panel.mode === 'detail' && <>
      <Button title={t('sampleList')} onPress={back} />
      <Text style={styles.heading}>{form.title}</Text>
      <Text selectable>{panel.record.id}</Text>
      {form.fields.map(field => <Text key={field.key}>{previewField(locale, field.key, field.label)} · {panel.record.values[field.key] || '—'}</Text>)}
      {resource === 'payments' && panel.record.values.paid_at && <Text>Paid at · {panel.record.values.paid_at}</Text>}
      {resource === 'documents'
        ? <>
          <Text>Sample document state · {panel.record.values.state ?? 'pending'}</Text>
          {panel.record.values.state === 'deleting' ? <Button title="Finish sample removal" onPress={() => {
            setRecords(current => ({ ...current, documents: current.documents.filter(row => row.id !== panel.record.id) }));
            back();
          }} /> : <Button title="Remove sample document" onPress={() => {
            const record = { ...panel.record, values: { ...panel.record.values, state: 'deleting' } };
            setPreviewFile(false);
            setRecords(current => ({ ...current, documents: current.documents.map(row => row.id === record.id ? record : row) }));
            setPanel({ mode: 'detail', record });
          }} />}
          {panel.record.values.state === 'pending' && <>
            <Button title={t('edit')} onPress={() => setPanel({ mode: 'edit', record: panel.record })} />
            <Segment items={(['txt', 'png', 'jpeg', 'pdf'] as const).map(key => ({ key, label: rentalFixtures[key].filename }))}
              value={selectedFile ?? ''} onChange={value => { if (value) setSelectedFile(value); }} />
            <Button title={workspaceCopy(locale, 'simulateFailure')} disabled={!selectedFile} onPress={() => {
              setFileMessage(workspaceCopy(locale, 'checkBeforeRetry'));
              setSelectedFile(undefined);
            }} />
            <Button title="Simulate upload" disabled={!selectedFile || used >= rentalTrialLimit} onPress={() => {
              if (countedUploads.current.has(panel.record.id) || !sampleDocumentTransition('pending', 'upload')) return;
              const { lease_id, property_id } = panel.record.values;
              if (Boolean(lease_id) === Boolean(property_id)) return;
              if (!selectedFile) return;
              const file = rentalFixtures[selectedFile];
              const record = { ...panel.record, values: { ...panel.record.values, state: 'ready', filename: file.filename,
                mime_type: file.mime, size: String(fixtureBytes(selectedFile).length) } };
              countedUploads.current.add(record.id);
              setUsed(count => count + 1);
              setRecords(current => ({ ...current, documents: current.documents.map(row => row.id === record.id ? record : row) }));
              setFileMessage('Sample upload complete.');
              setPanel({ mode: 'detail', record });
            }} />
          </>}
          {panel.record.values.state === 'ready' && <Button title="Preview sample download" onPress={() => {
            if (sampleDocumentTransition('ready', 'download')) setPreviewFile(true);
          }} />}
          {previewFile && readyFixture && <>
            <Text selectable>{readyFixture === 'txt' ? sampleDocumentText : rentalFixtures[readyFixture].filename}</Text>
            <Button title={t('saveFile')} onPress={() => {
              try {
                saveSampleFile(rentalFixtures[readyFixture].filename, fixtureBytes(readyFixture));
                setFileMessage(t('saved'));
              } catch {
                setFileMessage(t('failed'));
              }
            }} />
          </>}
        </>
        : <Button title={t('edit')} onPress={() => setPanel({ mode: 'edit', record: panel.record })} />}
    </>}
    {(panel.mode === 'create' || panel.mode === 'edit') && <>
      <Button title={t('sampleList')} onPress={back} />
      <DraftScreen form={form} initialValues={panel.mode === 'edit' ? panel.record.values : undefined}
        choices={{
          property_id: records.properties.map(row => ({ label: row.values.name, value: row.id })),
          lease_id: records.leases.map(row => ({
            label: (records.properties.find(property => property.id === row.values.property_id)?.values.name ?? 'Property')
              + ' · ' + row.values.start_date,
            value: row.id,
          })),
          tenant_user_id: [{ label: 'Sample tenant', value: sampleTenantId }],
        }}
        validate={draft => prepareRentalRecord(resource, draft, records, panel.mode === 'edit' && panel.record.values.paid_at || new Date().toISOString())}
        onSave={values => {
          if (panel.mode === 'create' && resource !== 'documents') {
            if (used >= rentalTrialLimit) return;
            setUsed(count => count + 1);
          }
          const record = { id: panel.mode === 'edit' ? panel.record.id : rentalSampleId(nextId.current++), values };
          setRecords(current => ({
            ...current,
            [resource]: panel.mode === 'edit' ? current[resource].map(row => row.id === record.id ? record : row)
              : [...current[resource], record],
          }));
          setPanel({ mode: 'detail', record });
        }} />
    </>}
  </View>;
}

const styles = StyleSheet.create({
  section: { gap: 12, marginTop: 20 },
  tabs: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  heading: { fontSize: 20, fontWeight: '700', color: '#303F94' },
});
