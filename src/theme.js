import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'lifeline_theme_mode_v4';

// Exact brand palette extracted from lifelinehospitalakola index.html (:root)
export const BRAND = {
  navy: '#0b3d57',       // --navy
  navyDeep: '#082c40',   // footer / hero dark
  heroStart: '#0a3350',  // hero gradient start
  teal: '#0e6a8c',       // --teal (hero gradient end & accents)
  blue: '#1b2a8a',       // --blue ("LIFE" wordmark)
  red: '#d7141a',        // --red ("LINE" wordmark & primary CTA)
  redHover: '#b80f14',
  gold: '#ffc928',       // --gold (highlights, price card border, secondary CTA)
  goldLight: '#fff8e1',  // coupon / notice background
  goldBorder: '#f3dc8a',
  goldInk: '#6a5400',
  green: '#1fa67a',      // --green (hover top accent & clinical badges)
  successInk: '#128a4b',
  successBg: '#e3f6ec',
  phonepe: '#5f259f',
};

export const THEMES = {
  light: {
    dark: false,
    bg: '#f4f8fb',         // --bg
    surface: '#eaf3f8',    // form section tint
    card: '#ffffff',
    text: '#14303f',       // --ink
    muted: '#5a7382',      // --muted
    border: '#dbe6ed',     // --line
    inputBorder: '#c8d8e2',
    primary: BRAND.navy,
    secondary: BRAND.teal,
    accent: BRAND.red,
    gold: BRAND.gold,
    teal: BRAND.teal,
    green: BRAND.green,
    success: BRAND.successInk,
    warning: '#d97706',
    danger: BRAND.red,
    phonepe: BRAND.phonepe,
    input: '#ffffff',
    chip: '#e8f4fa',
    logoBg: '#ffffff',
  },
  dark: {
    dark: true,
    bg: '#081b26',
    surface: '#0b2636',
    card: '#0f2f42',
    text: '#ecf6fb',
    muted: '#99b8c9',
    border: '#1e465e',
    inputBorder: '#265672',
    primary: '#38bdf8',
    secondary: '#1fa67a',
    accent: '#ff4d52',
    gold: BRAND.gold,
    teal: '#22a6cf',
    green: '#2dd4bf',
    success: '#4ade80',
    warning: '#fbbf24',
    danger: '#f87171',
    phonepe: '#9b5de5',
    input: '#09202e',
    chip: '#163b52',
    logoBg: '#ffffff',
  },
};

const ThemeCtx = createContext(null);

export function ThemeProvider({ children }) {
  const system = useColorScheme();
  const [mode, setModeState] = useState('light');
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
