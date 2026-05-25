import React from 'react';
import { Pressable, View } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';

interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  className?: string;
  padding?: boolean;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Card({ children, onPress, className = '', padding = true }: CardProps) {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  if (onPress) {
    return (
      <AnimatedPressable
        onPress={onPress}
        onPressIn={() => { scale.value = withSpring(0.98, { damping: 20, stiffness: 300 }); }}
        onPressOut={() => { scale.value = withSpring(1, { damping: 15, stiffness: 200 }); }}
        style={animatedStyle}
        className={[
          'rounded-2xl bg-white dark:bg-neutral-800 border border-neutral-100 dark:border-neutral-700',
          padding ? 'p-4' : '',
          className,
        ].join(' ')}
      >
        {children}
      </AnimatedPressable>
    );
  }

  return (
    <View
      className={[
        'rounded-2xl bg-white dark:bg-neutral-800 border border-neutral-100 dark:border-neutral-700',
        padding ? 'p-4' : '',
        className,
      ].join(' ')}
    >
      {children}
    </View>
  );
}
