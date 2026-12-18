import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'lifeline_theme_mode_v2';

// Centralized brand palette — edit these hex values to match any custom site palette
export const BRAND = {
  red: '#D81818',       // Lifeline primary crimson
  redDark: '#B01212',
  navy: '#1E3A7A',      // Lifeline clinical navy
  navyDeep: '#132654',
  teal: '#0D9488',      // Clinical accent (from Hospital Manager)
  emerald: '#16A34A',
  amber: '#D97706',
  phonepe: '#5F259F',   // PhonePe brand purple
};

export const THEMES = {
  light: {
    dark: false,
    bg: '#F4F7FB',
    surface: '#EDF2F9',
    card: '#FFFFFF',
    text: '#142033',
    muted: '#5D6C82',
    border: '#DCE4EE',
    primary: BRAND.navy,
    accent: BRAND.red,
    teal: BRAND.teal,
    success: BRAND.emerald,
    warning: BRAND.amber,
    danger: '#DC2626',
    phonepe: BRAND.phonepe,
    input: '#FFFFFF',
    chip: '#E6EEF8',
    logoBg: '#F6F8F7',
  },
  dark: {
    dark: true,
    bg: '#0B1220',
    surface: '#111C2E',
    card: '#162236',
    text: '#ECF2FA',
    muted: '#94A3B8',
    border: '#26354D',
    primary: '#5E84F0',
    accent: '#FF5A52',
    teal: '#2DD4BF',
    success: '#4ADE80',
    warning: '#FBBF24',
    danger: '#F87171',
    phonepe: '#9B5DE5',
    input: '#101A2B',
    chip: '#21314A',
    logoBg: '#F6F8F7',
  },
};

const ThemeCtx = createContext(null);

export function ThemeProvider({ children }) {
  const system = useColorScheme();
  const [mode, setModeState] = useState('system');
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        const saved = await AsyncStorage.getItem(KEY);
        if (saved === 'light' || saved === 'dark' || saved === 'system') setModeState(saved);
      } catch (e) {}
      setReady(true);
    })();
  }, []);

  const setMode = (m) => {
    setModeState(m);
    AsyncStorage.setItem(KEY, m).catch(() => {});
  };

  const isDark = mode === 'system' ? system === 'dark' : mode === 'dark';
  const value = useMemo(
    () => ({ colors: isDark ? THEMES.dark : THEMES.light, mode, isDark, setMode }),
    [mode, isDark]
  );

  if (!ready) return null;
  return <ThemeCtx.Provider value={value}>{children}</ThemeCtx.Provider>;
}

export const useTheme = () => useContext(ThemeCtx);
