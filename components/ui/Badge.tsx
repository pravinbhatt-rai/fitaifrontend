import React from 'react';
import { View } from 'react-native';
import { UIText } from './Text';
import { C } from '@/constants/clay';

type BadgeVariant = 'default' | 'primary' | 'success' | 'warning' | 'error' | 'info';
type BadgeSize = 'sm' | 'md';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: BadgeSize;
  className?: string;
}

const variantConfig: Record<BadgeVariant, { bg: string; text: string }> = {
  default:  { bg: C.surface3,                    text: C.textSecondary },
  primary:  { bg: 'rgba(124,58,237,0.28)',        text: C.violet        },
  success:  { bg: 'rgba(16,185,129,0.22)',        text: C.emerald       },
  warning:  { bg: 'rgba(245,158,11,0.22)',        text: C.amber         },
  error:    { bg: 'rgba(244,63,94,0.22)',         text: C.rose          },
  info:     { bg: 'rgba(59,130,246,0.22)',        text: C.blue          },
};

export function Badge({ label, variant = 'default', size = 'md', className = '' }: BadgeProps) {
  const cfg = variantConfig[variant];
  const isSmall = size === 'sm';

  return (
    <View
      style={{
        paddingHorizontal: isSmall ? 8 : 12,
        paddingVertical: isSmall ? 3 : 5,
        borderRadius: isSmall ? 8 : 12,
        backgroundColor: cfg.bg,
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.14)',
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.18)',
        alignSelf: 'flex-start',
      }}
    >
      <UIText
        style={{
          fontSize: isSmall ? 11 : 13,
          fontWeight: '600',
          color: cfg.text,
          letterSpacing: 0.3,
        }}
      >
        {label}
      </UIText>
    </View>
  );
}
