import React from 'react';
import { View, Pressable, ScrollView } from 'react-native';
import { useRouter } from 'expo-router';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
} from 'react-native-reanimated';
import { UIText } from '@/components/ui/Text';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { useOnboardingStore } from '@/store/onboarding.store';
import type { Goal } from '@/types/user';

const GOALS: { value: Goal; label: string; description: string; emoji: string }[] = [
  {
    value: 'lose_weight',
    label: 'Lose Weight',
    description: 'Burn fat with cardio-focused plans and calorie deficit guidance',
    emoji: '🔥',
  },
  {
    value: 'build_muscle',
    label: 'Build Muscle',
    description: 'Progressive overload workouts and high-protein nutrition plans',
    emoji: '💪',
  },
  {
    value: 'stay_fit',
    label: 'Stay Fit',
    description: 'Balanced training to maintain your current fitness level',
    emoji: '⚡',
  },
  {
    value: 'improve_health',
    label: 'Improve Health',
    description: 'Holistic wellness with sleep, stress, and nutrition tracking',
    emoji: '❤️',
  },
];

function GoalCard({
  goal,
  selected,
  onPress,
}: {
  goal: (typeof GOALS)[number];
  selected: boolean;
  onPress: () => void;
}) {
  const scale = useSharedValue(1);
  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
  }));

  return (
    <Animated.View style={animatedStyle}>
      <Pressable
        onPress={() => {
          scale.value = withSpring(0.96, { damping: 20, stiffness: 400 }, () => {
            scale.value = withSpring(1, { damping: 15, stiffness: 200 });
          });
          onPress();
        }}
        className="rounded-2xl p-5 mb-4"
        style={{
          backgroundColor: selected ? '#00FF871A' : '#161616',
          borderWidth: 1.5,
          borderColor: selected ? '#00FF87' : '#2A2A2A',
        }}
      >
        <View className="flex-row items-center gap-4">
          <View
            className="items-center justify-center rounded-xl"
            style={{ width: 52, height: 52, backgroundColor: selected ? '#00FF8733' : '#222' }}
          >
            <UIText style={{ fontSize: 26 }}>{goal.emoji}</UIText>
          </View>
          <View className="flex-1">
            <UIText
              variant="h4"
              style={{ color: selected ? '#00FF87' : '#FFFFFF', fontSize: 17, marginBottom: 4 }}
            >
              {goal.label}
            </UIText>
            <UIText variant="caption" style={{ color: '#888', lineHeight: 18 }}>
              {goal.description}
            </UIText>
          </View>
          <View
            className="rounded-full items-center justify-center"
            style={{
              width: 22,
              height: 22,
              borderWidth: 2,
              borderColor: selected ? '#00FF87' : '#444',
              backgroundColor: selected ? '#00FF87' : 'transparent',
            }}
          >
            {selected && <UIText style={{ fontSize: 12, color: '#0A0A0A' }}>✓</UIText>}
          </View>
        </View>
      </Pressable>
    </Animated.View>
  );
}

export default function GoalScreen() {
  const router = useRouter();
  const goal = useOnboardingStore((s) => s.goal);
  const setField = useOnboardingStore((s) => s.setField);

  return (
    <View className="flex-1 px-6 pt-14 pb-8" style={{ backgroundColor: '#0A0A0A' }}>
      <ProgressBar progress={1 / 6} className="mb-8" />

      <UIText variant="caption" style={{ color: '#00FF87', letterSpacing: 2, marginBottom: 8 }}>
        STEP 1 OF 6
      </UIText>
      <UIText variant="h2" style={{ color: '#FFFFFF', marginBottom: 8 }}>
        What's your goal?
      </UIText>
      <UIText variant="body" style={{ color: '#666', marginBottom: 32 }}>
        We'll personalise everything around what you're trying to achieve.
      </UIText>

      <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
        {GOALS.map((g) => (
          <GoalCard
            key={g.value}
            goal={g}
            selected={goal === g.value}
            onPress={() => setField('goal', g.value)}
          />
        ))}
      </ScrollView>

      <Pressable
        onPress={() => goal && router.push('/(onboarding)/metrics')}
        className="w-full items-center justify-center rounded-2xl py-4 mt-4"
        style={{
          backgroundColor: goal ? '#00FF87' : '#1A1A1A',
          borderWidth: goal ? 0 : 1,
          borderColor: '#2A2A2A',
        }}
      >
        <UIText
          variant="h4"
          style={{ color: goal ? '#0A0A0A' : '#444', fontSize: 17 }}
        >
          Continue
        </UIText>
      </Pressable>
    </View>
  );
}
