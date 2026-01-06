// theme/ThemeContext.js
import React, { createContext, useContext, useMemo, useState } from 'react';

const ThemeContext = createContext(null);

const lightColors = {
  background: '#FFFFFF',
  card: '#FFFFFF',
  text: '#111827',
  subtext: '#6B7280',
  border: '#E5E7EB',
  sheet: '#F3F4F6',
  primary: '#2563EB',
  header: '#1E88E5',
};

const darkColors = {
  background: '#0B1220',
  card: '#111827',
  text: '#F9FAFB',
  subtext: '#9CA3AF',
  border: '#374151',
  sheet: '#0F172A',
  primary: '#60A5FA',
  header: '#1E88E5', // keep same header blue if you want
};

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState('light'); // 'light' | 'dark'

  const toggleMode = () => setMode((prev) => (prev === 'dark' ? 'light' : 'dark'));
  const setThemeMode = (nextMode) => setMode(nextMode === 'dark' ? 'dark' : 'light');

  const colors = useMemo(() => (mode === 'dark' ? darkColors : lightColors), [mode]);

  const value = useMemo(() => ({ mode, colors, toggleMode, setThemeMode }), [mode, colors]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme() {
  const ctx = useContext(ThemeContext);
  if (!ctx) throw new Error('useTheme must be used inside <ThemeProvider>');
  return ctx;
}
