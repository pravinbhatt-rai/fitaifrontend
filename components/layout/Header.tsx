import React from 'react';
import { View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { UIText } from '@/components/ui/Text';
import { useTheme } from '@/hooks/useTheme';

interface HeaderProps {
  title: string;
  subtitle?: string;
  showBack?: boolean;
  rightAction?: React.ReactNode;
  className?: string;
}

export function Header({ title, subtitle, showBack = false, rightAction, className = '' }: HeaderProps) {
  const router = useRouter();
  const { colors } = useTheme();

  return (
    <View className={`flex-row items-center justify-between px-4 py-3 ${className}`}>
      <View className="flex-row items-center gap-2 flex-1">
        {showBack && (
          <Pressable
            onPress={() => router.back()}
            className="w-9 h-9 rounded-full bg-neutral-100 dark:bg-neutral-800 items-center justify-center mr-1"
            hitSlop={8}
          >
            <Ionicons name="chevron-back" size={20} color={colors.text} />
          </Pressable>
        )}
        <View className="flex-1">
          <UIText variant="h4" className="leading-none">
            {title}
          </UIText>
          {subtitle && (
            <UIText variant="caption" muted className="mt-0.5">
              {subtitle}
            </UIText>
          )}
        </View>
      </View>

      {rightAction && <View className="ml-2">{rightAction}</View>}
    </View>
  );
}
