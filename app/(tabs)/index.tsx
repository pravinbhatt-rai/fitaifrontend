import React, { useState, useCallback } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  Modal,
  TouchableOpacity,
} from 'react-native';
import { useRouter } from 'expo-router';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  withRepeat,
  useAnimatedProps,
  FadeInDown,
  FadeInUp,
} from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { UIText } from '@/components/ui/Text';
import { useAuth } from '@/hooks/useAuth';
import { useHealthSummary } from '@/services/healthService';
import { useNutritionToday, useLogWater } from '@/services/nutritionService';
import { useRecentAchievements, useMyRank } from '@/services/achievementService';
import { AddFoodModal } from '@/features/nutrition/components/AddFoodModal';

const ACCENT = '#00FF87';

// ── Health Score Ring ─────────────────────────────────────────────────────────

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

function HealthScoreRing({ score, grade }: { score: number; grade: string }) {
  const size = 140;
  const strokeWidth = 10;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const ringColor =
    score >= 80 ? ACCENT : score >= 60 ? '#F59E0B' : '#EF4444';

  const progress = useSharedValue(0);
  React.useEffect(() => {
    progress.value = withTiming(score / 100, { duration: 1000 });
  }, [score]);

  const animatedProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - progress.value),
  }));

  return (
    <View className="items-center justify-center" style={{ width: size, height: size }}>
      <Svg width={size} height={size} style={{ position: 'absolute' }}>
        {/* Track */}
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke="#1F1F1F"
          strokeWidth={strokeWidth}
          fill="none"
        />
        {/* Progress */}
        <AnimatedCircle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={ringColor}
          strokeWidth={strokeWidth}
          fill="none"
          strokeDasharray={circumference}
          animatedProps={animatedProps}
          strokeLinecap="round"
          transform={`rotate(-90 ${size / 2} ${size / 2})`}
        />
      </Svg>
      <View className="items-center">
        <UIText style={{ color: '#FFF', fontSize: 30, fontFamily: 'Inter-Bold' }}>
          {Math.round(score)}
        </UIText>
        <UIText style={{ color: ringColor, fontSize: 14, fontFamily: 'Inter-SemiBold' }}>
          {grade}
        </UIText>
      </View>
    </View>
  );
}

// ── Macro Progress Bar ────────────────────────────────────────────────────────

function MacroBar({
  label,
  current,
  goal,
  unit,
  color,
  delay,
}: {
  label: string;
  current: number;
  goal: number;
  unit: string;
  color: string;
  delay: number;
}) {
  const pct = goal > 0 ? Math.min(current / goal, 1) : 0;
  const width = useSharedValue(0);

  React.useEffect(() => {
    width.value = withTiming(pct, { duration: 800 + delay });
  }, [pct]);

  const barStyle = useAnimatedStyle(() => ({
    width: `${width.value * 100}%`,
  }));

  return (
    <View className="mb-3">
      <View className="flex-row justify-between mb-1">
        <UIText variant="caption" style={{ color: '#888' }}>
          {label}
        </UIText>
        <UIText variant="caption" style={{ color: '#CCC' }}>
          {Math.round(current)}
          {unit} / {Math.round(goal)}
          {unit}
        </UIText>
      </View>
      <View
        className="w-full rounded-full overflow-hidden"
        style={{ height: 6, backgroundColor: '#1F1F1F' }}
      >
        <Animated.View
          style={[barStyle, { height: 6, borderRadius: 3, backgroundColor: color }]}
        />
      </View>
    </View>
  );
}

// ── Streak Badge ──────────────────────────────────────────────────────────────

const STREAK_META: Record<string, { emoji: string; label: string }> = {
  nutrition: { emoji: '🥗', label: 'Nutrition' },
  workout: { emoji: '💪', label: 'Workout' },
  jog: { emoji: '🏃', label: 'Jogging' },
  app_open: { emoji: '📱', label: 'Daily Login' },
  water: { emoji: '💧', label: 'Hydration' },
};

