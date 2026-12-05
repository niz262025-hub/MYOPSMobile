import { router } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import React, { useEffect, useState } from 'react';
import { View, Text, FlatList, StyleSheet, Pressable } from 'react-native';
import { catalog } from '../src/catalog';
import type { CatalogApp } from '../src/catalog';
import { startMobileLogin } from '../src/auth/native-login';
import { bootstrapMobileSession, getMobileAccessToken, logoutMobileSession } from '../src/auth/mobile-api';

import { useLanguage } from '../src/language';
import { languages, type Locale, type MessageKey } from '../src/messages';
import { AUTH_ENDPOINTS } from '../src/auth/config';

async function loadApplicationStates(token: string): Promise<Record<string, unknown>> {
  const response = await fetch(AUTH_ENDPOINTS.me, { headers: { Authorization: `Bearer ${token}` } });
  if (!response.ok) return {};
  const account = await response.json();
  if (account?.active !== true || typeof account.user_id !== 'string' || !account.user_id
      || !['personal', 'business'].includes(account.account_type)
      || typeof account.workspace?.organization_id !== 'string' || !account.workspace.organization_id
      || !account.products || typeof account.products !== 'object' || Array.isArray(account.products)) return {};
  return Object.fromEntries(Object.entries(account.products).filter(([, state]) =>
    state === 'active' || state === 'none' || state === 'coming_soon'));
}

export default function Home() {
  const { locale, selectLanguage, t } = useLanguage();
  const [status, setStatus] = useState<MessageKey>('checking');
  const [busy, setBusy] = useState(false);
  const [signedIn, setSignedIn] = useState(false);

  const [products, setProducts] = useState<Record<string, unknown>>({});

  useEffect(() => {
    let active = true;

    void (async () => {
      try {
        const validSession = await bootstrapMobileSession();
        if (!active) return;
        const token = validSession ? await getMobileAccessToken() : null;
        const available = token ? await loadApplicationStates(token) : {};
        if (!active) return;
        setProducts(available);
        setSignedIn(validSession);
        setStatus(validSession ? 'connected' : 'guest');
      } catch {
        if (!active) return;
        setSignedIn(false);
        setStatus('guest');
      }
    })();

    return () => { active = false; };
  }, []);

  const signIn = async () => {
    setBusy(true);
    try {
      await startMobileLogin();
      const token = await getMobileAccessToken();
      const authenticated = Boolean(token);
      setProducts(token ? await loadApplicationStates(token) : {});
      setSignedIn(authenticated);
      setStatus(authenticated ? 'connected' : 'unavailable');
    } catch {
      setStatus('loginFailed');
    } finally {
      setBusy(false);
    }
  };

  const signOut = async () => {
    setBusy(true);
    setProducts({});
    try {
      await logoutMobileSession();
      setSignedIn(false);
      setStatus('signedOut');
    } catch {
      setSignedIn(false);
      setStatus('logoutUnconfirmed');
    } finally {
      setBusy(false);
    }
  };

  const renderApp = ({ item }: { item: CatalogApp }) => {
    const product = signedIn && item.phase === 1 ? products[item.slug] : undefined;
    return <Pressable style={styles.card} accessibilityRole="button"
      onPress={() => router.push({ pathname: "/module/[slug]", params: { slug: item.slug } })}>
      <Text style={styles.emoji}>{item.icon}</Text>
      <Text style={styles.name}>{item.name}</Text>
      <Text style={styles.muted}>{t(item.slug)}</Text>
      <Text style={styles.muted}>{t(product === 'active' ? 'accessActive' : product === 'none' ? 'subscription' : 'comingSoon')}</Text>
    </Pressable>;
  };

  return <SafeAreaView style={styles.root}>
    <Text style={styles.title}>MYOPS Mobile</Text>
    <View style={styles.languages} accessibilityLabel={t('language')}>
      {(Object.keys(languages) as Locale[]).map(value =>
        <Pressable key={value} accessibilityRole="button" accessibilityState={{ selected: locale === value }}
          onPress={() => selectLanguage(value)} style={[styles.language, locale === value && styles.selectedLanguage]}>
          <Text style={styles.languageText}>{languages[value]}</Text>
        </Pressable>
      )}
    </View>
    <Text style={styles.notice}>{t(status)}</Text>
    <View style={styles.actions}>
      <Pressable disabled={busy} accessibilityRole="button" onPress={signIn} style={styles.button}><Text style={styles.buttonText}>{t('signIn')}</Text></Pressable>
      <Pressable disabled={busy} accessibilityRole="button" onPress={signOut} style={styles.button}><Text style={styles.buttonText}>{t('logout')}</Text></Pressable>
    </View>
    <FlatList data={catalog} keyExtractor={item => item.slug} numColumns={2} renderItem={renderApp} contentContainerStyle={{ paddingBottom: 30 }} />
  </SafeAreaView>;
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F5F7FC', paddingHorizontal: 16 },
  title: { fontSize: 28, fontWeight: '800', color: '#303F94' },
  languages: { flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 },
  language: { padding: 10, borderRadius: 8, backgroundColor: '#fff' },
  selectedLanguage: { backgroundColor: '#DCE4FF' },
  languageText: { color: '#303F94' },
  notice: { marginVertical: 12, color: '#596579' },
  actions: { flexDirection: 'row', gap: 8 },
  button: { backgroundColor: '#303F94', padding: 12, borderRadius: 10, flex: 1, alignItems: 'center' },
  buttonText: { color: '#fff', fontWeight: '700' },
  emoji: { fontSize: 32 },
  card: { flex: 1, minHeight: 210, backgroundColor: '#fff', borderRadius: 16, margin: 6, padding: 12, gap: 8 },
  name: { fontWeight: '700', fontSize: 17 },
  muted: { color: '#67748C', fontSize: 12 },
});
