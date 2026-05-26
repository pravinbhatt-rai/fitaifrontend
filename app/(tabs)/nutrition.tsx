import React, { useState } from 'react';
import {
  View,
  ScrollView,
  Pressable,
  TouchableOpacity,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withTiming,
  useAnimatedProps,
  FadeInDown,
  withRepeat,
} from 'react-native-reanimated';
import Svg, { Circle, G } from 'react-native-svg';
import { Ionicons } from '@expo/vector-icons';
import { UIText } from '@/components/ui/Text';
import { useNutritionToday, useLogWater, useDeleteFoodLog, type FoodLogEntry } from '@/services/nutritionService';
import { AddFoodModal } from '@/features/nutrition/components/AddFoodModal';

const ACCENT = '#00FF87';

// ── Donut Chart ───────────────────────────────────────────────────────────────

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

function DonutChart({
  protein_g,
  carbs_g,
  fat_g,
  eaten_cal,
  goal_cal,
}: {
  protein_g: number;
  carbs_g: number;
  fat_g: number;
  eaten_cal: number;
  goal_cal: number;
}) {
  const size = 200;
  const strokeWidth = 18;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;

  const totalMacroG = protein_g + carbs_g + fat_g;
  const proteinPct = totalMacroG > 0 ? protein_g / totalMacroG : 1 / 3;
  const carbsPct = totalMacroG > 0 ? carbs_g / totalMacroG : 1 / 3;
  const fatPct = totalMacroG > 0 ? fat_g / totalMacroG : 1 / 3;

  const proteinProgress = useSharedValue(0);
  const carbsProgress = useSharedValue(0);
  const fatProgress = useSharedValue(0);

  React.useEffect(() => {
    proteinProgress.value = withTiming(proteinPct, { duration: 800 });
    carbsProgress.value = withTiming(carbsPct, { duration: 900 });
    fatProgress.value = withTiming(fatPct, { duration: 1000 });
  }, [proteinPct, carbsPct, fatPct]);

  const pAProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - proteinProgress.value),
  }));
  const cAProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - carbsProgress.value),
    strokeDasharray: `${circumference * carbsPct} ${circumference}`,
  }));
  const fAProps = useAnimatedProps(() => ({
    strokeDashoffset: circumference * (1 - fatProgress.value),
  }));

  const proteinOffset = 0;
  const carbsOffset = -(proteinPct * circumference);
  const fatOffset = -((proteinPct + carbsPct) * circumference);

  return (
    <View className="items-center">
      <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
        <Svg width={size} height={size} style={{ position: 'absolute' }}>
          {/* Background track */}
          <Circle
            cx={size / 2} cy={size / 2} r={radius}
            stroke="#1A1A1A" strokeWidth={strokeWidth} fill="none"
          />
          {/* Protein arc */}
          <AnimatedCircle
            cx={size / 2} cy={size / 2} r={radius}
            stroke="#3B82F6" strokeWidth={strokeWidth} fill="none"
            strokeDasharray={circumference}
            animatedProps={pAProps}
            strokeLinecap="butt"
            transform={`rotate(${-90 + proteinOffset * 360} ${size / 2} ${size / 2})`}
          />
          {/* Carbs arc */}
          <AnimatedCircle
            cx={size / 2} cy={size / 2} r={radius}
            stroke="#EAB308" strokeWidth={strokeWidth} fill="none"
            strokeDasharray={circumference}
            animatedProps={cAProps}
            strokeLinecap="butt"
            transform={`rotate(${-90 - proteinPct * 360} ${size / 2} ${size / 2})`}
          />
          {/* Fat arc */}
          <Circle
            cx={size / 2} cy={size / 2} r={radius}
            stroke="#EC4899" strokeWidth={strokeWidth} fill="none"
            strokeDasharray={`${fatPct * circumference} ${circumference}`}
            strokeDashoffset={0}
            strokeLinecap="butt"
            transform={`rotate(${-90 - (proteinPct + carbsPct) * 360} ${size / 2} ${size / 2})`}
          />
        </Svg>
        <View className="items-center">
          <UIText style={{ color: '#FFF', fontSize: 32, fontFamily: 'Inter-Bold' }}>
            {Math.round(eaten_cal)}
          </UIText>
          <UIText variant="caption" style={{ color: '#666' }}>
            / {Math.round(goal_cal)} cal
          </UIText>
        </View>
      </View>

      {/* Legend */}
      <View className="flex-row gap-6 mt-3">
        {[
          { label: 'Protein', value: protein_g, color: '#3B82F6' },
          { label: 'Carbs', value: carbs_g, color: '#EAB308' },
          { label: 'Fat', value: fat_g, color: '#EC4899' },
        ].map((item) => (
          <View key={item.label} className="items-center">
            <View className="flex-row items-center gap-1.5 mb-1">
              <View style={{ width: 8, height: 8, borderRadius: 4, backgroundColor: item.color }} />
              <UIText variant="caption" style={{ color: '#888' }}>{item.label}</UIText>
            </View>
            <UIText style={{ color: '#FFF', fontSize: 15, fontFamily: 'Inter-SemiBold' }}>
              {Math.round(item.value)}g
            </UIText>
          </View>
        ))}
      </View>
    </View>
  );
}

