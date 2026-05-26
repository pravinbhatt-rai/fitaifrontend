import { StyleSheet } from 'react-native';

export const C = {
  // Backgrounds
  bg: '#0B0918',
  surface1: '#13102A',
  surface2: '#1A1636',
  surface3: '#221E44',
  surface4: '#2A2552',

  // Clay accent palette
  purple: '#7C3AED',
  violet: '#8B5CF6',
  indigo: '#6366F1',
  emerald: '#10B981',
  mint: '#00D896',
  pink: '#EC4899',
  rose: '#F43F5E',
  blue: '#3B82F6',
  sky: '#0EA5E9',
  amber: '#F59E0B',
  orange: '#F97316',
  teal: '#14B8A6',

  // Text
  textPrimary: '#F0EEFF',
  textSecondary: '#A89CC8',
  textMuted: '#6B5E8A',

  // Border highlights (claymorphism)
  highlightTop: 'rgba(255, 255, 255, 0.18)',
  highlightLeft: 'rgba(255, 255, 255, 0.10)',
  shadowBottom: 'rgba(0, 0, 0, 0.35)',
  shadowRight: 'rgba(0, 0, 0, 0.25)',
};

export function clayShadow(
  color: string,
  size: 'xs' | 'sm' | 'md' | 'lg' | 'xl' = 'md',
) {
  const map = {
    xs:  { y: 3,  opacity: 0.28, radius: 8,  elev: 4  },
    sm:  { y: 5,  opacity: 0.32, radius: 12, elev: 7  },
    md:  { y: 8,  opacity: 0.38, radius: 18, elev: 10 },
    lg:  { y: 12, opacity: 0.42, radius: 26, elev: 14 },
    xl:  { y: 16, opacity: 0.48, radius: 34, elev: 18 },
  };
  const s = map[size];
  return {
    shadowColor: color,
    shadowOffset: { width: 0, height: s.y },
    shadowOpacity: s.opacity,
    shadowRadius: s.radius,
    elevation: s.elev,
  };
}

export const clayBorderStyle = {
  borderTopColor: C.highlightTop,
  borderLeftColor: C.highlightLeft,
  borderBottomColor: C.shadowBottom,
  borderRightColor: C.shadowRight,
  borderTopWidth: 1.5,
  borderLeftWidth: 1,
  borderBottomWidth: 1.5,
  borderRightWidth: 1,
};

export function clayCard(
  accent: string = C.purple,
  shadowSize: 'xs' | 'sm' | 'md' | 'lg' | 'xl' = 'md',
) {
  return {
    backgroundColor: C.surface2,
    borderRadius: 24,
    ...clayBorderStyle,
    ...clayShadow(accent, shadowSize),
  };
}

export function clayButton(accent: string = C.violet) {
  return {
    backgroundColor: accent,
    borderRadius: 20,
    borderTopWidth: 1.5,
    borderTopColor: 'rgba(255,255,255,0.25)',
    borderLeftWidth: 1,
    borderLeftColor: 'rgba(255,255,255,0.15)',
    borderBottomWidth: 2,
    borderBottomColor: 'rgba(0,0,0,0.3)',
    borderRightWidth: 1,
    borderRightColor: 'rgba(0,0,0,0.2)',
    ...clayShadow(accent, 'sm'),
  };
}

export function clayInput(focused: boolean, hasError: boolean) {
  return {
    backgroundColor: C.surface1,
    borderRadius: 18,
    borderTopWidth: 1,
    borderTopColor: focused
      ? 'rgba(139,92,246,0.6)'
      : hasError
        ? 'rgba(244,63,94,0.5)'
        : C.highlightTop,
    borderLeftWidth: 1,
    borderLeftColor: focused
      ? 'rgba(139,92,246,0.4)'
      : C.highlightLeft,
    borderBottomWidth: 1.5,
    borderBottomColor: focused
      ? 'rgba(139,92,246,0.8)'
      : hasError
        ? 'rgba(244,63,94,0.7)'
        : 'rgba(0,0,0,0.4)',
    borderRightWidth: 1,
    borderRightColor: 'rgba(0,0,0,0.2)',
    ...(focused ? clayShadow(C.violet, 'xs') : {}),
  };
}

export const clayGradients = {
  purple: [C.violet, '#5B21B6'],
  emerald: [C.mint, C.emerald],
  pink: [C.pink, '#BE185D'],
  blue: [C.blue, '#1D4ED8'],
  amber: [C.amber, C.orange],
};
