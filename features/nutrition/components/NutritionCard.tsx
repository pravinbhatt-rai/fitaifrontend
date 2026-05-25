import React from 'react';
import { View } from 'react-native';
import { Card, UIText } from '@/components/ui';
import { formatPercent } from '@/utils/format';
import type { Macros, NutritionGoals } from '../types';

interface MacroBarProps {
  label: string;
  value: number;
  goal: number;
  color: string;
}

function MacroBar({ label, value, goal, color }: MacroBarProps) {
  const pct = Math.min((value / goal) * 100, 100);

  return (
    <View className="flex-1">
      <View className="flex-row justify-between mb-1">
        <UIText variant="caption" muted>
          {label}
        </UIText>
        <UIText variant="caption" className="font-sans-medium text-neutral-700 dark:text-neutral-300">
          {Math.round(value)}g
        </UIText>
      </View>
      <View className="h-2 bg-neutral-100 dark:bg-neutral-700 rounded-full overflow-hidden">
        <View
          className="h-full rounded-full"
          style={{ width: `${pct}%`, backgroundColor: color }}
        />
      </View>
    </View>
  );
}

interface NutritionSummaryCardProps {
  totals: Macros;
  goals: NutritionGoals;
}

export function NutritionSummaryCard({ totals, goals }: NutritionSummaryCardProps) {
  const calPct = Math.min(Math.round((totals.calories / goals.calories) * 100), 100);
  const remaining = Math.max(goals.calories - totals.calories, 0);

  return (
    <Card className="mb-4">
      <View className="flex-row justify-between items-start mb-4">
        <View>
          <UIText variant="h3">{Math.round(totals.calories)}</UIText>
          <UIText variant="caption" muted>
            kcal consumed
          </UIText>
        </View>
        <View className="items-end">
          <UIText variant="h3" className="text-primary-500">
            {remaining}
          </UIText>
          <UIText variant="caption" muted>
            kcal remaining
          </UIText>
        </View>
      </View>

      <View className="h-3 bg-neutral-100 dark:bg-neutral-700 rounded-full overflow-hidden mb-4">
        <View
          className="h-full bg-primary-500 rounded-full"
          style={{ width: `${calPct}%` }}
        />
      </View>

      <View className="flex-row gap-4">
        <MacroBar label="Protein" value={totals.protein} goal={goals.protein} color="#3b82f6" />
        <MacroBar label="Carbs" value={totals.carbs} goal={goals.carbs} color="#f59e0b" />
        <MacroBar label="Fat" value={totals.fat} goal={goals.fat} color="#ef4444" />
      </View>
    </Card>
  );
}
