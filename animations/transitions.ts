import { useAnimatedStyle, useSharedValue, withTiming, withSpring } from 'react-native-reanimated';
import { TimingConfig, SpringConfig } from './presets';

export function useFadeAnimation(initialValue = 0) {
  const opacity = useSharedValue(initialValue);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
  }));

  const fadeIn = () => { opacity.value = withTiming(1, TimingConfig.default); };
  const fadeOut = () => { opacity.value = withTiming(0, TimingConfig.default); };

  return { opacity, animatedStyle, fadeIn, fadeOut };
}

export function useSlideAnimation(axis: 'x' | 'y' = 'y', distance = 20) {
  const translate = useSharedValue(distance);
  const opacity = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [
      axis === 'y'
        ? { translateY: translate.value }
        : { translateX: translate.value },
    ],
  }));

  const slideIn = () => {
    translate.value = withSpring(0, SpringConfig.gentle);
    opacity.value = withTiming(1, TimingConfig.default);
  };

  const slideOut = () => {
    translate.value = withTiming(distance, TimingConfig.default);
    opacity.value = withTiming(0, TimingConfig.fast);
  };

  return { animatedStyle, slideIn, slideOut };
}

export function useScaleAnimation(initialScale = 0.9) {
  const scale = useSharedValue(initialScale);
  const opacity = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: scale.value }],
  }));

  const scaleIn = () => {
    scale.value = withSpring(1, SpringConfig.bouncy);
    opacity.value = withTiming(1, TimingConfig.default);
  };

  const scaleOut = () => {
    scale.value = withTiming(initialScale, TimingConfig.fast);
    opacity.value = withTiming(0, TimingConfig.fast);
  };

  return { animatedStyle, scaleIn, scaleOut };
}