function StreakBadge({ type, days }: { type: string; days: number }) {
  const pulse = useSharedValue(1);
  React.useEffect(() => {
    if (days >= 7) {
      pulse.value = withRepeat(withSpring(1.05, { damping: 8 }), -1, true);
    }
  }, [days]);
  const pulseStyle = useAnimatedStyle(() => ({ transform: [{ scale: pulse.value }] }));
  const meta = STREAK_META[type] ?? { emoji: '🔥', label: type };

  return (
    <Animated.View
      style={pulseStyle}
      className="items-center rounded-2xl px-4 py-3 mr-3"
      {...{ style: [pulseStyle, { backgroundColor: '#1A1A1A', borderWidth: 1, borderColor: days >= 7 ? ACCENT + '44' : '#2A2A2A' }] }}
    >
      <UIText style={{ fontSize: 24 }}>{meta.emoji}</UIText>
      <UIText style={{ color: days >= 7 ? ACCENT : '#FFF', fontSize: 18, fontFamily: 'Inter-Bold' }}>
        {days}
      </UIText>
      <UIText variant="caption" style={{ color: '#666' }}>
        {meta.label}
      </UIText>
    </Animated.View>
  );
}

// ── Quick Action Button ───────────────────────────────────────────────────────

function QuickAction({
  emoji,
  label,
  color,
  onPress,
}: {
  emoji: string;
  label: string;
  color: string;
  onPress: () => void;
}) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Pressable
      onPress={() => {
        scale.value = withSpring(0.9, { damping: 15, stiffness: 400 }, () => {
          scale.value = withSpring(1, { damping: 12 });
        });
        onPress();
      }}
      className="flex-1 items-center"
    >
      <Animated.View
        style={[animStyle, { backgroundColor: color + '22', borderColor: color + '44', borderWidth: 1 }]}
        className="w-14 h-14 rounded-2xl items-center justify-center mb-2"
      >
        <UIText style={{ fontSize: 26 }}>{emoji}</UIText>
      </Animated.View>
      <UIText variant="caption" style={{ color: '#888', textAlign: 'center' }}>
        {label}
      </UIText>
    </Pressable>
  );
}

// ── Water Quick Sheet ─────────────────────────────────────────────────────────

function WaterSheet({
  visible,
  onClose,
}: {
  visible: boolean;
  onClose: () => void;
}) {
  const logWater = useLogWater();
  const AMOUNTS = [250, 500, 750, 1000];

  return (
    <Modal visible={visible} transparent animationType="slide" onRequestClose={onClose}>
      <Pressable className="flex-1" style={{ backgroundColor: 'rgba(0,0,0,0.6)' }} onPress={onClose} />
      <View
        className="rounded-t-3xl p-6"
        style={{ backgroundColor: '#0F0F0F', borderTopWidth: 1, borderTopColor: '#1F1F1F' }}
      >
        <UIText variant="h4" style={{ color: '#FFF', marginBottom: 20 }}>
          💧 Log Water
        </UIText>
        <View className="flex-row gap-3 flex-wrap">
          {AMOUNTS.map((ml) => (
            <Pressable
              key={ml}
              onPress={() => {
                logWater.mutate(ml, { onSuccess: onClose });
              }}
              className="flex-1 items-center rounded-2xl py-4"
              style={{ backgroundColor: '#1A1A1A', borderWidth: 1, borderColor: '#2A2A2A', minWidth: '40%' }}
            >
              <UIText style={{ color: '#3B82F6', fontSize: 22, fontFamily: 'Inter-Bold' }}>
                {ml}ml
              </UIText>
              <UIText variant="caption" style={{ color: '#666', marginTop: 2 }}>
                {ml / 250} glass{ml > 250 ? 'es' : ''}
              </UIText>
            </Pressable>
          ))}
        </View>
        <Pressable onPress={onClose} className="mt-4 items-center py-3">
          <UIText style={{ color: '#555' }}>Cancel</UIText>
        </Pressable>
      </View>
    </Modal>
  );
}

