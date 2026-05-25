import {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { Gesture } from 'react-native-gesture-handler';
import { SpringConfig } from './presets';

export function usePressAnimation() {
  const scale = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  const gesture = Gesture.Tap()
    .onBegin(() => { scale.value = withSpring(0.96, SpringConfig.stiff); })
    .onFinalize(() => { scale.value = withSpring(1, SpringConfig.bouncy); });

  return { animatedStyle, gesture };
}

export function useSwipeGesture(
  onSwipeLeft?: () => void,
  onSwipeRight?: () => void,
  threshold = 80,
) {
  const translateX = useSharedValue(0);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateX: translateX.value }],
  }));

  const gesture = Gesture.Pan()
    .onUpdate((e) => {
      translateX.value = e.translationX;
    })
    .onEnd((e) => {
      if (e.translationX < -threshold && onSwipeLeft) {
        runOnJS(onSwipeLeft)();
      } else if (e.translationX > threshold && onSwipeRight) {
        runOnJS(onSwipeRight)();
      }
      translateX.value = withSpring(0, SpringConfig.gentle);
    });

  return { animatedStyle, gesture };
}

export function useLongPressAnimation(onLongPress?: () => void) {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(1);

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const gesture = Gesture.LongPress()
    .minDuration(400)
    .onBegin(() => {
      scale.value = withSpring(0.94, SpringConfig.stiff);
      opacity.value = withTiming(0.7);
    })
    .onStart(() => {
      if (onLongPress) runOnJS(onLongPress)();
    })
    .onFinalize(() => {
      scale.value = withSpring(1, SpringConfig.bouncy);
      opacity.value = withTiming(1);
    });

  return { animatedStyle, gesture };
}
