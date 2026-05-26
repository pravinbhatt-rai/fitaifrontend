import React, { useEffect } from 'react';
import { View, Pressable, Dimensions } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withDelay,
  withTiming,
  withRepeat,
  withSequence,
  Easing,
} from 'react-native-reanimated';
import { UIText } from '@/components/ui/Text';
import { C, clayShadow } from '@/constants/clay';

const { width } = Dimensions.get('window');

function ClayOrb({ color, size, x, y, delay }: { color: string; size: number; x: number; y: number; delay: number }) {
  const translateY = useSharedValue(0);
  const opacity = useSharedValue(0);

  useEffect(() => {
    opacity.value = withDelay(delay, withTiming(1, { duration: 800 }));
    translateY.value = withDelay(
      delay,
      withRepeat(
        withSequence(
          withTiming(-12, { duration: 2800, easing: Easing.inOut(Easing.sin) }),
          withTiming(0, { duration: 2800, easing: Easing.inOut(Easing.sin) }),
        ),
        -1,
        false,
      ),
    );
  }, []);

  const style = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ translateY: translateY.value }],
  }));

  return (
    <Animated.View
      style={[
        style,
        {
          position: 'absolute',
          left: x,
          top: y,
          width: size,
          height: size,
          borderRadius: size / 2,
          backgroundColor: color,
          opacity: 0.18,
          ...clayShadow(color, 'lg'),
        },
      ]}
    />
  );
}

