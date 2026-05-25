import React from 'react';
import { View, Pressable } from 'react-native';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { Screen } from '@/components/layout/Screen';
import { UIText } from '@/components/ui/Text';
import { Card, Button, Divider } from '@/components/ui';
import { ProfileHeader } from '@/features/profile/components/ProfileHeader';
import { useAuth } from '@/hooks/useAuth';
import { useTheme } from '@/hooks/useTheme';
import { authService } from '@/services/auth.service';
import type { UserProfile } from '@/features/profile/types';
import type { IconProps } from '@expo/vector-icons/build/createIconSet';

interface MenuItemProps {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  onPress?: () => void;
  danger?: boolean;
}

function MenuItem({ icon, label, onPress, danger = false }: MenuItemProps) {
  const { colors } = useTheme();
  return (
    <Pressable
      onPress={onPress}
      className="flex-row items-center gap-3 py-3.5 active:opacity-70"
    >
      <View
        className={`w-9 h-9 rounded-xl items-center justify-center ${danger ? 'bg-red-100 dark:bg-red-900/30' : 'bg-neutral-100 dark:bg-neutral-800'}`}
      >
        <Ionicons name={icon} size={18} color={danger ? '#ef4444' : colors.textSecondary} />
      </View>
      <UIText
        variant="label"
        className={`flex-1 ${danger ? 'text-red-500' : 'text-neutral-800 dark:text-neutral-200'}`}
      >
        {label}
      </UIText>
      {!danger && <Ionicons name="chevron-forward" size={16} color={colors.textSecondary} />}
    </Pressable>
  );
}

export default function ProfileScreen() {
  const { user, logout } = useAuth();
  const { isDark, toggleScheme } = useTheme();
  const router = useRouter();

  const handleLogout = async () => {
    try {
      await authService.logout();
    } finally {
      logout();
    }
  };

  const mockProfile: UserProfile = {
    id: user?.id ?? '',
    name: user?.name ?? '',
    email: user?.email ?? '',
    avatar: user?.avatar,
    stats: {
      workoutsCompleted: 48,
      totalDuration: 14400,
      streakDays: 7,
      caloriesBurned: 12480,
    },
  };

  if (!user) return null;

  return (
    <Screen scrollable>
      <ProfileHeader profile={mockProfile} />

      <View className="gap-4">
        <Card>
          <UIText variant="label" muted className="mb-2 uppercase tracking-wider text-xs">
            Account
          </UIText>
          <MenuItem icon="person-outline" label="Edit Profile" />
          <Divider />
          <MenuItem icon="shield-checkmark-outline" label="Privacy & Security" />
          <Divider />
          <MenuItem icon="notifications-outline" label="Notifications" />
        </Card>

        <Card>
          <UIText variant="label" muted className="mb-2 uppercase tracking-wider text-xs">
            Preferences
          </UIText>
          <MenuItem
            icon={isDark ? 'sunny-outline' : 'moon-outline'}
            label={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
            onPress={toggleScheme}
          />
          <Divider />
          <MenuItem icon="language-outline" label="Language" />
          <Divider />
          <MenuItem icon="barbell-outline" label="Fitness Goals" />
        </Card>

        <Card>
          <UIText variant="label" muted className="mb-2 uppercase tracking-wider text-xs">
            Support
          </UIText>
          <MenuItem icon="help-circle-outline" label="Help & FAQ" />
          <Divider />
          <MenuItem icon="star-outline" label="Rate FitAI" />
          <Divider />
          <MenuItem icon="document-text-outline" label="Terms & Privacy" />
        </Card>

        <Card>
          <MenuItem icon="log-out-outline" label="Sign Out" onPress={handleLogout} danger />
        </Card>

        <UIText variant="caption" muted className="text-center pb-4">
          FitAI v1.0.0
        </UIText>
      </View>
    </Screen>
  );
}
