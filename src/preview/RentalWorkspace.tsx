import { previewCaption, previewField, previewValue } from './legacy-copy';
import { sampleRentalTotals } from './local-operations';
import { findRentalFixture, fixtureBytes, rentalFixtures, type RentalFixture } from './rental-fixtures';
import type { LocalKey } from './local-copy';
import { Segment, useLocalCopy } from './LocalPanels';
import { saveSampleFile } from './sample-files';
import { useLanguage } from '../language';
import { workspaceCopy } from './workspace-copy';
import { rentalTrialLimit, sampleDocumentTransition } from './document-lifecycle';
import { useRef, useState } from 'react';
import { Button, StyleSheet, Text, View } from 'react-native';
import { DraftScreen } from './DraftScreen';
import { prepareRentalRecord, rentalForms, rentalSampleId, sampleTenantId, type RentalRecord, type RentalRecords, type RentalResource } from './rental-resources';

const labels: Record<RentalResource, LocalKey> = {
  properties: 'properties', leases: 'tenancies', payments: 'payments', tickets: 'maintenance', documents: 'documents',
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
  const [fileMessage, setFileMessage] = useState<LocalKey | 'checkBeforeRetry'>();
  const countedUploads = useRef(new Set<string>());
  const [selectedFile, setSelectedFile] = useState<RentalFixture>();
  const [previewFile, setPreviewFile] = useState(false);
  const form = rentalForms[resource];
  const readyFixture = panel.mode === 'detail' ? findRentalFixture(panel.record.values.filename) : undefined;
  const totals = sampleRentalTotals(records);
  const back = () => {
    setSelectedFile(undefined);
    setPreviewFile(false);
    setFileMessage(undefined);
    setPanel({ mode: 'list' });
  };

  return <View style={styles.section}>
    <Text>OpsRental · {t('sampleWorkspace')}</Text>
    <Text>{t('trialUsage')} · {used}/{rentalTrialLimit}</Text>
    {!!fileMessage && <Text accessibilityLiveRegion="polite">{fileMessage === 'checkBeforeRetry' ? workspaceCopy(locale, fileMessage) : t(fileMessage)}</Text> }
    {panel.mode === 'list' && <>
      <Text accessibilityRole="header">{t('properties')} · {totals.properties}</Text>
      <Text>{t('activeLeases')} · {totals.activeLeases}</Text>
      <Text>{t('collected')} · RM {(totals.collectedCents / 100).toFixed(2)}</Text>
      <Text>{t('openTickets')} · {totals.openTickets}</Text>
      <View style={styles.tabs}>
        {(Object.keys(labels) as RentalResource[]).map(key =>
          <Button key={key} title={t(labels[key])} disabled={key === resource} onPress={() => setResource(key)} />)}
      </View>
      <Text style={styles.heading}>{t(labels[resource])}</Text>
      <Button title={t('createSample')} disabled={resource !== 'documents' && used >= rentalTrialLimit} onPress={() => setPanel({ mode: 'create' })} />
      {records[resource].length === 0 && <Text>{t('empty')}</Text>}
      {records[resource].map(record => <Button key={record.id}
        title={previewValue(locale, 'name', record.values.name || record.values.title || record.values.filename || record.values.reference || record.id,
          record.id === rentalSampleId(1) ? 'Sample property' : undefined)}
        onPress={() => setPanel({ mode: 'detail', record })} />)}
    </>}
    {panel.mode === 'detail' && <>
      <Button title={t('sampleList')} onPress={back} />
      <Text style={styles.heading}>{previewCaption(locale, form.title)}</Text>
      <Text selectable>{panel.record.id}</Text>
      {form.fields.map(field => <Text key={field.key}>{previewField(locale, field.key, field.label)} · {previewValue(locale, field.key, panel.record.values[field.key] || '—',
        panel.record.id === rentalSampleId(1) ? sampleRecords.properties[0].values[field.key] : undefined)}</Text>)}
      {resource === 'payments' && panel.record.values.paid_at && <Text>{t('paidAt')} · {panel.record.values.paid_at}</Text>}
      {resource === 'documents'
        ? <>
          <Text>{t('documentState')} · {previewValue(locale, 'status', panel.record.values.state ?? 'pending')}</Text>
          {panel.record.values.state === 'deleting' ? <Button title={t('removeDone')} onPress={() => {
            setRecords(current => ({ ...current, documents: current.documents.filter(row => row.id !== panel.record.id) }));
            back();
          }} /> : <Button title={t('removeDoc')} onPress={() => {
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
              setFileMessage('checkBeforeRetry');
              setSelectedFile(undefined);
            }} />
            <Button title={t('simulateUpload')} disabled={!selectedFile || used >= rentalTrialLimit} onPress={() => {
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
              setFileMessage('uploadDone');
              setPanel({ mode: 'detail', record });
            }} />
          </>}
          {panel.record.values.state === 'ready' && <Button title={t('previewDownload')} onPress={() => {
            if (sampleDocumentTransition('ready', 'download')) setPreviewFile(true);
          }} />}
          {previewFile && readyFixture && <>
            <Text selectable>{readyFixture === 'txt' ? t('sampleDocument') : rentalFixtures[readyFixture].filename}</Text>
            <Button title={t('saveFile')} onPress={() => {
              try {
                saveSampleFile(rentalFixtures[readyFixture].filename, fixtureBytes(readyFixture));
                setFileMessage('saved');
              } catch {
                setFileMessage('failed');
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
          property_id: records.properties.map(row => ({ label: previewValue(locale, 'name', row.values.name, row.id === rentalSampleId(1) ? 'Sample property' : undefined), value: row.id })),
          lease_id: records.leases.map(row => ({
            label: previewValue(locale, 'name', records.properties.find(property => property.id === row.values.property_id)?.values.name ?? t('property'),
              row.values.property_id === rentalSampleId(1) ? 'Sample property' : undefined) + ' · ' + row.values.start_date,
            value: row.id,
          })),
          tenant_user_id: [{ label: t('tenant'), value: sampleTenantId }],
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
