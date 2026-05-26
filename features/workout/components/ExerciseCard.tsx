import React from 'react';
import { View, Text } from 'react-native';
import type { ExerciseInPlan } from '@/services/workoutService';

interface ExerciseCardProps {
  exercise: ExerciseInPlan;
  index: number;
  isActive?: boolean;
  isCompleted?: boolean;
}

const MUSCLE_COLORS: Record<string, string> = {
  chest: '#FF6B6B',
  back: '#4ECDC4',
  shoulders: '#45B7D1',
  arms: '#96CEB4',
  legs: '#FECA57',
  core: '#FF9FF3',
  cardio: '#48DBFB',
};

function muscleColor(group: string): string {
  const key = group.toLowerCase().split(' ')[0];
  return MUSCLE_COLORS[key] ?? '#888888';
}

export function ExerciseCard({ exercise, index, isActive, isCompleted }: ExerciseCardProps) {
  const borderColor = isActive ? '#00FF87' : isCompleted ? '#2A2A2A' : '#1F1F1F';
  const color = muscleColor(exercise.muscle_group);

  return (
    <View
      style={{
        backgroundColor: '#1A1A1A',
        borderRadius: 12,
        padding: 14,
        marginBottom: 10,
        borderWidth: 1,
        borderColor,
      }}
    >
      <View style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8 }}>
        <View
          style={{
            width: 28,
            height: 28,
            borderRadius: 14,
            backgroundColor: isCompleted ? '#2A2A2A' : isActive ? '#00FF87' : '#252525',
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 10,
          }}
        >
          <Text
            style={{
              fontSize: 12,
              fontWeight: '700',
              color: isActive ? '#000' : isCompleted ? '#444' : '#888',
            }}
          >
            {isCompleted ? '✓' : index + 1}
          </Text>
        </View>

        <View style={{ flex: 1 }}>
          <Text
            style={{
              color: isCompleted ? '#555' : '#F5F5F5',
              fontSize: 15,
              fontWeight: '600',
            }}
          >
            {exercise.name}
          </Text>
          <Text style={{ color: '#888', fontSize: 12, marginTop: 1 }}>
            {exercise.sets} sets × {exercise.reps} reps
          </Text>
        </View>

        <View
          style={{
            paddingHorizontal: 8,
            paddingVertical: 3,
            borderRadius: 6,
            backgroundColor: color + '22',
          }}
        >
          <Text style={{ color, fontSize: 11, fontWeight: '600' }}>
            {exercise.muscle_group}
          </Text>
        </View>
      </View>

      {isActive && (
        <View style={{ flexDirection: 'row', gap: 12, marginTop: 4 }}>
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Text style={{ color: '#888', fontSize: 12 }}>Rest:</Text>
            <Text style={{ color: '#00FF87', fontSize: 12, fontWeight: '600' }}>
              {exercise.rest_seconds}s
            </Text>
          </View>
          <View style={{ flex: 1, flexDirection: 'row', alignItems: 'center', gap: 4 }}>
            <Text style={{ color: '#888', fontSize: 12 }}>~</Text>
            <Text style={{ color: '#F5F5F5', fontSize: 12 }}>
              {exercise.estimated_calories} kcal
            </Text>
          </View>
        </View>
      )}

      {isActive && exercise.instructions ? (
        <Text style={{ color: '#666', fontSize: 12, marginTop: 6, lineHeight: 18 }}>
          {exercise.instructions}
        </Text>
      ) : null}
    </View>
  );
}
