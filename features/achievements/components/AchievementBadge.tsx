import React, { useEffect } from 'react';
import { View, Text, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withSequence,
} from 'react-native-reanimated';

interface AchievementBadgeProps {
  emoji: string;
  name: string;
  description: string;
  xpReward: number;
  unlocked: boolean;
  unlockedAt?: string;
  category?: string;
  onPress?: () => void;
  size?: 'sm' | 'md' | 'lg';
}

const CATEGORY_COLORS: Record<string, string> = {
  nutrition: '#F59E0B',
  workout: '#3B82F6',
  streak: '#00FF87',
  distance: '#8B5CF6',
  weight: '#EC4899',
  social: '#06B6D4',
  milestone: '#F97316',
};

function categoryColor(cat: string): string {
  return CATEGORY_COLORS[cat?.toLowerCase()] ?? '#888888';
}

export function AchievementBadge({
  emoji,
  name,
  description,
  xpReward,
  unlocked,
  unlockedAt,
  category = 'milestone',
  onPress,
  size = 'md',
}: AchievementBadgeProps) {
  const scale = useSharedValue(0.8);
  const opacity = useSharedValue(0);
  const color = categoryColor(category);

  useEffect(() => {
    scale.value = withSpring(1, { damping: 12, stiffness: 180 });
    opacity.value = withSpring(1);
  }, []);

  const animStyle = useAnimatedStyle(() => ({
    transform: [{ scale: scale.value }],
    opacity: opacity.value,
  }));

  const emojiSize = size === 'lg' ? 40 : size === 'md' ? 30 : 22;
  const badgeSize = size === 'lg' ? 80 : size === 'md' ? 60 : 44;
  const nameSize = size === 'lg' ? 14 : size === 'md' ? 13 : 11;

  const handlePress = () => {
    scale.value = withSequence(
      withSpring(0.88, { damping: 15, stiffness: 500 }),
      withSpring(1.05, { damping: 10, stiffness: 200 }),
      withSpring(1, { damping: 12, stiffness: 180 }),
    );
    onPress?.();
  };

  return (
    <Pressable onPress={handlePress} style={{ alignItems: 'center', width: badgeSize + 16 }}>
      <Animated.View style={animStyle}>
        <View
          style={{
            width: badgeSize,
            height: badgeSize,
            borderRadius: badgeSize / 2,
            alignItems: 'center',
            justifyContent: 'center',
            backgroundColor: unlocked ? color + '22' : '#1A1A1A',
            borderWidth: 2,
            borderColor: unlocked ? color : '#2A2A2A',
            position: 'relative',
          }}
        >
          <Text style={{ fontSize: emojiSize, opacity: unlocked ? 1 : 0.25 }}>{emoji}</Text>

          {unlocked && (
            <View
              style={{
                position: 'absolute',
                bottom: -2,
                right: -2,
                width: 18,
                height: 18,
                borderRadius: 9,
                backgroundColor: color,
                alignItems: 'center',
                justifyContent: 'center',
              }}
            >
              <Text style={{ fontSize: 10, color: '#000', fontWeight: '700' }}>✓</Text>
            </View>
          )}
        </View>

        <Text
          style={{
            color: unlocked ? '#F5F5F5' : '#555',
            fontSize: nameSize,
            fontWeight: '600',
            textAlign: 'center',
            marginTop: 6,
          }}
          numberOfLines={2}
        >
          {name}
        </Text>

        {size !== 'sm' && (
          <Text
            style={{
              color: unlocked ? color : '#444',
              fontSize: 11,
              textAlign: 'center',
              marginTop: 2,
              fontWeight: '600',
            }}
          >
            +{xpReward} XP
          </Text>
        )}
      </Animated.View>
    </Pressable>
  );
}

// Horizontal card variant for lists
export function AchievementRow({
  emoji,
  name,
  description,
  xpReward,
  unlocked,
  unlockedAt,
  category = 'milestone',
}: AchievementBadgeProps) {
  const color = categoryColor(category);

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#1A1A1A',
        borderRadius: 12,
        padding: 12,
        marginBottom: 8,
        borderWidth: 1,
        borderColor: unlocked ? color + '44' : '#252525',
      }}
    >
      <View
        style={{
          width: 48,
          height: 48,
          borderRadius: 24,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: unlocked ? color + '22' : '#252525',
          marginRight: 12,
        }}
      >
        <Text style={{ fontSize: 26, opacity: unlocked ? 1 : 0.3 }}>{emoji}</Text>
      </View>

      <View style={{ flex: 1 }}>
        <Text style={{ color: unlocked ? '#F5F5F5' : '#666', fontSize: 14, fontWeight: '600' }}>
          {name}
        </Text>
        <Text style={{ color: '#888', fontSize: 12, marginTop: 2 }} numberOfLines={1}>
          {description}
        </Text>
        {unlockedAt && (
          <Text style={{ color: '#555', fontSize: 11, marginTop: 2 }}>
            {new Date(unlockedAt).toLocaleDateString()}
          </Text>
        )}
      </View>

      <View style={{ alignItems: 'flex-end' }}>
        <Text style={{ color: unlocked ? color : '#444', fontSize: 13, fontWeight: '700' }}>
          +{xpReward}
        </Text>
        <Text style={{ color: '#555', fontSize: 11 }}>XP</Text>
      </View>
    </View>
  );
}