// ── Food Item Row ─────────────────────────────────────────────────────────────

function FoodItemRow({ item, onDelete }: { item: FoodLogEntry; onDelete: () => void }) {
  return (
    <View
      className="flex-row items-center px-4 py-3"
      style={{ borderBottomWidth: 1, borderBottomColor: '#1A1A1A' }}
    >
      <View className="flex-1">
        <UIText variant="label" style={{ color: '#FFF', marginBottom: 4 }}>
          {item.food_name}
        </UIText>
        <View className="flex-row gap-2">
          {[
            { label: `P ${Math.round(item.protein_g)}g`, color: '#3B82F633' },
            { label: `C ${Math.round(item.carbs_g)}g`, color: '#EAB30833' },
            { label: `F ${Math.round(item.fat_g)}g`, color: '#EC489933' },
          ].map(({ label, color }) => (
            <View key={label} className="rounded-md px-2 py-0.5" style={{ backgroundColor: color }}>
              <UIText variant="caption" style={{ color: '#CCC', fontSize: 11 }}>{label}</UIText>
            </View>
          ))}
        </View>
      </View>
      <UIText style={{ color: '#888', marginRight: 12 }}>
        {Math.round(item.calories)} kcal
      </UIText>
      <Pressable onPress={onDelete} className="p-1">
        <Ionicons name="trash-outline" size={16} color="#444" />
      </Pressable>
    </View>
  );
}

// ── Meal Section ──────────────────────────────────────────────────────────────

function MealSection({
  title,
  items: rawItems,
  onAdd,
  onDelete,
}: {
  title: string;
  items: FoodLogEntry[] | undefined | null;
  onAdd: () => void;
  onDelete: (id: number) => void;
}) {
  const items: FoodLogEntry[] = Array.isArray(rawItems) ? rawItems : [];
  const totalCal = items.reduce((sum, i) => sum + i.calories, 0);

  return (
    <View
      className="rounded-2xl overflow-hidden mb-4"
      style={{ backgroundColor: '#111', borderWidth: 1, borderColor: '#1F1F1F' }}
    >
      <View className="flex-row items-center justify-between px-4 py-3">
        <UIText variant="label" style={{ color: '#FFF' }}>{title}</UIText>
        <View className="flex-row items-center gap-3">
          {totalCal > 0 && (
            <UIText variant="caption" style={{ color: '#666' }}>
              {Math.round(totalCal)} kcal
            </UIText>
          )}
          <Pressable
            onPress={onAdd}
            className="w-7 h-7 rounded-full items-center justify-center"
            style={{ backgroundColor: ACCENT + '22' }}
          >
            <Ionicons name="add" size={18} color={ACCENT} />
          </Pressable>
        </View>
      </View>

      {items.length === 0 ? (
        <View className="px-4 py-4 items-center">
          <UIText variant="caption" style={{ color: '#333' }}>
            Nothing logged yet
          </UIText>
        </View>
      ) : (
        items.map((item) => (
          <FoodItemRow
            key={item.id}
            item={item}
            onDelete={() => onDelete(item.id)}
          />
        ))
      )}
    </View>
  );
}

// ── Skeleton ──────────────────────────────────────────────────────────────────

function Skeleton({ h, className = '' }: { h: number; className?: string }) {
  const opacity = useSharedValue(0.3);
  React.useEffect(() => {
    opacity.value = withRepeat(withTiming(0.7, { duration: 800 }), -1, true);
  }, []);
  const style = useAnimatedStyle(() => ({ opacity: opacity.value }));
  return <Animated.View style={[style, { height: h, borderRadius: 8, backgroundColor: '#1F1F1F' }]} className={`w-full ${className}`} />;
}

// ── Main Screen ───────────────────────────────────────────────────────────────

const MEAL_SECTIONS = [
  { key: 'breakfast' as const, label: '🌅 Breakfast' },
  { key: 'lunch' as const, label: '☀️ Lunch' },
  { key: 'dinner' as const, label: '🌙 Dinner' },
  { key: 'snacks' as const, label: '🍎 Snacks' },
];

