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
import type { ActivityLevel } from '@/types/user';

const ACTIVITY_LEVELS: {
  value: ActivityLevel;
  label: string;
  description: string;
  emoji: string;
  detail: string;
}[] = [
  {
    value: 'sedentary',
    label: 'Sedentary',
    description: 'Little to no exercise',
    detail: 'Desk job, mostly sitting throughout the day',
    emoji: '🛋️',
  },
  {
    value: 'light',
    label: 'Lightly Active',
    description: '1–3 days/week of light exercise',
    detail: 'Light walks, casual movement a few times per week',
    emoji: '🚶',
  },
  {
    value: 'moderate',
    label: 'Moderately Active',
    description: '3–5 days/week of moderate exercise',
    detail: 'Regular gym sessions or sports several times per week',
    emoji: '🏃',
  },
  {
    value: 'active',
    label: 'Active',
    description: '6–7 days/week of hard exercise',
    detail: 'Daily workouts, physically demanding job',
    emoji: '💪',
  },
  {
    value: 'very_active',
    label: 'Very Active',
    description: 'Hard exercise twice per day',
    detail: 'Athlete-level training, physically intensive lifestyle',
    emoji: '🔥',
  },
];

function ActivityCard({
  item,
  selected,
  onPress,
}: {
  item: (typeof ACTIVITY_LEVELS)[number];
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
          scale.value = withSpring(0.97, { damping: 20, stiffness: 400 }, () => {
            scale.value = withSpring(1, { damping: 15, stiffness: 200 });
          });
          onPress();
        }}
        className="flex-row items-center rounded-2xl p-4 mb-3"
        style={{
          backgroundColor: selected ? '#00FF871A' : '#161616',
          borderWidth: 1.5,
          borderColor: selected ? '#00FF87' : '#2A2A2A',
        }}
      >
        <View
          className="items-center justify-center rounded-xl mr-4"
          style={{ width: 48, height: 48, backgroundColor: selected ? '#00FF8733' : '#222' }}
        >
          <UIText style={{ fontSize: 22 }}>{item.emoji}</UIText>
        </View>
        <View className="flex-1">
          <UIText
            variant="label"
            style={{ color: selected ? '#00FF87' : '#FFF', fontSize: 15, marginBottom: 2 }}
          >
            {item.label}
          </UIText>
          <UIText variant="caption" style={{ color: '#888' }}>
            {item.description}
          </UIText>
          {selected && (
            <UIText variant="caption" style={{ color: '#00FF8799', marginTop: 2 }}>
              {item.detail}
            </UIText>
          )}
        </View>
        <View
          className="rounded-full items-center justify-center ml-3"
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
      </Pressable>
    </Animated.View>
  );
}

export default function ActivityScreen() {
  const router = useRouter();
  const activity_level = useOnboardingStore((s) => s.activity_level);
  const setField = useOnboardingStore((s) => s.setField);

  return (
    <View className="flex-1 px-6 pt-14 pb-8" style={{ backgroundColor: '#0A0A0A' }}>
      <ProgressBar progress={3 / 6} className="mb-8" />

      <UIText variant="caption" style={{ color: '#00FF87', letterSpacing: 2, marginBottom: 8 }}>
        STEP 3 OF 6
      </UIText>
      <UIText variant="h2" style={{ color: '#FFFFFF', marginBottom: 8 }}>
        Activity level
      </UIText>
      <UIText variant="body" style={{ color: '#666', marginBottom: 28 }}>
        This determines your base calorie needs using the Mifflin-St Jeor equation.
      </UIText>

      <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
        {ACTIVITY_LEVELS.map((item) => (
          <ActivityCard
            key={item.value}
            item={item}
            selected={activity_level === item.value}
            onPress={() => setField('activity_level', item.value)}
          />
        ))}
        <View className="h-4" />
      </ScrollView>

      <Pressable
        onPress={() => activity_level && router.push('/(onboarding)/schedule')}
        className="w-full items-center justify-center rounded-2xl py-4 mt-4"
        style={{
          backgroundColor: activity_level ? '#00FF87' : '#1A1A1A',
          borderWidth: activity_level ? 0 : 1,
          borderColor: '#2A2A2A',
        }}
      >
        <UIText variant="h4" style={{ color: activity_level ? '#0A0A0A' : '#444', fontSize: 17 }}>
          Continue
        </UIText>
      </Pressable>
    </View>
  );
}
