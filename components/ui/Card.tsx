import React from 'react';
import { Pressable, View, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { C, clayCard, clayShadow } from '@/constants/clay';

interface CardProps {
  children: React.ReactNode;
  onPress?: () => void;
  className?: string;
  padding?: boolean;
  accentColor?: string;
  shadowSize?: 'xs' | 'sm' | 'md' | 'lg' | 'xl';
  style?: object;
  elevated?: boolean;
}

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Card({
  children,
  onPress,
  className = '',
  padding = true,
  accentColor = C.purple,
  shadowSize = 'md',
  style,
  elevated = false,
}: CardProps) {
  const scale = useSharedValue(1);
  const translateY = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateY: translateY.value }],
  }));

  const cardStyle = [
    {
      backgroundColor: elevated ? C.surface3 : C.surface2,
      borderRadius: 24,
      borderTopWidth: 1.5,
      borderTopColor: 'rgba(255,255,255,0.16)',
      borderLeftWidth: 1,
      borderLeftColor: 'rgba(255,255,255,0.10)',
      borderBottomWidth: 1.5,
      borderBottomColor: 'rgba(0,0,0,0.30)',
      borderRightWidth: 1,
      borderRightColor: 'rgba(0,0,0,0.20)',
      ...clayShadow(accentColor, shadowSize),
    },
    padding && { padding: 16 },
    style,
  ];

  if (onPress) {
    return (
      <AnimatedPressable
        onPress={onPress}
        onPressIn={() => {
          scale.value = withSpring(0.97, { damping: 20, stiffness: 350 });
          translateY.value = withSpring(2, { damping: 20, stiffness: 350 });
        }}
        onPressOut={() => {
          scale.value = withSpring(1, { damping: 14, stiffness: 200 });
          translateY.value = withSpring(0, { damping: 14, stiffness: 200 });
        }}
        style={[animatedStyle, ...cardStyle]}
      >
        {children}
      </AnimatedPressable>
    );
  }

  return <View style={cardStyle}>{children}</View>;
}
