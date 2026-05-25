import {
  withSpring,
  withTiming,
  withSequence,
  withDelay,
  Easing,
  type WithSpringConfig,
  type WithTimingConfig,
} from 'react-native-reanimated';

export const SpringConfig: Record<string, WithSpringConfig> = {
  default: { damping: 15, stiffness: 150, mass: 1 },
  bouncy: { damping: 10, stiffness: 200, mass: 0.8 },
  gentle: { damping: 20, stiffness: 100, mass: 1 },
  stiff: { damping: 25, stiffness: 300, mass: 1 },
  slow: { damping: 30, stiffness: 80, mass: 1.5 },
};

export const TimingConfig: Record<string, WithTimingConfig> = {
  fast: { duration: 150, easing: Easing.out(Easing.ease) },
  default: { duration: 250, easing: Easing.out(Easing.ease) },
  slow: { duration: 400, easing: Easing.out(Easing.ease) },
  linear: { duration: 300, easing: Easing.linear },
};

export const spring = (toValue: number, config = SpringConfig.default) =>
  withSpring(toValue, config);

export const timing = (toValue: number, config = TimingConfig.default) =>
  withTiming(toValue, config);

export const fadeIn = (delay = 0) =>
  delay > 0
    ? withDelay(delay, withTiming(1, TimingConfig.default))
    : withTiming(1, TimingConfig.default);

export const fadeOut = (delay = 0) =>
  delay > 0
    ? withDelay(delay, withTiming(0, TimingConfig.default))
    : withTiming(0, TimingConfig.default);

export const pulse = () =>
  withSequence(
    withTiming(1.05, { duration: 150 }),
    withTiming(1, { duration: 150 }),
  );

export const shake = () =>
  withSequence(
    withTiming(-8, { duration: 60 }),
    withTiming(8, { duration: 60 }),
    withTiming(-6, { duration: 60 }),
    withTiming(6, { duration: 60 }),
    withTiming(0, { duration: 60 }),
  );
