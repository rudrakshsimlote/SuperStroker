/**
 * Design System
 * Unified design tokens for consistent UI/UX across the app
 */

export const Colors = {
  // Primary palette - Blue (colorblind-safe)
  primary: {
    50: '#EBF4FF',
    100: '#D1E7FF',
    200: '#A6CFFF',
    300: '#7BB3FF',
    400: '#5099FF',
    500: '#2E7FFF',
    600: '#0A5FE6',
    700: '#0045B3',
    800: '#002E80',
    900: '#001A4D',
  },

  // Secondary/Accent - Colorblind-friendly palette inspired by book
  accent: {
    yellow: '#FFD93D', // High contrast yellow (Sam's energy)
    orange: '#FF9500', // Vibrant orange (clear visibility)
    pink: '#FF6FA3', // Bright pink (Grandma's warmth)
    purple: '#9C6ADE', // Clear purple
    cyan: '#00C8FF', // Bright cyan (distinct from blue)
    lime: '#A4D65E', // Yellow-green (Grandma's cardigan)
    magenta: '#E91E8C', // High contrast magenta
  },

  // Book-inspired theme colors (colorblind-friendly combinations)
  book: {
    samHero: '#FF9500', // Sam's superhero orange
    samShirt: '#FFD93D', // Sam's yellow shirt
    samPants: '#4A90E2', // Sam's blue pants
    grandmaPink: '#FF6FA3', // Grandma's pink pants
    grandmaYellow: '#F0D95E', // Grandma's yellow cardigan
    skyBlue: '#87CEEB', // Book background blue
    grassGreen: '#7EC850', // Vibrant but distinguishable green
  },

  // Gradients (properly typed for LinearGradient) - colorblind-safe
  gradients: {
    primary: ['#5B86E5', '#36D1DC'] as readonly [string, string, ...string[]],
    warm: ['#FF9500', '#FFD93D'] as readonly [string, string, ...string[]], // Orange to yellow
    sunset: ['#FF6FA3', '#FFD93D'] as readonly [string, string, ...string[]], // Pink to yellow
    ocean: ['#1E3C72', '#2A5298', '#7F7FD5'] as readonly [string, string, ...string[]],
    purple: ['#9C6ADE', '#E91E8C'] as readonly [string, string, ...string[]], // Purple to magenta
    mint: ['#00C8FF', '#7EC850'] as readonly [string, string, ...string[]], // Cyan to green
    forest: ['#2A5F47', '#7EC850'] as readonly [string, string, ...string[]],
    hero: ['#FF9500', '#4A90E2'] as readonly [string, string, ...string[]], // Sam's colors
    aurora: ['#7F7FD5', '#E91E8C', '#FFD93D'] as readonly [string, string, ...string[]], // Purple to magenta to yellow
  },

  // Neutrals
  neutral: {
    white: '#FFFFFF',
    50: '#F9FAFB',
    100: '#F3F4F6',
    200: '#E5E7EB',
    300: '#D1D5DB',
    400: '#9CA3AF',
    500: '#6B7280',
    600: '#4B5563',
    700: '#374151',
    800: '#1F2937',
    900: '#111827',
    black: '#000000',
  },

  // Semantic colors
  success: '#26DE81',
  warning: '#FFA502',
  error: '#FF4757',
  info: '#2E7FFF',

  // Background overlays
  overlay: {
    light: 'rgba(255, 255, 255, 0.1)',
    medium: 'rgba(255, 255, 255, 0.2)',
    strong: 'rgba(255, 255, 255, 0.3)',
    dark: 'rgba(0, 0, 0, 0.3)',
    darker: 'rgba(0, 0, 0, 0.5)',
    darkest: 'rgba(0, 0, 0, 0.7)',
  },
};

export const Typography = {
  // Font sizes
  fontSize: {
    xs: 11,
    sm: 13,
    base: 15,
    lg: 17,
    xl: 20,
    '2xl': 24,
    '3xl': 28,
    '4xl': 32,
    '5xl': 40,
    '6xl': 48,
  },

  // Font weights
  fontWeight: {
    normal: '400' as const,
    medium: '500' as const,
    semibold: '600' as const,
    bold: '700' as const,
    extrabold: '800' as const,
    black: '900' as const,
  },

  // Line heights
  lineHeight: {
    tight: 1.2,
    normal: 1.5,
    relaxed: 1.75,
  },

  // Letter spacing
  letterSpacing: {
    tight: -0.5,
    normal: 0,
    wide: 0.5,
    wider: 1,
    widest: 2,
  },
};

export const Spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  base: 16,
  lg: 20,
  xl: 24,
  '2xl': 32,
  '3xl': 40,
  '4xl': 48,
  '5xl': 64,
  '6xl': 80,
};

export const BorderRadius = {
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  '2xl': 24,
  '3xl': 28,
  full: 9999,
};

export const Shadows = {
  sm: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  md: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 8,
    elevation: 4,
  },
  lg: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.2,
    shadowRadius: 12,
    elevation: 8,
  },
  xl: {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.25,
    shadowRadius: 16,
    elevation: 12,
  },
  '2xl': {
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 12 },
    shadowOpacity: 0.3,
    shadowRadius: 20,
    elevation: 16,
  },
  colored: (color: string) => ({
    shadowColor: color,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 12,
    elevation: 8,
  }),
};

export const Animation = {
  duration: {
    fast: 200,
    normal: 300,
    slow: 500,
  },
  easing: {
    easeInOut: 'ease-in-out' as const,
    easeOut: 'ease-out' as const,
    easeIn: 'ease-in' as const,
    spring: 'spring' as const,
  },
};

export const Layout = {
  screenPadding: Spacing.lg,
  cardPadding: Spacing.base,
  sectionSpacing: Spacing.xl,
  itemSpacing: Spacing.md,
};
