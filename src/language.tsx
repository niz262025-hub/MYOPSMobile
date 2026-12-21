import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import * as SecureStore from 'expo-secure-store';
import { languages, messages, type Locale, type MessageKey } from './messages';

const preferenceKey = 'myops_display_language';
const LanguageContext = createContext({
  locale: 'en' as Locale,
  selectLanguage: (_locale: Locale) => {},
  t: (key: MessageKey) => messages.en[key],
});

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [locale, setLocale] = useState<Locale>('en');
  const changed = useRef(false);
  const writes = useRef(Promise.resolve());

  useEffect(() => {
    let mounted = true;
    void SecureStore.getItemAsync(preferenceKey).then(value => {
      if (mounted && !changed.current && value && Object.hasOwn(languages, value)) {
        setLocale(value as Locale);
      }
    }).catch(() => undefined);
    return () => { mounted = false; };
  }, []);

  function selectLanguage(value: Locale) {
    changed.current = true;
    setLocale(value);
    writes.current = writes.current.then(() => SecureStore.setItemAsync(preferenceKey, value)).catch(() => undefined);
  }

  return <LanguageContext.Provider value={{ locale, selectLanguage, t: key => messages[locale][key] }}>
    {children}
  </LanguageContext.Provider>;
}

export function useLanguage() {
  return useContext(LanguageContext);
}
