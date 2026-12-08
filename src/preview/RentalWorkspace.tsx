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
  const [resource, setResource] = useState<RentalResource>('properties');
  const [records, setRecords] = useState(sampleRecords);
  const [panel, setPanel] = useState<Panel>({ mode: 'list' });
  const nextId = useRef(10);
  const form = rentalForms[resource];
  const back = () => setPanel({ mode: 'list' });

  return <View style={styles.section}>
    <Text>OpsRental · sample workspace</Text>
    {panel.mode === 'list' && <>
      <View style={styles.tabs}>
        {(Object.keys(labels) as RentalResource[]).map(key =>
          <Button key={key} title={labels[key]} disabled={key === resource} onPress={() => setResource(key)} />)}
      </View>
      <Text style={styles.heading}>{labels[resource]}</Text>
      <Button title="Create sample" onPress={() => setPanel({ mode: 'create' })} />
      {records[resource].length === 0 && <Text>No sample records.</Text>}
      {records[resource].map(record => <Button key={record.id}
        title={record.values.name || record.values.title || record.values.filename || record.values.reference || record.id}
        onPress={() => setPanel({ mode: 'detail', record })} />)}
    </>}
    {panel.mode === 'detail' && <>
      <Button title="Back to sample list" onPress={back} />
      <Text style={styles.heading}>{form.title}</Text>
      <Text selectable>{panel.record.id}</Text>
      {form.fields.map(field => <Text key={field.key}>{field.label} · {panel.record.values[field.key] || '—'}</Text>)}
      {resource === 'payments' && panel.record.values.paid_at && <Text>Paid at · {panel.record.values.paid_at}</Text>}
      {resource === 'documents'
        ? <><Text>Pending metadata · No file content is stored.</Text>
          <Button title="Remove sample metadata" onPress={() => {
            setRecords(current => ({ ...current, documents: current.documents.filter(row => row.id !== panel.record.id) }));
            back();
          }} /></>
        : <Button title="Edit sample" onPress={() => setPanel({ mode: 'edit', record: panel.record })} />}
    </>}
    {(panel.mode === 'create' || panel.mode === 'edit') && <>
      <Button title="Back to sample list" onPress={back} />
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
