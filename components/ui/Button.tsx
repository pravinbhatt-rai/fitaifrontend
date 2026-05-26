import React from 'react';
import { Pressable, ActivityIndicator, View, StyleSheet } from 'react-native';
import Animated, { useSharedValue, useAnimatedStyle, withSpring } from 'react-native-reanimated';
import { UIText } from './Text';
import { C, clayShadow } from '@/constants/clay';

type Variant = 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger' | 'success';
type Size = 'sm' | 'md' | 'lg';

interface ButtonProps {
  title: string;
  onPress?: () => void;
  variant?: Variant;
  size?: Size;
  loading?: boolean;
  disabled?: boolean;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  fullWidth?: boolean;
  className?: string;
  accentColor?: string;
}

const variantConfig: Record<Variant, { bg: string; text: string; shadow: string }> = {
  primary:   { bg: C.violet,   text: '#fff',         shadow: C.violet   },
  success:   { bg: C.emerald,  text: '#fff',         shadow: C.emerald  },
  danger:    { bg: C.rose,     text: '#fff',         shadow: C.rose     },
  secondary: { bg: C.surface3, text: C.textPrimary,  shadow: C.purple   },
  outline:   { bg: 'transparent', text: C.violet,    shadow: C.violet   },
  ghost:     { bg: 'transparent', text: C.textSecondary, shadow: 'transparent' },
};

const sizeConfig: Record<Size, { height: number; px: number; fontSize: number; radius: number }> = {
  sm: { height: 40,  px: 16, fontSize: 14, radius: 16 },
  md: { height: 52,  px: 24, fontSize: 16, radius: 20 },
  lg: { height: 60,  px: 32, fontSize: 18, radius: 22 },
};

const AnimatedPressable = Animated.createAnimatedComponent(Pressable);

export function Button({
  title,
  onPress,
  variant = 'primary',
  size = 'md',
  loading = false,
  disabled = false,
  leftIcon,
  rightIcon,
  fullWidth = false,
  className = '',
  accentColor,
}: ButtonProps) {
  const scale = useSharedValue(1);
  const translateY = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }, { translateY: translateY.value }],
  }));

  const isDisabled = disabled || loading;
  const cfg = variantConfig[variant];
  const sz = sizeConfig[size];
  const accent = accentColor ?? cfg.shadow;

  const isOutline = variant === 'outline';
  const isGhost = variant === 'ghost';
  const isTransparent = isOutline || isGhost;

  return (
    <AnimatedPressable
      onPress={onPress}
      onPressIn={() => {
        scale.value = withSpring(0.96, { damping: 18, stiffness: 400 });
        translateY.value = withSpring(2, { damping: 18, stiffness: 400 });
      }}
      onPressOut={() => {
        scale.value = withSpring(1, { damping: 12, stiffness: 200 });
        translateY.value = withSpring(0, { damping: 12, stiffness: 200 });
      }}
      disabled={isDisabled}
      style={[
        animatedStyle,
        {
          height: sz.height,
          paddingHorizontal: sz.px,
          borderRadius: sz.radius,
          backgroundColor: cfg.bg,
          flexDirection: 'row',
          alignItems: 'center',
          justifyContent: 'center',
          alignSelf: fullWidth ? undefined : 'flex-start',
          width: fullWidth ? '100%' : undefined,
          opacity: isDisabled ? 0.5 : 1,
        },
        !isTransparent && {
          borderTopWidth: 1.5,
          borderTopColor: 'rgba(255,255,255,0.22)',
          borderLeftWidth: 1,
          borderLeftColor: 'rgba(255,255,255,0.12)',
          borderBottomWidth: 2.5,
          borderBottomColor: 'rgba(0,0,0,0.35)',
          borderRightWidth: 1,
          borderRightColor: 'rgba(0,0,0,0.2)',
          ...(!isDisabled ? clayShadow(accent, 'sm') : {}),
        },
        isOutline && {
          borderWidth: 1.5,
          borderColor: accent,
          ...clayShadow(accent, 'xs'),
        },
      ]}
    >
      {loading ? (
        <ActivityIndicator size="small" color={isTransparent ? accent : '#fff'} />
      ) : (
        <>
          {leftIcon && <View style={{ marginRight: 8 }}>{leftIcon}</View>}
          <UIText
            style={{
              fontSize: sz.fontSize,
              fontWeight: '600',
              color: cfg.text,
              letterSpacing: 0.2,
            }}
          >
            {title}
          </UIText>
          {rightIcon && <View style={{ marginLeft: 8 }}>{rightIcon}</View>}
        </>
      )}
    </AnimatedPressable>
  );
}
