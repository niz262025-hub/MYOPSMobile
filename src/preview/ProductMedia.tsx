import { Image, Text } from 'react-native';
import { LocalButton, LocalPanel, Segment, useLocalCopy } from './LocalPanels';
import { rentalFixtures } from './rental-fixtures';

export type ProductMediaChoice = { image?: 'png' | 'jpeg'; isPublished?: boolean };

export function ProductMedia({ value, onChange }: { value: ProductMediaChoice; onChange: (value: ProductMediaChoice) => void }) {
  const t = useLocalCopy();
  const fixture = value.image ? rentalFixtures[value.image] : undefined;
  return <LocalPanel title={t('image')}>
    <Segment items={[{ key: '', label: t('none') }, { key: 'png', label: 'PNG' }, { key: 'jpeg', label: 'JPEG' }] as const}
      value={value.image ?? ''} onChange={image => onChange({ ...value, image: image || undefined })} />
    {fixture && <Image source={{ uri: 'data:' + fixture.mime + ';base64,' + fixture.base64 }}
      accessible accessibilityLabel={t('image')} style={{ width: 56, height: 56 }} />}
    <Text accessibilityLiveRegion="polite">{t(value.isPublished ? 'published' : 'unpublished')}</Text>
    <LocalButton title={t(value.isPublished ? 'unpublish' : 'publish')}
      onPress={() => onChange({ ...value, isPublished: !value.isPublished })} />
  </LocalPanel>;
}
