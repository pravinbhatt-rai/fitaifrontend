import React from 'react';
import { View } from 'react-native';
import { UIText } from './Text';

interface DividerProps {
  label?: string;
  className?: string;
}

export function Divider({ label, className = '' }: DividerProps) {
  if (label) {
    return (
      <View className={`flex-row items-center gap-3 ${className}`}>
        <View className="flex-1 h-px bg-neutral-200 dark:bg-neutral-700" />
        <UIText variant="caption" muted>
          {label}
        </UIText>
        <View className="flex-1 h-px bg-neutral-200 dark:bg-neutral-700" />
      </View>
    );
  }

  return <View className={`h-px bg-neutral-200 dark:bg-neutral-700 ${className}`} />;
}
