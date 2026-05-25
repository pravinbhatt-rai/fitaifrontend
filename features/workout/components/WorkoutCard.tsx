import React from 'react';
import { View } from 'react-native';
import { Card, UIText, Badge } from '@/components/ui';
import { Ionicons } from '@expo/vector-icons';
import { formatDuration } from '@/utils/format';
import type { Workout } from '../types';

interface WorkoutCardProps {
  workout: Workout;
  onPress?: () => void;
}

const difficultyVariant = {
  beginner: 'success',
  intermediate: 'warning',
  advanced: 'error',
} as const;

export function WorkoutCard({ workout, onPress }: WorkoutCardProps) {
  return (
    <Card onPress={onPress} className="mb-3">
      <View className="flex-row items-start justify-between mb-2">
        <View className="flex-1 mr-3">
          <UIText variant="h4" className="leading-snug">
            {workout.name}
          </UIText>
          {workout.description && (
            <UIText variant="bodySmall" muted className="mt-1" numberOfLines={2}>
              {workout.description}
            </UIText>
          )}
        </View>
        <Badge label={workout.difficulty} variant={difficultyVariant[workout.difficulty]} />
      </View>

      <View className="flex-row items-center gap-4 mt-3 pt-3 border-t border-neutral-100 dark:border-neutral-700">
        <View className="flex-row items-center gap-1.5">
          <Ionicons name="time-outline" size={15} color="#64748b" />
          <UIText variant="caption" muted>
            {formatDuration(workout.estimatedDuration * 60)}
          </UIText>
        </View>

        <View className="flex-row items-center gap-1.5">
          <Ionicons name="barbell-outline" size={15} color="#64748b" />
          <UIText variant="caption" muted>
            {workout.exercises.length} exercises
          </UIText>
        </View>

        {workout.tags.slice(0, 2).map((tag) => (
          <Badge key={tag} label={tag} variant="default" size="sm" />
        ))}
      </View>
    </Card>
  );
}
