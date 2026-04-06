export type ThemeMode = 'light' | 'dark';

export type ThemeColors = {
  background: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  textMuted: string;
  border: string;
  primary: string;
  danger: string;
  success: string;
  chip: string;
  chipText: string;
};

const lightColors: ThemeColors = {
  background: '#f5f5f5',
  surface: '#ffffff',
  surfaceAlt: '#f1f5f9',
  text: '#1f2937',
  textMuted: '#6b7280',
  border: '#e5e7eb',
  primary: '#2563eb',
  danger: '#ef4444',
  success: '#16a34a',
  chip: '#eef2ff',
  chipText: '#1e3a8a',
};

const darkColors: ThemeColors = {
  background: '#0b1220',
  surface: '#111827',
  surfaceAlt: '#1f2937',
  text: '#f3f4f6',
  textMuted: '#9ca3af',
  border: '#374151',
  primary: '#60a5fa',
  danger: '#f87171',
  success: '#4ade80',
  chip: '#1e3a8a',
  chipText: '#dbeafe',
};

export const getThemeColors = (mode: ThemeMode): ThemeColors =>
  mode === 'dark' ? darkColors : lightColors;
