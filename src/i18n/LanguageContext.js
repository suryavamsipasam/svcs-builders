import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { TouchableOpacity, Text, StyleSheet } from 'react-native';
import { STRINGS } from './strings';
import { trackEvent } from '../services/analytics';
import { Icon } from '../components/Icon/Icon';

const STORAGE_KEY = 'svcs.language';
const SUPPORTED = ['en', 'te'];

const readStoredLanguage = () => {
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY);
    return SUPPORTED.includes(stored) ? stored : 'en';
  } catch (e) {
    return 'en';
  }
};

const interpolate = (text, vars) =>
  vars ? text.replace(/\{(\w+)\}/g, (match, key) => (key in vars ? String(vars[key]) : match)) : text;

const LanguageContext = createContext({
  lang: 'en',
  setLang: () => {},
  t: (key, vars) => interpolate(STRINGS.en[key] || key, vars),
});

export const LanguageProvider = ({ children }) => {
  const [lang, setLangState] = useState(readStoredLanguage);

  useEffect(() => {
    if (typeof document !== 'undefined') document.documentElement.lang = lang;
  }, [lang]);

  const setLang = useCallback((next) => {
    if (!SUPPORTED.includes(next)) return;
    setLangState(next);
    trackEvent('language_change', { language: next });
    try {
      window.localStorage.setItem(STORAGE_KEY, next);
    } catch (e) {
      // storage unavailable (private mode) – language just won't be remembered
    }
  }, []);

  const t = useCallback(
    (key, vars) => interpolate(STRINGS[lang]?.[key] ?? STRINGS.en[key] ?? key, vars),
    [lang]
  );

  const value = useMemo(() => ({ lang, setLang, t }), [lang, setLang, t]);
  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguage = () => useContext(LanguageContext);

/** Small pill button that switches between English and Telugu. */
export const LanguageToggle = ({ dark = false, style }) => {
  const { lang, setLang, t } = useLanguage();
  return (
    <TouchableOpacity
      style={[toggleStyles.pill, dark && toggleStyles.pillDark, style]}
      onPress={() => setLang(lang === 'en' ? 'te' : 'en')}
      activeOpacity={0.8}
      accessibilityRole="button"
      accessibilityLabel="Change language / భాష మార్చండి"
    >
      <Text style={[toggleStyles.text, dark && toggleStyles.textDark]}><Icon name="translate" gap />{t('lang.switchTo')}</Text>
    </TouchableOpacity>
  );
};

const toggleStyles = StyleSheet.create({
  pill: {
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: 'rgba(27, 135, 85, 0.5)',
    backgroundColor: '#FFFFFF',
  },
  pillDark: {
    backgroundColor: 'rgba(10, 61, 39, 0.55)',
    borderColor: 'rgba(191, 240, 214, 0.6)',
  },
  text: { fontSize: 12, fontWeight: '700', color: '#0F5F3B' },
  textDark: { color: '#BFF0D6' },
});
