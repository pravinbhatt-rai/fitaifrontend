import React from 'react';
import { View } from 'react-native';
import { UIText } from './Text';

type BadgeVariant = 'default' | 'primary' | 'success' | 'warning' | 'error' | 'info';
type BadgeSize = 'sm' | 'md';

interface BadgeProps {
  label: string;
  variant?: BadgeVariant;
  size?: BadgeSize;
  className?: string;
}

const variantClasses: Record<BadgeVariant, { container: string; text: string }> = {
  default: { container: 'bg-neutral-100 dark:bg-neutral-700', text: 'text-neutral-600 dark:text-neutral-300' },
  primary: { container: 'bg-primary-100 dark:bg-primary-900', text: 'text-primary-700 dark:text-primary-300' },
  success: { container: 'bg-green-100 dark:bg-green-900', text: 'text-green-700 dark:text-green-300' },
  warning: { container: 'bg-amber-100 dark:bg-amber-900', text: 'text-amber-700 dark:text-amber-300' },
  error: { container: 'bg-red-100 dark:bg-red-900', text: 'text-red-700 dark:text-red-300' },
  info: { container: 'bg-blue-100 dark:bg-blue-900', text: 'text-blue-700 dark:text-blue-300' },
};

const sizeClasses: Record<BadgeSize, { container: string; text: string }> = {
  sm: { container: 'px-2 py-0.5 rounded-md', text: 'text-xs' },
  md: { container: 'px-2.5 py-1 rounded-lg', text: 'text-sm' },
};

export function Badge({ label, variant = 'default', size = 'md', className = '' }: BadgeProps) {
  const v = variantClasses[variant];
  const s = sizeClasses[size];

  return (
    <View className={`${v.container} ${s.container} ${className}`}>
      <UIText className={`${v.text} ${s.text} font-sans-medium`}>{label}</UIText>
    </View>
  );
}
