import React, { useEffect } from 'react';
import { View } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { C } from '@/constants/clay';

interface ProgressBarProps {
  progress: number;
  color?: string;
  height?: number;
  className?: string;
}

export function ProgressBar({ progress, color = C.violet, height = 8, className = '' }: ProgressBarProps) {
  const width = useSharedValue(0);

  useEffect(() => {
    width.value = withSpring(Math.min(1, Math.max(0, progress)), {
      damping: 20,
      stiffness: 120,
      mass: 0.8,
    });
  }, [progress]);

  const animatedStyle = useAnimatedStyle(() => ({
    width: `${width.value * 100}%`,
  }));

  return (
    <View
      style={{
        height,
        width: '100%',
        borderRadius: height,
        backgroundColor: 'rgba(255,255,255,0.08)',
        overflow: 'hidden',
        borderTopWidth: 1,
        borderTopColor: 'rgba(255,255,255,0.1)',
        borderBottomWidth: 1,
        borderBottomColor: 'rgba(0,0,0,0.2)',
      }}
    >
      <Animated.View
        style={[
          animatedStyle,
          {
            height: '100%',
            borderRadius: height,
            backgroundColor: color,
            shadowColor: color,
            shadowOffset: { width: 0, height: 0 },
            shadowOpacity: 0.6,
            shadowRadius: 6,
          },
        ]}
      />
    </View>
  );
}