export default function WelcomeScreen() {
  const router = useRouter();

  const logoOpacity   = useSharedValue(0);
  const logoY         = useSharedValue(40);
  const taglineOpacity = useSharedValue(0);
  const taglineY      = useSharedValue(24);
  const subtitleOpacity = useSharedValue(0);
  const btnOpacity    = useSharedValue(0);
  const btnY          = useSharedValue(24);
  const logoScale     = useSharedValue(0.7);
  const btnScale      = useSharedValue(1);

  useEffect(() => {
    logoOpacity.value  = withDelay(300,  withTiming(1, { duration: 700 }));
    logoScale.value    = withDelay(300,  withSpring(1, { damping: 14, stiffness: 100 }));
    logoY.value        = withDelay(300,  withSpring(0, { damping: 16, stiffness: 120 }));

    taglineOpacity.value = withDelay(700,  withTiming(1, { duration: 600 }));
    taglineY.value       = withDelay(700,  withSpring(0, { damping: 16, stiffness: 120 }));

    subtitleOpacity.value = withDelay(1000, withTiming(1, { duration: 600 }));

    btnOpacity.value   = withDelay(1300, withTiming(1, { duration: 500 }));
    btnY.value         = withDelay(1300, withSpring(0, { damping: 16, stiffness: 120 }));
  }, []);

  const logoStyle = useAnimatedStyle(() => ({
    opacity: logoOpacity.value,
    transform: [{ translateY: logoY.value }, { scale: logoScale.value }],
  }));

  const taglineStyle = useAnimatedStyle(() => ({
    opacity: taglineOpacity.value,
    transform: [{ translateY: taglineY.value }],
  }));

  const subtitleStyle = useAnimatedStyle(() => ({ opacity: subtitleOpacity.value }));

  const btnContainerStyle = useAnimatedStyle(() => ({
    opacity: btnOpacity.value,
    transform: [{ translateY: btnY.value }],
  }));

  const btnAnimStyle = useAnimatedStyle(() => ({ transform: [{ scale: btnScale.value }] }));

  return (
    <View style={{ flex: 1, backgroundColor: C.bg, alignItems: 'center', justifyContent: 'space-between', paddingHorizontal: 28, paddingBottom: 48, paddingTop: 32 }}>

      {/* Background orbs */}
      <ClayOrb color={C.violet}  size={220} x={-60}         y={40}  delay={400} />
      <ClayOrb color={C.emerald} size={160} x={width - 100} y={200} delay={600} />
      <ClayOrb color={C.pink}    size={120} x={width - 80}  y={520} delay={800} />
      <ClayOrb color={C.blue}    size={100} x={-30}         y={560} delay={500} />

      {/* Logo */}
      <Animated.View style={[logoStyle, { alignItems: 'center', marginTop: 60 }]}>
        <View
          style={{
            width: 100,
            height: 100,
            borderRadius: 32,
            backgroundColor: C.violet,
            alignItems: 'center',
            justifyContent: 'center',
            marginBottom: 20,
            borderTopWidth: 2,
            borderTopColor: 'rgba(255,255,255,0.3)',
            borderLeftWidth: 1.5,
            borderLeftColor: 'rgba(255,255,255,0.18)',
            borderBottomWidth: 3,
            borderBottomColor: 'rgba(0,0,0,0.35)',
            borderRightWidth: 1.5,
            borderRightColor: 'rgba(0,0,0,0.2)',
            ...clayShadow(C.violet, 'xl'),
          }}
        >
          <UIText style={{ fontSize: 52 }}>⚡</UIText>
        </View>
        <UIText
          style={{
            fontSize: 52,
            fontWeight: '800',
            color: C.textPrimary,
            letterSpacing: -2,
          }}
        >
          FitAI
        </UIText>
      </Animated.View>

      {/* Tagline */}
      <Animated.View style={[taglineStyle, { alignItems: 'center' }]}>
        <UIText
          style={{
            fontSize: 28,
            fontWeight: '700',
            color: C.textPrimary,
            textAlign: 'center',
            lineHeight: 38,
            letterSpacing: -0.5,
          }}
        >
          Your AI-powered{'\n'}personal trainer
        </UIText>
        <Animated.View style={subtitleStyle}>
          <UIText
            style={{
              fontSize: 15,
              color: C.textSecondary,
              textAlign: 'center',
              marginTop: 14,
              lineHeight: 24,
            }}
          >
            Personalised workouts, nutrition tracking,{'\n'}and real-time AI coaching — all offline.
          </UIText>
        </Animated.View>

        {/* Feature pills */}
        <Animated.View style={[subtitleStyle, { flexDirection: 'row', gap: 10, marginTop: 24, flexWrap: 'wrap', justifyContent: 'center' }]}>
          {['🏋️ Workouts', '🥗 Nutrition', '🗺️ Territory', '🤖 AI Coach'].map((pill) => (
            <View
              key={pill}
              style={{
                paddingHorizontal: 14,
                paddingVertical: 8,
                borderRadius: 20,
                backgroundColor: C.surface2,
                borderTopWidth: 1,
                borderTopColor: 'rgba(255,255,255,0.16)',
                borderBottomWidth: 1.5,
                borderBottomColor: 'rgba(0,0,0,0.3)',
                ...clayShadow(C.purple, 'xs'),
              }}
            >
              <UIText style={{ fontSize: 13, color: C.textSecondary, fontWeight: '600' }}>
                {pill}
              </UIText>
            </View>
          ))}
        </Animated.View>
      </Animated.View>

      {/* CTA */}
      <Animated.View style={[btnContainerStyle, { width: '100%', gap: 14 }]}>
        <Animated.View style={btnAnimStyle}>
          <Pressable
            onPress={() => router.push('/(onboarding)/goal')}
            onPressIn={() => { btnScale.value = withSpring(0.96, { damping: 16, stiffness: 400 }); }}
            onPressOut={() => { btnScale.value = withSpring(1, { damping: 12, stiffness: 200 }); }}
            style={{
              width: '100%',
              height: 60,
              borderRadius: 22,
              backgroundColor: C.violet,
              alignItems: 'center',
              justifyContent: 'center',
              borderTopWidth: 2,
              borderTopColor: 'rgba(255,255,255,0.28)',
              borderLeftWidth: 1.5,
              borderLeftColor: 'rgba(255,255,255,0.16)',
              borderBottomWidth: 3,
              borderBottomColor: 'rgba(0,0,0,0.4)',
              borderRightWidth: 1.5,
              borderRightColor: 'rgba(0,0,0,0.2)',
              ...clayShadow(C.violet, 'lg'),
            }}
          >
            <UIText style={{ fontSize: 18, fontWeight: '700', color: '#fff', letterSpacing: 0.3 }}>
              Get Started  →
            </UIText>
          </Pressable>
        </Animated.View>

        <Pressable
          onPress={() => router.push('/(auth)/login')}
          style={{
            width: '100%',
            height: 52,
            borderRadius: 18,
            backgroundColor: 'transparent',
            alignItems: 'center',
            justifyContent: 'center',
            borderWidth: 1.5,
            borderColor: 'rgba(139,92,246,0.4)',
          }}
        >
          <UIText style={{ fontSize: 16, fontWeight: '600', color: C.violet }}>
            Already have an account? Sign In
          </UIText>
        </Pressable>

        <UIText
          style={{
            fontSize: 12,
            color: C.textMuted,
            textAlign: 'center',
            marginTop: 4,
          }}
        >
          Runs 100% locally · Your data never leaves your phone
        </UIText>
      </Animated.View>
    </View>
  );
}
