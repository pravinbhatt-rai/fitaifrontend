import React, { useCallback } from 'react';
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
import type { Equipment } from '@/types/user';

const EQUIPMENT_OPTIONS: { value: Equipment; label: string; emoji: string }[] = [
  { value: 'none', label: 'Bodyweight only', emoji: '🤸' },
  { value: 'dumbbells', label: 'Dumbbells', emoji: '🏋️' },
  { value: 'barbell', label: 'Barbell', emoji: '⚖️' },
  { value: 'resistance_bands', label: 'Resistance bands', emoji: '🔗' },
  { value: 'pull_up_bar', label: 'Pull-up bar', emoji: '🏗️' },
  { value: 'full_gym', label: 'Full gym', emoji: '🏟️' },
];

const HOURS = Array.from({ length: 12 }, (_, i) => String(i + 1).padStart(2, '0'));
const MINUTES = ['00', '15', '30', '45'];
const MERIDIEM = ['AM', 'PM'];

function TimeWheel({
  items,
  selected,
  onSelect,
}: {
  items: string[];
  selected: string;
  onSelect: (v: string) => void;
}) {
  return (
    <ScrollView
      showsVerticalScrollIndicator={false}
      style={{ height: 120 }}
      contentContainerStyle={{ paddingVertical: 36 }}
      snapToInterval={40}
      decelerationRate="fast"
    >
      {items.map((item) => (
        <Pressable
          key={item}
          onPress={() => onSelect(item)}
          className="h-10 items-center justify-center"
        >
          <UIText
            style={{
              color: selected === item ? '#00FF87' : '#444',
              fontSize: selected === item ? 22 : 16,
              fontFamily: selected === item ? 'Inter-SemiBold' : 'Inter-Regular',
            }}
          >
            {item}
          </UIText>
        </Pressable>
      ))}
    </ScrollView>
  );
}

function EquipmentChip({
  item,
  selected,
  onPress,
}: {
  item: (typeof EQUIPMENT_OPTIONS)[number];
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
          scale.value = withSpring(0.95, { damping: 20, stiffness: 400 }, () => {
            scale.value = withSpring(1, { damping: 15, stiffness: 200 });
          });
          onPress();
        }}
        className="flex-row items-center rounded-xl px-4 py-3 mr-2 mb-3"
        style={{
          backgroundColor: selected ? '#00FF871A' : '#161616',
          borderWidth: 1.5,
          borderColor: selected ? '#00FF87' : '#2A2A2A',
        }}
      >
        <UIText style={{ fontSize: 16, marginRight: 8 }}>{item.emoji}</UIText>
        <UIText style={{ color: selected ? '#00FF87' : '#888', fontSize: 14 }}>
          {item.label}
        </UIText>
      </Pressable>
    </Animated.View>
  );
}

export default function ScheduleScreen() {
  const router = useRouter();
  const store = useOnboardingStore();

  const [hour, minute, meridiem] = (() => {
    const [h, m] = store.wake_time.split(':').map(Number);
    const hr = h === 0 ? 12 : h > 12 ? h - 12 : h;
    return [String(hr).padStart(2, '0'), String(m).padStart(2, '0'), h < 12 ? 'AM' : 'PM'];
  })();

  const updateWakeTime = useCallback(
    (h: string, m: string, mer: string) => {
      let hourNum = parseInt(h, 10);
      if (mer === 'AM') {
        if (hourNum === 12) hourNum = 0;
      } else {
        if (hourNum !== 12) hourNum += 12;
      }
      store.setField('wake_time', `${String(hourNum).padStart(2, '0')}:${m}`);
    },
    [store],
  );

  return (
    <View className="flex-1 px-6 pt-14 pb-8" style={{ backgroundColor: '#0A0A0A' }}>
      <ProgressBar progress={4 / 6} className="mb-8" />

      <UIText variant="caption" style={{ color: '#00FF87', letterSpacing: 2, marginBottom: 8 }}>
        STEP 4 OF 6
      </UIText>
      <UIText variant="h2" style={{ color: '#FFFFFF', marginBottom: 8 }}>
        Your schedule
      </UIText>
      <UIText variant="body" style={{ color: '#666', marginBottom: 28 }}>
        We'll plan your routine around when you wake up and what equipment you have.
      </UIText>

      <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
        {/* Wake time picker */}
        <UIText variant="label" style={{ color: '#AAA', marginBottom: 12 }}>
          Wake-up time
        </UIText>
        <View
          className="rounded-2xl overflow-hidden mb-8"
          style={{ backgroundColor: '#161616', borderWidth: 1, borderColor: '#2A2A2A' }}
        >
          {/* Center highlight */}
          <View
            style={{
              position: 'absolute',
              top: '50%',
              left: 16,
              right: 16,
              height: 40,
              marginTop: -20,
              backgroundColor: '#00FF8711',
              borderRadius: 10,
              borderWidth: 1,
              borderColor: '#00FF8733',
            }}
          />
          <View className="flex-row justify-around px-4">
            <TimeWheel
              items={HOURS}
              selected={hour}
              onSelect={(h) => updateWakeTime(h, minute, meridiem)}
            />
            <View className="items-center justify-center">
              <UIText style={{ color: '#00FF87', fontSize: 24, fontFamily: 'Inter-Bold' }}>:</UIText>
            </View>
            <TimeWheel
              items={MINUTES}
              selected={minute}
              onSelect={(m) => updateWakeTime(hour, m, meridiem)}
            />
            <TimeWheel
              items={MERIDIEM}
              selected={meridiem}
              onSelect={(mer) => updateWakeTime(hour, minute, mer)}
            />
          </View>
        </View>

        {/* Equipment */}
        <UIText variant="label" style={{ color: '#AAA', marginBottom: 12 }}>
          Available equipment
        </UIText>
        <UIText variant="caption" style={{ color: '#555', marginBottom: 16 }}>
          Select all that apply
        </UIText>
        <View className="flex-row flex-wrap">
          {EQUIPMENT_OPTIONS.map((item) => (
            <EquipmentChip
              key={item.value}
              item={item}
              selected={store.equipment.includes(item.value)}
              onPress={() => store.toggleEquipment(item.value)}
            />
          ))}
        </View>
        <View className="h-8" />
      </ScrollView>

      <Pressable
        onPress={() => router.push('/(onboarding)/account')}
        className="w-full items-center justify-center rounded-2xl py-4 mt-4"
        style={{ backgroundColor: '#00FF87' }}
      >
        <UIText variant="h4" style={{ color: '#0A0A0A', fontSize: 17 }}>
          Continue
        </UIText>
      </Pressable>
    </View>
  );
}
