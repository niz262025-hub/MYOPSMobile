import { SafeAreaView } from 'react-native-safe-area-context';
import { useLanguage } from '../../src/language';
import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import { router, useLocalSearchParams } from 'expo-router';
import { catalog } from '../../src/catalog';

export default function ModuleScreen() {
  const { t } = useLanguage();
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const module = catalog.find(item => item.slug === slug);

  return <SafeAreaView style={styles.root}>
    <Pressable accessibilityRole="button" onPress={() => router.dismissTo('/')}><Text style={styles.back}>‹ {t('back')}</Text></Pressable>
    <Text style={styles.title}>{module?.name ?? t('moduleUnavailable')}</Text>
    {module && <>
      <Text style={styles.body}>{t(module.slug)}</Text>
      <Text style={styles.body}>{t('comingSoon')}</Text>
      <Text style={styles.body}>{t('moduleDetails')}</Text>
    </>}
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F5F7FC', paddingTop: 16, paddingHorizontal: 24 },
  back: { color: '#303F94', fontSize: 17, fontWeight: '700', marginBottom: 28 },
  title: { color: '#303F94', fontSize: 28, fontWeight: '800' },
  body: { color: '#52617C', fontSize: 16, lineHeight: 24, marginTop: 18 },
});
