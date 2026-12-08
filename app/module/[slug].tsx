import { SafeAreaView } from 'react-native-safe-area-context';
import { useLanguage } from '../../src/language';
import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { catalog } from '../../src/catalog';
import { RentalWorkspace } from '../../src/preview/RentalWorkspace';
import { ModuleWorkspace } from '../../src/preview/ModuleWorkspace';
import { isPreviewModule } from '../../src/preview/module-contracts';
import { getDraftForm } from '../../src/preview/drafts';

export default function ModuleScreen() {
  const { t } = useLanguage();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const module = catalog.find(item => item.slug === slug);

  const form = __DEV__ && module ? getDraftForm(module.slug) : undefined;

  return <SafeAreaView style={styles.root}>
    <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.content}>
      <Pressable accessibilityRole="button" onPress={() => router.dismissTo('/')}><Text style={styles.back}>‹ {t('back')}</Text></Pressable>
      <Text style={styles.title}>{module?.name ?? t('moduleUnavailable')}</Text>
      {module && <>
        <Text style={styles.body}>{t(module.slug)}</Text>
        <Text style={styles.body}>{t('comingSoon')}</Text>
        <Text style={styles.body}>{t('moduleDetails')}</Text>
      </>}
      {form && module && (isPreviewModule(module.slug)
        ? <ModuleWorkspace key={module.slug} module={module.slug} />
        : <RentalWorkspace key={module.slug} />)}
    </ScrollView>
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F5F7FC' },
  content: { paddingTop: 16, paddingHorizontal: 24, paddingBottom: 24, width: '100%', maxWidth: 760, alignSelf: 'center' },
  back: { color: '#303F94', fontSize: 17, fontWeight: '700', marginBottom: 28 },
  title: { color: '#303F94', fontSize: 28, fontWeight: '800' },
  body: { color: '#52617C', fontSize: 16, lineHeight: 24, marginTop: 18 },
});
