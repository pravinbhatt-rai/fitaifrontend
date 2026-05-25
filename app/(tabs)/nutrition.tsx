import React from 'react';
import { View } from 'react-native';
import { Screen } from '@/components/layout/Screen';
import { Header } from '@/components/layout/Header';
import { UIText } from '@/components/ui/Text';
import { Card, Button } from '@/components/ui';
import { NutritionSummaryCard } from '@/features/nutrition/components/NutritionCard';
import { useDailyLog, useNutritionGoals } from '@/features/nutrition/hooks/useNutrition';
import { InlineLoader } from '@/components/feedback/LoadingOverlay';
import { Ionicons } from '@expo/vector-icons';
import { formatDate } from '@/utils/format';

const today = new Date().toISOString().split('T')[0];

const MEAL_LABELS = {
  breakfast: 'Breakfast',
  lunch: 'Lunch',
  dinner: 'Dinner',
  snack: 'Snacks',
} as const;

export default function NutritionScreen() {
  const { data: log, isLoading: logLoading } = useDailyLog(today);
  const { data: goals, isLoading: goalsLoading } = useNutritionGoals();

  const isLoading = logLoading || goalsLoading;

  const mealGroups = log
    ? Object.entries(MEAL_LABELS).map(([key, label]) => ({
        key,
        label,
        entries: log.entries.filter((e) => e.meal === key),
      }))
    : [];

  return (
    <Screen scrollable>
      <Header
        title="Nutrition"
        subtitle={formatDate(new Date())}
        rightAction={
          <Button
            title="Log Food"
            size="sm"
            leftIcon={<Ionicons name="add" size={16} color="#fff" />}
          />
        }
      />

      {isLoading ? (
        <InlineLoader message="Loading nutrition data..." />
      ) : (
        <View className="gap-4">
          {log && goals && <NutritionSummaryCard totals={log.totals} goals={goals} />}

          {mealGroups.map(({ key, label, entries }) => (
            <Card key={key} padding={false} className="overflow-hidden">
              <View className="flex-row items-center justify-between px-4 py-3 border-b border-neutral-100 dark:border-neutral-700">
                <UIText variant="label">{label}</UIText>
                <UIText variant="caption" muted>
                  {entries.reduce((sum, e) => sum + e.food.macros.calories * e.servings, 0).toFixed(0)} kcal
                </UIText>
              </View>

              {entries.length === 0 ? (
                <View className="px-4 py-4 items-center">
                  <UIText variant="caption" muted>
                    No foods logged yet
                  </UIText>
                </View>
              ) : (
                entries.map((entry) => (
                  <View
                    key={entry.id}
                    className="flex-row items-center justify-between px-4 py-3 border-b border-neutral-50 dark:border-neutral-800/50 last:border-0"
                  >
                    <View className="flex-1">
                      <UIText variant="label">{entry.food.name}</UIText>
                      <UIText variant="caption" muted>
                        {entry.servings} × {entry.food.servingSize}
                        {entry.food.servingUnit}
                      </UIText>
                    </View>
                    <UIText variant="label" className="text-neutral-600 dark:text-neutral-400">
                      {Math.round(entry.food.macros.calories * entry.servings)} kcal
                    </UIText>
                  </View>
                ))
              )}
            </Card>
          ))}
        </View>
      )}
    </Screen>
  );
}
