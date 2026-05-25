import React from 'react';
import { View } from 'react-native';
import { Image } from 'expo-image';
import { UIText } from './Text';

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

interface AvatarProps {
  src?: string;
  name?: string;
  size?: AvatarSize;
  className?: string;
}

const sizeMap: Record<AvatarSize, { container: string; text: string; px: number }> = {
  xs: { container: 'w-8 h-8 rounded-full', text: 'text-xs', px: 32 },
  sm: { container: 'w-10 h-10 rounded-full', text: 'text-sm', px: 40 },
  md: { container: 'w-12 h-12 rounded-full', text: 'text-base', px: 48 },
  lg: { container: 'w-16 h-16 rounded-full', text: 'text-xl', px: 64 },
  xl: { container: 'w-24 h-24 rounded-full', text: 'text-3xl', px: 96 },
};

function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((n) => n[0])
    .join('')
    .toUpperCase();
}

export function Avatar({ src, name, size = 'md', className = '' }: AvatarProps) {
  const s = sizeMap[size];

  if (src) {
    return (
      <Image
        source={{ uri: src }}
        style={{ width: s.px, height: s.px, borderRadius: s.px / 2 }}
        contentFit="cover"
        className={className}
      />
    );
  }

  return (
    <View
      className={`${s.container} bg-primary-500 items-center justify-center ${className}`}
    >
      <UIText className={`${s.text} font-sans-bold text-white`}>
        {name ? getInitials(name) : '?'}
      </UIText>
    </View>
  );
}
