// Sri Venkateswara Constructions - Design System & Theme Tokens
// Visual Theme: "Fresh Modern" – clean white, fresh green, soft mint, frosted glass.
// One typeface (Outfit) for every heading and body text; Telugu falls back to Noto Sans Telugu.
import { Platform } from 'react-native';

const OUTFIT_WEB = "'Outfit', 'Noto Sans Telugu', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif";

export const theme = {
  colors: {
    // Fresh green brand
    primary: '#178050', // buttons, active states, key text
    primaryDark: '#0F5F3B', // gradients' deep end, pressed states
    primaryLight: '#1B8755',
    primarySubtle: 'rgba(23, 128, 80, 0.08)',

    // Accent = brighter green for links, labels and highlights
    accent: '#1B8755',
    accentLight: '#34B37A',
    accentBright: '#BFF0D6', // highlight text on dark-green surfaces
    accentSoft: '#EEF7F2', // mint card fill
    accentSubtle: 'rgba(27, 135, 85, 0.12)',

    // Backgrounds
    background: '#F6FAF7',
    backgroundSubtle: '#EAF3EE',
    backgroundLight: '#F9FCFA',

    // Surfaces
    surface: '#FFFFFF',
    surfaceTranslucent: 'rgba(255, 255, 255, 0.86)',

    // Typography hierarchy
    textPrimary: '#10231B',
    textSecondary: '#3F5148',
    textMuted: '#7A877F',
    textLight: '#FFFFFF',
    textGold: '#1B8755', // legacy name, now the accent green

    // Borders
    border: '#E1EBE5',
    borderLight: 'rgba(225, 235, 229, 0.6)',
    borderGold: 'rgba(27, 135, 85, 0.28)', // legacy name, accent border

    // Frosted glass
    glassLight: 'rgba(255, 255, 255, 0.78)', // glass on light screens (bottom menu, headers)
    glassOnImage: 'rgba(255, 255, 255, 0.2)', // glass over photos (white text on top)
    glassBorder: 'rgba(255, 255, 255, 0.55)',

    // Utility & status
    success: '#1B8755',
    warning: '#D97706',
    error: '#DC2626',
    whatsapp: '#25D366',
    whatsappDark: '#128C7E',
  },

  typography: {
    // Single heading face for every title ("fontSerif" kept as the legacy key name)
    fontSerif: Platform.select({ web: OUTFIT_WEB, ios: 'System', android: 'sans-serif-medium', default: 'sans-serif' }),
    fontHeading: Platform.select({ web: OUTFIT_WEB, ios: 'System', android: 'sans-serif-medium', default: 'sans-serif' }),
    fontSans: Platform.select({ web: OUTFIT_WEB, ios: 'System', android: 'sans-serif', default: 'sans-serif' }),
    sizes: {
      hero: 28,
      title: 22,
      subtitle: 17,
      body: 14,
      bodySmall: 13,
      caption: 11,
      micro: 10,
    },
  },

  radius: {
    xs: 6,
    sm: 10,
    md: 14,
    lg: 20,
    xl: 26,
    full: 9999,
  },

  shadows: {
    card: {
      shadowColor: '#0F5F3B',
      shadowOffset: { width: 0, height: 4 },
      shadowOpacity: 0.06,
      shadowRadius: 14,
      elevation: 2,
    },
    float: {
      shadowColor: '#0F5F3B',
      shadowOffset: { width: 0, height: 10 },
      shadowOpacity: 0.12,
      shadowRadius: 24,
      elevation: 6,
    },
    goldGlow: {
      // legacy name: soft green glow under primary buttons
      shadowColor: '#1B8755',
      shadowOffset: { width: 0, height: 6 },
      shadowOpacity: 0.28,
      shadowRadius: 16,
      elevation: 4,
    },
  },

  // Frosted-glass blur (web only; native ignores it and shows the translucent fill)
  glass: Platform.OS === 'web' ? { backdropFilter: 'blur(16px) saturate(1.4)' } : {},
};

export default theme;
