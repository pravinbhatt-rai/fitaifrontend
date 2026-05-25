import React from 'react';
import { View, ScrollView } from 'react-native';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Screen } from '@/components/layout/Screen';
import { UIText } from '@/components/ui/Text';
import { Card, Button, Badge } from '@/components/ui';
import { Ionicons } from '@expo/vector-icons';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { useWorkoutHistory } from '@/features/workout/hooks/useWorkouts';
import { formatDate, formatDuration } from '@/utils/format';

function GreetingBanner({ name }: { name: string }) {
  const hour = new Date().getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <Animated.View entering={FadeInDown.delay(0).springify()}>
      <UIText variant="h3">
        {greeting}, {name.split(' ')[0]} 👋
      </UIText>
      <UIText muted className="mt-1">
        {formatDate(new Date())}
      </UIText>
    </Animated.View>
  );
}

function QuickStatCard({ icon, label, value, color }: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value: string;
  color: string;
}) {
  return (
    <Card className="flex-1 items-center py-4">
      <View
        className="w-10 h-10 rounded-xl items-center justify-center mb-2"
        style={{ backgroundColor: `${color}20` }}
      >
        <Ionicons name={icon} size={20} color={color} />
      </View>
      <UIText variant="h4">{value}</UIText>
      <UIText variant="caption" muted className="text-center">{label}</UIText>
    </Card>
  );
}

export default function HomeScreen() {
  const { user } = useAuth();
  const { colors } = useTheme();
  const { data: history } = useWorkoutHistory();

  if (!user) return null;

  return (
    <Screen scrollable>
      <View className="gap-6">
        <GreetingBanner name={user.name} />

        <Animated.View entering={FadeInDown.delay(80).springify()} className="flex-row gap-3">
          <QuickStatCard icon="flame" label="Streak" value="7 🔥" color="#f59e0b" />
          <QuickStatCard icon="barbell" label="This week" value="4 sets" color="#3b82f6" />
          <QuickStatCard icon="leaf" label="Calories" value="1,840" color="#22c55e" />
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(160).springify()}>
          <View className="flex-row items-center justify-between mb-3">
            <UIText variant="h4">AI Recommendation</UIText>
            <Badge label="For you" variant="primary" size="sm" />
          </View>
          <Card className="bg-primary-500" padding>
            <View className="flex-row items-center gap-3 mb-3">
              <View className="w-12 h-12 rounded-2xl bg-white/20 items-center justify-center">
                <Ionicons name="sparkles" size={24} color="#fff" />
              </View>
              <View className="flex-1">
                <UIText className="text-white font-sans-bold text-lg">Upper Body Power</UIText>
                <UIText className="text-white/70 text-sm">Personalized for your goals</UIText>
              </View>
            </View>
            <Button title="Start Workout" variant="secondary" size="sm" />
          </Card>
        </Animated.View>

        <Animated.View entering={FadeInDown.delay(240).springify()}>
          <UIText variant="h4" className="mb-3">Recent Activity</UIText>
          {history && history.length > 0 ? (
            history.slice(0, 3).map((session) => (
              <Card key={session.id} className="mb-2 flex-row items-center gap-3">
                <View className="w-10 h-10 bg-primary-100 dark:bg-primary-900 rounded-xl items-center justify-center">
                  <Ionicons name="barbell" size={18} color="#22c55e" />
                </View>
                <View className="flex-1">
                  <UIText variant="label">{session.workout.name}</UIText>
                  <UIText variant="caption" muted>
                    {formatDuration(session.durationSeconds)} · {formatDate(session.completedAt)}
                  </UIText>
                </View>
              </Card>
            ))
          ) : (
            <Card className="items-center py-8">
              <Ionicons name="barbell-outline" size={36} color={colors.textSecondary} />
              <UIText muted className="mt-2">No workouts yet. Start your first!</UIText>
            </Card>
          )}
        </Animated.View>
      </View>
    </Screen>
  );
}
