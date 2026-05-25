import React from 'react';
import { FlatList, View } from 'react-native';
import { Screen } from '@/components/layout/Screen';
import { Header } from '@/components/layout/Header';
import { InlineLoader } from '@/components/feedback/LoadingOverlay';
import { UIText } from '@/components/ui/Text';
import { Button } from '@/components/ui';
import { WorkoutCard } from '@/features/workout/components/WorkoutCard';
import { useWorkouts } from '@/features/workout/hooks/useWorkouts';
import { Ionicons } from '@expo/vector-icons';
import { useTheme } from '@/hooks/useTheme';
import type { Workout } from '@/features/workout/types';

export default function WorkoutScreen() {
  const { data, isLoading, isError, refetch } = useWorkouts();
  const { colors } = useTheme();

  return (
    <Screen padded={false}>
      <Header
        title="Workouts"
        subtitle="AI-powered plans"
        rightAction={
          <View className="flex-row gap-2">
            <Button title="AI Plan" size="sm" variant="primary" leftIcon={<Ionicons name="sparkles" size={14} color="#fff" />} />
          </View>
        }
      />

      {isLoading ? (
        <InlineLoader message="Loading workouts..." />
      ) : isError ? (
        <View className="flex-1 items-center justify-center gap-4">
          <Ionicons name="cloud-offline-outline" size={48} color={colors.textSecondary} />
          <UIText muted>Failed to load workouts</UIText>
          <Button title="Retry" onPress={() => refetch()} variant="outline" size="sm" />
        </View>
      ) : (
        <FlatList<Workout>
          data={data?.data ?? []}
          keyExtractor={(item) => item.id}
          renderItem={({ item }) => <WorkoutCard workout={item} />}
          contentContainerClassName="px-4 pb-8"
          showsVerticalScrollIndicator={false}
          ListEmptyComponent={
            <View className="items-center py-16 gap-4">
              <Ionicons name="barbell-outline" size={48} color={colors.textSecondary} />
              <UIText muted>No workouts available</UIText>
              <Button title="Get AI Plan" variant="primary" size="sm" />
            </View>
          }
        />
      )}
    </Screen>
  );
}
