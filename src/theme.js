import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

const KEY = 'lifeline_theme_mode_v6';

// Exact general colour scheme from Vibe check v2.html (:root)
export const BRAND = {
  ink: '#141C50',        // --ink (headings, strip, card base, outline hover)
  navy: '#141C50',       // unified with --ink
  navyDeep: '#0D1338',
  blue: '#1B2A8A',       // wordmark LIFE
  red: '#D0121A',        // --red (primary buttons, strike bar, accents)
  redDeep: '#A90D14',    // --red-deep
  liveRed: '#FF4D55',    // pulsing emergency dot & card arc highlight
  gold: '#FFE98F',       // --butter (unified with VibeCheck yellow)
  butter: '#FFE98F',     // --butter
  blush: '#FBE4E8',      // --blush (hero background & lanyard slot)
  mist: '#DCE9F8',       // --mist
  sage: '#DDEEDB',       // --sage
  lilac: '#E6DEF8',      // --lilac
  peach: '#FFDCC2',      // --peach
  teal: '#0E6A8C',
  green: '#1FA67A',
  successInk: '#128A4B',
  successBg: '#DDEEDB',
  goldLight: '#FFF8E1',
  goldBorder: '#F3DC8A',
  goldInk: '#6A5400',
  phonepe: '#5F259F',
};

export const THEMES = {
  light: {
    dark: false,
    bg: '#FFFFFF',         // clean white body matching Vibe check v2.html
    surface: '#FBE4E8',    // blush hero surface
    card: '#FFFFFF',
    text: '#141C50',       // --ink
    body: '#414768',       // --text
    muted: '#5A6190',
    border: 'rgba(20, 28, 80, 0.16)', // --hair
    inputBorder: '#858BAE',           // --field
    primary: BRAND.ink,
    secondary: BRAND.red,
    accent: BRAND.red,
    gold: BRAND.butter,
    teal: BRAND.ink,
    green: BRAND.green,
    success: BRAND.successInk,
    warning: '#D97706',
    danger: BRAND.red,
    phonepe: BRAND.phonepe,
    input: '#FFFFFF',
    chip: '#DCE9F8',
    logoBg: '#FFFFFF',
  },
  dark: {
    dark: true,
    bg: '#0B1026',
    surface: '#141C3D',
    card: '#182147',
    text: '#F1F4FF',
    body: '#C6CCE6',
    muted: '#99A2C8',
    border: '#2B3668',
    inputBorder: '#3C4985',
    primary: '#7C93FF',
    secondary: '#FF4D55',
    accent: '#FF4D55',
    gold: BRAND.butter,
    teal: '#7C93FF',
    green: '#2DD4BF',
    success: '#4ADE80',
    warning: '#FBBF24',
    danger: '#F87171',
    phonepe: '#9B5DE5',
    input: '#101736',
    chip: '#232F61',
    logoBg: '#FFFFFF',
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