// ── Skeleton ──────────────────────────────────────────────────────────────────

function Skeleton({ w, h, className = '' }: { w?: number | string; h: number; className?: string }) {
  const opacity = useSharedValue(0.4);
  React.useEffect(() => {
    opacity.value = withRepeat(withTiming(0.9, { duration: 800 }), -1, true);
  }, []);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return (
    <Animated.View
      style={[style, { width: w, height: h, borderRadius: 8, backgroundColor: '#1F1F1F' }]}
      className={className}
    />
  );
}

// ── Main Screen ───────────────────────────────────────────────────────────────

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [showAddFood, setShowAddFood] = useState(false);
  const [showWater, setShowWater] = useState(false);

  const { data: health, isLoading: healthLoading } = useHealthSummary();
  const { data: nutrition, isLoading: nutritionLoading } = useNutritionToday();
  const { data: recent } = useRecentAchievements();
  const { data: rank } = useMyRank();

  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';
  const name = user?.name?.split(' ')[0] ?? 'there';

  const activeStreaks = health?.active_streaks
    ? Object.entries(health.active_streaks).filter(([, v]) => v.current_streak > 0)
    : [];

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: '#0A0A0A' }}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 24 }}
      >
        {/* Header */}
        <Animated.View entering={FadeInDown.delay(0).springify()} className="flex-row items-center justify-between mt-4 mb-6">
          <View>
            <UIText style={{ color: '#888', fontSize: 13, marginBottom: 2 }}>
              {greeting}
            </UIText>
            <UIText variant="h3" style={{ color: '#FFF' }}>
              {name} 👋
            </UIText>
          </View>
          <View className="flex-row items-center gap-3">
            {rank && (
              <View
                className="flex-row items-center rounded-full px-3 py-1.5"
                style={{ backgroundColor: ACCENT + '22', borderWidth: 1, borderColor: ACCENT + '44' }}
              >
                <UIText style={{ color: ACCENT, fontSize: 13, fontFamily: 'Inter-SemiBold' }}>
                  ⚡ {rank.xp} XP
                </UIText>
              </View>
            )}
            <Pressable
              className="w-10 h-10 rounded-full items-center justify-center"
              style={{ backgroundColor: '#1A1A1A' }}
            >
              <Ionicons name="notifications-outline" size={20} color="#666" />
            </Pressable>
          </View>
        </Animated.View>

        {/* Health Score + Nutrition */}
        <Animated.View entering={FadeInDown.delay(60).springify()} className="flex-row gap-4 mb-6">
          {/* Score ring */}
          <View
            className="items-center justify-center rounded-3xl p-4"
            style={{ backgroundColor: '#111', borderWidth: 1, borderColor: '#1F1F1F' }}
          >
            {healthLoading || !health?.today_score ? (
              <View style={{ width: 140, height: 140, alignItems: 'center', justifyContent: 'center' }}>
                <Skeleton w={120} h={120} className="rounded-full" />
              </View>
            ) : (
              <HealthScoreRing
                score={health.today_score.total}
                grade={health.today_score.grade}
              />
            )}
            <UIText variant="caption" style={{ color: '#555', marginTop: 6 }}>
              Health Score
            </UIText>
          </View>

          {/* Macros */}
          <View className="flex-1">
            <UIText variant="label" style={{ color: '#888', marginBottom: 12 }}>
              Today's Nutrition
            </UIText>
            {nutritionLoading || !nutrition ? (
              <>
                <Skeleton h={14} className="mb-3 rounded" />
                <Skeleton h={14} className="mb-3 rounded" />
                <Skeleton h={14} className="mb-3 rounded" />
                <Skeleton h={14} className="mb-1 rounded" />
              </>
            ) : (
              <>
                <MacroBar label="Calories" current={nutrition.totals.calories} goal={nutrition.goals.calories} unit="kcal" color="#F97316" delay={0} />
                <MacroBar label="Protein" current={nutrition.totals.protein_g} goal={nutrition.goals.protein_g} unit="g" color="#3B82F6" delay={100} />
                <MacroBar label="Carbs" current={nutrition.totals.carbs_g} goal={nutrition.goals.carbs_g} unit="g" color="#EAB308" delay={200} />
                <MacroBar label="Fat" current={nutrition.totals.fat_g} goal={nutrition.goals.fat_g} unit="g" color="#EC4899" delay={300} />
              </>
            )}
          </View>
        </Animated.View>

        {/* Active Streaks */}
        {activeStreaks.length > 0 && (
          <Animated.View entering={FadeInDown.delay(120).springify()} className="mb-6">
            <UIText variant="label" style={{ color: '#888', marginBottom: 12 }}>
              Active Streaks 🔥
            </UIText>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {activeStreaks.map(([type, info]) => (
                <StreakBadge key={type} type={type} days={info.current_streak} />
              ))}
            </ScrollView>
          </Animated.View>
        )}

        {/* Quick Actions */}
        <Animated.View entering={FadeInDown.delay(180).springify()} className="mb-6">
          <UIText variant="label" style={{ color: '#888', marginBottom: 12 }}>
            Quick Actions
          </UIText>
          <View className="flex-row gap-2">
            <QuickAction emoji="📸" label="Log Meal" color="#F97316" onPress={() => setShowAddFood(true)} />
            <QuickAction emoji="💧" label="Log Water" color="#3B82F6" onPress={() => setShowWater(true)} />
            <QuickAction emoji="💪" label="Workout" color={ACCENT} onPress={() => router.push('/(tabs)/workout')} />
            <QuickAction emoji="🤖" label="Ask AI" color="#A855F7" onPress={() => router.push('/(tabs)/chat')} />
          </View>
        </Animated.View>

        {/* Water Today */}
        {health && (
          <Animated.View entering={FadeInDown.delay(240).springify()} className="mb-6">
            <View
              className="rounded-2xl p-4"
              style={{ backgroundColor: '#0D1B2A', borderWidth: 1, borderColor: '#1A3A5C' }}
            >
              <View className="flex-row items-center justify-between mb-3">
                <UIText variant="label" style={{ color: '#93C5FD' }}>
                  💧 Hydration
                </UIText>
                <UIText variant="caption" style={{ color: '#3B82F6' }}>
                  {health.water_today.pct}%
                </UIText>
              </View>
              <View
                className="w-full rounded-full overflow-hidden mb-2"
                style={{ height: 8, backgroundColor: '#1F1F1F' }}
              >
                <View
                  style={{
                    height: 8,
                    width: `${health.water_today.pct}%`,
                    backgroundColor: '#3B82F6',
                    borderRadius: 4,
                  }}
                />
              </View>
              <UIText variant="caption" style={{ color: '#666' }}>
                {health.water_today.total_ml}ml / {health.water_today.goal_ml}ml
              </UIText>
            </View>
          </Animated.View>
        )}

        {/* Activity Today — calories burned */}
        {health?.activity_today && (health.activity_today.total_calories_burned > 0 || health.activity_today.workout.sessions > 0 || health.activity_today.jog.sessions > 0) && (
          <Animated.View entering={FadeInDown.delay(270).springify()} className="mb-6">
            <UIText variant="label" style={{ color: '#888', marginBottom: 12 }}>
              Activity Today 🔥
            </UIText>
            <View className="flex-row gap-3">
              {/* Total burned */}
              <View
                className="flex-1 rounded-2xl p-4 items-center"
                style={{ backgroundColor: '#1A0A0A', borderWidth: 1, borderColor: '#F97316' + '44' }}
              >
                <UIText style={{ color: '#F97316', fontSize: 22, fontFamily: 'Inter-Bold' }}>
                  {Math.round(health.activity_today.total_calories_burned)}
                </UIText>
                <UIText variant="caption" style={{ color: '#888', marginTop: 2 }}>kcal burned</UIText>
              </View>

              {/* Workouts */}
              <View
                className="flex-1 rounded-2xl p-4 items-center"
                style={{ backgroundColor: '#0F1F0F', borderWidth: 1, borderColor: ACCENT + '44' }}
              >
                <UIText style={{ color: ACCENT, fontSize: 22, fontFamily: 'Inter-Bold' }}>
                  {health.activity_today.workout.sessions}
                </UIText>
                <UIText variant="caption" style={{ color: '#888', marginTop: 2 }}>
                  workout{health.activity_today.workout.sessions !== 1 ? 's' : ''}
                </UIText>
              </View>

              {/* Jog distance */}
              <View
                className="flex-1 rounded-2xl p-4 items-center"
                style={{ backgroundColor: '#0A0A1A', borderWidth: 1, borderColor: '#A855F7' + '44' }}
              >
                <UIText style={{ color: '#A855F7', fontSize: 22, fontFamily: 'Inter-Bold' }}>
                  {health.activity_today.jog.distance_km > 0
                    ? health.activity_today.jog.distance_km.toFixed(1)
                    : health.activity_today.jog.sessions}
                </UIText>
                <UIText variant="caption" style={{ color: '#888', marginTop: 2 }}>
                  {health.activity_today.jog.distance_km > 0 ? 'km jogged' : 'jog sessions'}
                </UIText>
              </View>
            </View>
          </Animated.View>
        )}

        {/* Recent Achievements */}
        {recent && recent.length > 0 && (
          <Animated.View entering={FadeInDown.delay(300).springify()} className="mb-6">
            <UIText variant="label" style={{ color: '#888', marginBottom: 12 }}>
              Recent Achievements 🏆
            </UIText>
            {recent.slice(0, 2).map((a) => (
              <View
                key={a.achievement_id}
                className="flex-row items-center rounded-2xl p-4 mb-3"
                style={{ backgroundColor: '#1A1A1A', borderWidth: 1, borderColor: '#2A2A2A' }}
              >
                <View
                  className="w-12 h-12 rounded-xl items-center justify-center mr-3"
                  style={{ backgroundColor: ACCENT + '22' }}
                >
                  <UIText style={{ fontSize: 24 }}>{a.badge_emoji}</UIText>
                </View>
                <View className="flex-1">
                  <UIText variant="label" style={{ color: '#FFF' }}>{a.name}</UIText>
                  <UIText variant="caption" style={{ color: '#666' }}>{a.description}</UIText>
                </View>
                <View
                  className="rounded-full px-2 py-1"
                  style={{ backgroundColor: ACCENT + '22' }}
                >
                  <UIText variant="caption" style={{ color: ACCENT }}>+{a.xp_reward} XP</UIText>
                </View>
              </View>
            ))}
          </Animated.View>
        )}

        {/* Health Insight */}
        {health?.today_score?.insight && (
          <Animated.View entering={FadeInDown.delay(360).springify()} className="mb-4">
            <View
              className="rounded-2xl p-4"
              style={{ backgroundColor: '#0F1F0F', borderWidth: 1, borderColor: ACCENT + '33' }}
            >
              <View className="flex-row items-center mb-2">
                <UIText style={{ fontSize: 18, marginRight: 8 }}>🤖</UIText>
                <UIText variant="label" style={{ color: ACCENT }}>AI Insight</UIText>
              </View>
              <UIText variant="body" style={{ color: '#BBB', lineHeight: 22 }}>
                {health.today_score.insight}
              </UIText>
            </View>
          </Animated.View>
        )}
      </ScrollView>

      <AddFoodModal visible={showAddFood} onClose={() => setShowAddFood(false)} />
      <WaterSheet visible={showWater} onClose={() => setShowWater(false)} />
    </SafeAreaView>
  );
}