export default function NutritionScreen() {
  const [selectedDate, setSelectedDate] = useState(new Date());
  const [showAddModal, setShowAddModal] = useState(false);

  const { data: nutrition, isLoading, isError, refetch } = useNutritionToday();
  const logWater = useLogWater();
  const deleteFood = useDeleteFoodLog();

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const selDate = new Date(selectedDate);
  selDate.setHours(0, 0, 0, 0);
  const isToday = selDate.getTime() === today.getTime();

  function formatDateLabel(d: Date) {
    if (isToday) return 'Today';
    const diff = Math.round((today.getTime() - selDate.getTime()) / 86400000);
    if (diff === 1) return 'Yesterday';
    return d.toLocaleDateString('en-GB', { weekday: 'short', day: 'numeric', month: 'short' });
  }

  function prevDay() {
    setSelectedDate((d) => new Date(d.getTime() - 86400000));
  }

  function nextDay() {
    if (!isToday) setSelectedDate((d) => new Date(d.getTime() + 86400000));
  }

  return (
    <SafeAreaView className="flex-1" style={{ backgroundColor: '#0A0A0A' }}>
      {/* Date nav */}
      <View
        className="flex-row items-center justify-between px-6 py-3"
        style={{ borderBottomWidth: 1, borderBottomColor: '#1A1A1A' }}
      >
        <Pressable onPress={prevDay} className="p-2">
          <Ionicons name="chevron-back" size={20} color="#666" />
        </Pressable>
        <UIText variant="label" style={{ color: '#FFF' }}>
          {formatDateLabel(selectedDate)}
        </UIText>
        <Pressable onPress={nextDay} className="p-2" disabled={isToday}>
          <Ionicons name="chevron-forward" size={20} color={isToday ? '#222' : '#666'} />
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 100, paddingTop: 16 }}
      >
        {isLoading ? (
          <>
            <Skeleton h={200} className="mb-4 rounded-3xl" />
            <Skeleton h={80} className="mb-4 rounded-2xl" />
            <Skeleton h={120} className="mb-4 rounded-2xl" />
          </>
        ) : isError ? (
          <View className="flex-1 items-center justify-center py-16">
            <UIText style={{ color: '#666', marginBottom: 16 }}>Failed to load nutrition data</UIText>
            <Pressable
              onPress={() => refetch()}
              className="rounded-xl px-5 py-3"
              style={{ backgroundColor: ACCENT + '22', borderWidth: 1, borderColor: ACCENT }}
            >
              <UIText style={{ color: ACCENT }}>Retry</UIText>
            </Pressable>
          </View>
        ) : nutrition ? (
          <>
            {/* Donut chart */}
            <Animated.View entering={FadeInDown.delay(0).springify()} className="items-center mb-6">
              <DonutChart
                protein_g={nutrition.totals.protein_g}
                carbs_g={nutrition.totals.carbs_g}
                fat_g={nutrition.totals.fat_g}
                eaten_cal={nutrition.totals.calories}
                goal_cal={nutrition.goals.calories}
              />
            </Animated.View>

            {/* Water */}
            <Animated.View entering={FadeInDown.delay(80).springify()} className="mb-6">
              <View
                className="rounded-2xl p-4"
                style={{ backgroundColor: '#0D1B2A', borderWidth: 1, borderColor: '#1A3A5C' }}
              >
                <View className="flex-row items-center justify-between mb-3">
                  <UIText variant="label" style={{ color: '#93C5FD' }}>💧 Water</UIText>
                  <UIText variant="caption" style={{ color: '#3B82F6' }}>
                    {nutrition.water_ml_today}ml / {nutrition.water_goal_ml}ml
                  </UIText>
                </View>
                <View
                  className="w-full rounded-full overflow-hidden mb-3"
                  style={{ height: 6, backgroundColor: '#0F2A40' }}
                >
                  <View
                    style={{
                      height: 6,
                      width: `${Math.min((nutrition.water_ml_today / nutrition.water_goal_ml) * 100, 100)}%`,
                      backgroundColor: '#3B82F6',
                      borderRadius: 3,
                    }}
                  />
                </View>
                <View className="flex-row gap-2">
                  {[250, 500, 750, 1000].map((ml) => (
                    <Pressable
                      key={ml}
                      onPress={() => logWater.mutate(ml)}
                      className="flex-1 items-center py-2 rounded-xl"
                      style={{ backgroundColor: '#0F2A40', borderWidth: 1, borderColor: '#1A3A5C' }}
                    >
                      <UIText style={{ color: '#60A5FA', fontSize: 13, fontFamily: 'Inter-SemiBold' }}>
                        +{ml}
                      </UIText>
                    </Pressable>
                  ))}
                </View>
              </View>
            </Animated.View>

            {/* Meal sections */}
            <Animated.View entering={FadeInDown.delay(160).springify()}>
              {MEAL_SECTIONS.map(({ key, label }) => (
                <MealSection
                  key={key}
                  title={label}
                  items={nutrition.logs[key]}
                  onAdd={() => setShowAddModal(true)}
                  onDelete={(id) => deleteFood.mutate(id)}
                />
              ))}
            </Animated.View>
          </>
        ) : null}
      </ScrollView>

      {/* FAB */}
      <Pressable
        onPress={() => setShowAddModal(true)}
        className="absolute bottom-24 right-6 w-14 h-14 rounded-full items-center justify-center"
        style={{ backgroundColor: ACCENT, shadowColor: ACCENT, shadowOpacity: 0.4, shadowRadius: 12, elevation: 8 }}
      >
        <Ionicons name="add" size={28} color="#0A0A0A" />
      </Pressable>

      <AddFoodModal visible={showAddModal} onClose={() => setShowAddModal(false)} />
    </SafeAreaView>
  );
}
