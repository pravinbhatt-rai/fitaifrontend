import React from 'react';
import { View } from 'react-native';
import { Avatar, UIText } from '@/components/ui';
import { formatNumber } from '@/utils/format';
import type { UserProfile } from '../types';

interface StatItemProps {
  label: string;
  value: string;
}

function StatItem({ label, value }: StatItemProps) {
  return (
    <View className="items-center flex-1">
      <UIText variant="h4" className="text-primary-500">
        {value}
      </UIText>
      <UIText variant="caption" muted className="text-center">
        {label}
      </UIText>
    </View>
  );
}

interface ProfileHeaderProps {
  profile: UserProfile;
}

export function ProfileHeader({ profile }: ProfileHeaderProps) {
  return (
    <View className="items-center px-4 pb-6">
      <Avatar src={profile.avatar} name={profile.name} size="xl" className="mb-3" />
      <UIText variant="h3" className="mb-0.5">
        {profile.name}
      </UIText>
      <UIText muted>{profile.email}</UIText>

      <View className="flex-row w-full mt-6 bg-white dark:bg-neutral-800 rounded-2xl p-4 border border-neutral-100 dark:border-neutral-700">
        <StatItem label="Workouts" value={formatNumber(profile.stats.workoutsCompleted)} />
        <View className="w-px bg-neutral-200 dark:bg-neutral-700" />
        <StatItem label="Day Streak" value={`${profile.stats.streakDays}🔥`} />
        <View className="w-px bg-neutral-200 dark:bg-neutral-700" />
        <StatItem label="kcal Burned" value={formatNumber(profile.stats.caloriesBurned)} />
      </View>
    </View>
  );
}
