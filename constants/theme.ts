/**
 * Market Catch Theme Configuration
 * Mint green color palette with modern, clean aesthetics
 */

import { Platform } from 'react-native';

// Brand Colors
export const BrandColors = {
  primary: '#5ED5A8',      // Mint green (main accent)
  primaryDark: '#4BC497',  // Darker mint for pressed states
  secondary: '#A2D9A1',    // Sage green
  emerald: '#34C77B',      // Emerald accent
  white: '#FFFFFF',
  background: '#F8FCFA',   // Slightly tinted white
  card: '#FFFFFF',
  text: '#1A1A1A',         // Near black
  textSecondary: '#6B7280', // Gray for subtitles
  textLight: '#9CA3AF',    // Light gray
  border: '#E5E7EB',       // Light border
  shadow: 'rgba(0, 0, 0, 0.08)',
};

// Legacy theme colors (for compatibility)
const tintColorLight = BrandColors.primary;
const tintColorDark = '#fff';

export const Colors = {
  light: {
    text: BrandColors.text,
    background: BrandColors.background,
    tint: tintColorLight,
    icon: BrandColors.textSecondary,
    tabIconDefault: BrandColors.textSecondary,
    tabIconSelected: tintColorLight,
    card: BrandColors.card,
    primary: BrandColors.primary,
  },
  dark: {
    text: '#ECEDEE',
    background: '#151718',
    tint: tintColorDark,
    icon: '#9BA1A6',
    tabIconDefault: '#9BA1A6',
    tabIconSelected: tintColorDark,
    card: '#1E1E1E',
    primary: BrandColors.primary,
  },
};

export const Fonts = Platform.select({
  ios: {
    sans: 'System',
    serif: 'ui-serif',
    rounded: 'ui-rounded',
    mono: 'ui-monospace',
  },
  default: {
    sans: 'System',
    serif: 'serif',
    rounded: 'System',
    mono: 'monospace',
  },
  web: {
    sans: "Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif",
    serif: "Georgia, 'Times New Roman', serif",
    rounded: "'SF Pro Rounded', Inter, -apple-system, sans-serif",
    mono: "SFMono-Regular, Menlo, Monaco, Consolas, 'Courier New', monospace",
  },
});

// Spacing scale
export const Spacing = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
};

// Border radius
export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 24,
  full: 9999,
};

// Shadows
export const Shadows = {
  card: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 8,
    elevation: 3,
  },
  button: {
    shadowColor: BrandColors.primary,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 4,
  },
};
