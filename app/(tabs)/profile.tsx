import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Alert,
  RefreshControl,
  Switch,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  useAnimatedProps,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import Svg, { Circle } from 'react-native-svg';
import { useAuthStore } from '@/store/auth.store';
import { useThemeStore } from '@/store/theme.store';
import { useAchievements, useMyRank, useStreaks } from '@/services/achievementService';
import { useGameStats } from '@/services/gameService';
import { AchievementRow } from '@/features/achievements/components/AchievementBadge';

const ACCENT = '#00FF87';
const BG = '#0A0A0A';
const CARD = '#1A1A1A';
const BORDER = '#252525';

// ── XP ring ──────────────────────────────────────────────────────────────────
const AnimatedCircle = Animated.createAnimatedComponent(Circle);

function XPRing({ xp, level, nextLevelXP }: { xp: number; level: number; nextLevelXP: number | null }) {
  const R = 54;
  const C = 2 * Math.PI * R;
  const progress = nextLevelXP ? Math.min(xp / nextLevelXP, 1) : 1;
  const offset = useSharedValue(C);

  React.useEffect(() => {
    offset.value = withTiming(C * (1 - progress), { duration: 1200 });
  }, [progress]);

  const animProps = useAnimatedProps(() => ({
    strokeDashoffset: offset.value,
  }));

  return (
    <View style={{ alignItems: 'center', justifyContent: 'center', width: 140, height: 140 }}>
      <Svg width={140} height={140} viewBox="0 0 140 140">
        <Circle cx={70} cy={70} r={R} stroke="#252525" strokeWidth={10} fill="none" />
        <AnimatedCircle
          cx={70}
          cy={70}
          r={R}
          stroke={ACCENT}
          strokeWidth={10}
          fill="none"
          strokeDasharray={C}
          animatedProps={animProps}
          strokeLinecap="round"
          rotation={-90}
          origin="70, 70"
        />
      </Svg>
      <View style={{ position: 'absolute', alignItems: 'center' }}>
        <Text style={{ color: ACCENT, fontSize: 28, fontWeight: '800' }}>{level}</Text>
        <Text style={{ color: '#888', fontSize: 11 }}>LEVEL</Text>
      </View>
    </View>
  );
}

// ── Stat card ─────────────────────────────────────────────────────────────────
function StatCard({ icon, label, value, color = ACCENT }: {
  icon: string;
  label: string;
  value: string;
  color?: string;
}) {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: CARD,
        borderRadius: 14,
        padding: 14,
        alignItems: 'center',
        borderWidth: 1,
        borderColor: BORDER,
      }}
    >
      <Text style={{ fontSize: 20, marginBottom: 4 }}>{icon}</Text>
      <Text style={{ color, fontSize: 18, fontWeight: '700' }}>{value}</Text>
      <Text style={{ color: '#666', fontSize: 11, marginTop: 2, textAlign: 'center' }}>{label}</Text>
    </View>
  );
}

// ── Settings row ──────────────────────────────────────────────────────────────
function SettingsRow({
  icon,
  label,
  value,
  onPress,
  danger,
  rightEl,
}: {
  icon: keyof typeof Ionicons.glyphMap;
  label: string;
  value?: string;
  onPress?: () => void;
  danger?: boolean;
  rightEl?: React.ReactNode;
}) {
  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => ({
        flexDirection: 'row',
        alignItems: 'center',
        paddingVertical: 14,
        paddingHorizontal: 16,
        opacity: pressed ? 0.7 : 1,
      })}
    >
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 10,
          backgroundColor: danger ? '#FF444422' : '#252525',
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: 12,
        }}
      >
        <Ionicons name={icon} size={18} color={danger ? '#FF4444' : '#888'} />
      </View>
      <Text
        style={{
          flex: 1,
          color: danger ? '#FF4444' : '#F5F5F5',
          fontSize: 15,
          fontWeight: '500',
        }}
      >
        {label}
      </Text>
      {rightEl ?? (
        value
          ? <Text style={{ color: '#666', fontSize: 14, marginRight: 6 }}>{value}</Text>
          : <Ionicons name="chevron-forward" size={16} color="#555" />
      )}
    </Pressable>
  );
}

// ── Goal/activity display helpers ─────────────────────────────────────────────
function goalLabel(g: string): string {
  const m: Record<string, string> = {
    lose_weight: '🔥 Lose Weight',
    build_muscle: '💪 Build Muscle',
    stay_fit: '⚡ Stay Fit',
    improve_health: '❤️ Improve Health',
  };
  return m[g] ?? g;
}

function activityLabel(a: string): string {
  const m: Record<string, string> = {
    sedentary: 'Sedentary',
    light: 'Light',
    moderate: 'Moderate',
    active: 'Active',
    very_active: 'Very Active',
  };
  return m[a] ?? a;
}

// ── Main screen ───────────────────────────────────────────────────────────────
export default function ProfileScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const logout = useAuthStore((s) => s.logout);

  const { data: achievements, isLoading: achLoading, refetch: refetchAch } = useAchievements();
  const { data: myRank, refetch: refetchRank } = useMyRank();
  const { data: gameStats, refetch: refetchGame } = useGameStats();
  const { data: streaks } = useStreaks();

  const colorScheme = useThemeStore((s) => s.colorScheme);
  const toggleColorScheme = useThemeStore((s) => s.toggleColorScheme);

  const [refreshing, setRefreshing] = useState(false);
  const [notifEnabled, setNotifEnabled] = useState(true);
  const isDark = colorScheme !== 'light';

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchAch(), refetchRank(), refetchGame()]);
    setRefreshing(false);
  };

  const handleLogout = () => {
    Alert.alert('Log Out', 'Are you sure you want to log out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Log Out',
        style: 'destructive',
        onPress: () => {
          logout();
          router.replace('/(onboarding)/welcome');
        },
      },
    ]);
  };

  if (!user) return null;

  const initials = user.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const recentUnlocked = achievements?.unlocked?.slice(-3).reverse() ?? [];

  const appStreak = streaks?.['app_open']?.current_streak ?? 0;
  const workoutStreak = streaks?.['workout']?.current_streak ?? 0;

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: BG }} edges={['top']}>
      <ScrollView
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={ACCENT} />
        }
      >
        {/* Header */}
        <View style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 4 }}>
          <Text style={{ color: '#888', fontSize: 13, fontWeight: '500' }}>Account</Text>
          <Text style={{ color: '#F5F5F5', fontSize: 26, fontWeight: '700', marginTop: 2 }}>
            Profile
          </Text>
        </View>

        {/* Avatar + XP ring */}
        <View
          style={{
            alignItems: 'center',
            paddingVertical: 24,
            marginHorizontal: 20,
            backgroundColor: CARD,
            borderRadius: 20,
            marginTop: 12,
            borderWidth: 1,
            borderColor: BORDER,
          }}
        >
          <View style={{ position: 'relative', marginBottom: 12 }}>
            <XPRing
              xp={user.xp}
              level={user.level}
              nextLevelXP={achievements?.next_level_xp ?? null}
            />
            <View
              style={{
                position: 'absolute',
                width: 56,
                height: 56,
                borderRadius: 28,
                backgroundColor: ACCENT + '33',
                alignItems: 'center',
                justifyContent: 'center',
                top: '50%',
                left: '50%',
                marginTop: -28,
                marginLeft: -28,
              }}
            >
              <Text style={{ color: ACCENT, fontSize: 22, fontWeight: '700' }}>{initials}</Text>
            </View>
          </View>

          <Text style={{ color: '#F5F5F5', fontSize: 22, fontWeight: '700' }}>{user.name}</Text>
          <Text style={{ color: '#888', fontSize: 14, marginTop: 2 }}>{user.email}</Text>

          <View style={{ flexDirection: 'row', gap: 8, marginTop: 10 }}>
            <View style={{ backgroundColor: '#252525', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 4 }}>
              <Text style={{ color: ACCENT, fontSize: 12, fontWeight: '600' }}>
                {goalLabel(user.goal)}
              </Text>
            </View>
            <View style={{ backgroundColor: '#252525', borderRadius: 8, paddingHorizontal: 12, paddingVertical: 4 }}>
              <Text style={{ color: '#888', fontSize: 12 }}>
                {activityLabel(user.activity_level)}
              </Text>
            </View>
          </View>

          {/* XP bar */}
          <View style={{ width: '80%', marginTop: 16 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 4 }}>
              <Text style={{ color: '#888', fontSize: 11 }}>{user.xp.toLocaleString()} XP</Text>
              <Text style={{ color: '#555', fontSize: 11 }}>
                {achievements?.next_level_xp
                  ? `${achievements.next_level_xp.toLocaleString()} for Lv.${achievements.next_level}`
                  : 'Max Level!'}
              </Text>
            </View>
            <View style={{ height: 6, backgroundColor: '#252525', borderRadius: 3 }}>
              <View
                style={{
                  height: '100%',
                  width: `${achievements?.next_level_xp
                    ? Math.min((user.xp / achievements.next_level_xp) * 100, 100)
                    : 100}%`,
                  backgroundColor: ACCENT,
                  borderRadius: 3,
                }}
              />
            </View>
          </View>

          {myRank?.global_rank && (
            <Text style={{ color: '#666', fontSize: 12, marginTop: 8 }}>
              Global Rank #{myRank.global_rank} · Top {100 - (myRank.percentile ?? 100)}%
            </Text>
          )}
        </View>

        {/* Stats grid */}
        <View style={{ paddingHorizontal: 20, marginTop: 16 }}>
          <Text style={{ color: '#888', fontSize: 13, fontWeight: '600', marginBottom: 10 }}>
            STATS
          </Text>
          <View style={{ flexDirection: 'row', gap: 10, marginBottom: 10 }}>
            <StatCard
              icon="💪"
              label="Workout Streak"
              value={`${workoutStreak}d`}
              color="#3B82F6"
            />
            <StatCard
              icon="🔥"
              label="App Streak"
              value={`${appStreak}d`}
              color="#F59E0B"
            />
            <StatCard
              icon="🏆"
              label="Achievements"
              value={`${achievements?.unlocked_count ?? 0}/${achievements?.total_achievements ?? 0}`}
              color={ACCENT}
            />
          </View>
          <View style={{ flexDirection: 'row', gap: 10, marginBottom: 16 }}>
            <StatCard
              icon="⚖️"
              label="Weight"
              value={`${user.weight_kg}kg`}
              color="#F5F5F5"
            />
            <StatCard
              icon="📏"
              label="Height"
              value={`${user.height_cm}cm`}
              color="#F5F5F5"
            />
            <StatCard
              icon="🗺️"
              label="Territories"
              value={String(gameStats?.total_territories ?? 0)}
              color="#8B5CF6"
            />
          </View>
        </View>

        {/* Recent achievements */}
        {recentUnlocked.length > 0 && (
          <View style={{ paddingHorizontal: 20, marginBottom: 16 }}>
            <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
              <Text style={{ color: '#888', fontSize: 13, fontWeight: '600' }}>
                RECENT ACHIEVEMENTS
              </Text>
              <Pressable onPress={() => router.push('/achievements')}>
                <Text style={{ color: ACCENT, fontSize: 13, fontWeight: '600' }}>View All</Text>
              </Pressable>
            </View>
            {recentUnlocked.map((a, i) => (
              <AchievementRow
                key={a.achievement_id ?? a.name ?? i}
                emoji={a.badge_emoji}
                name={a.name}
                description={a.description}
                xpReward={a.xp_reward}
                unlocked
                unlockedAt={a.unlocked_at}
                category={a.category}
              />
            ))}
          </View>
        )}

        {/* Quick nav */}
        <View style={{ paddingHorizontal: 20, marginBottom: 16 }}>
          <Text style={{ color: '#888', fontSize: 13, fontWeight: '600', marginBottom: 10 }}>
            EXPLORE
          </Text>
          <View style={{ flexDirection: 'row', gap: 10 }}>
            <Pressable
              onPress={() => router.push('/achievements')}
              style={{ flex: 1, backgroundColor: CARD, borderRadius: 14, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: BORDER }}
            >
              <Text style={{ fontSize: 24, marginBottom: 4 }}>🏆</Text>
              <Text style={{ color: '#F5F5F5', fontSize: 13, fontWeight: '600' }}>Achievements</Text>
              <Text style={{ color: '#888', fontSize: 11, marginTop: 2 }}>
                {achievements?.unlocked_count ?? 0} unlocked
              </Text>
            </Pressable>
            <Pressable
              onPress={() => router.push('/leaderboard')}
              style={{ flex: 1, backgroundColor: CARD, borderRadius: 14, padding: 16, alignItems: 'center', borderWidth: 1, borderColor: BORDER }}
            >
              <Text style={{ fontSize: 24, marginBottom: 4 }}>📊</Text>
              <Text style={{ color: '#F5F5F5', fontSize: 13, fontWeight: '600' }}>Leaderboard</Text>
              <Text style={{ color: '#888', fontSize: 11, marginTop: 2 }}>
                {myRank?.global_rank ? `Rank #${myRank.global_rank}` : 'Compete!'}
              </Text>
            </Pressable>
          </View>
        </View>

        {/* Settings */}
        <View
          style={{
            marginHorizontal: 20,
            backgroundColor: CARD,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: BORDER,
            marginBottom: 16,
            overflow: 'hidden',
          }}
        >
          <Text style={{ color: '#888', fontSize: 12, fontWeight: '600', padding: 16, paddingBottom: 4 }}>
            SETTINGS
          </Text>

          <SettingsRow
            icon="person-outline"
            label="Edit Profile"
            onPress={() => router.push('/edit-profile')}
          />

          <View style={{ height: 1, backgroundColor: BORDER, marginHorizontal: 16 }} />

          <SettingsRow
            icon="notifications-outline"
            label="Notifications"
            rightEl={
              <Switch
                value={notifEnabled}
                onValueChange={setNotifEnabled}
                trackColor={{ false: '#333', true: ACCENT + '88' }}
                thumbColor={notifEnabled ? ACCENT : '#888'}
              />
            }
          />

          <View style={{ height: 1, backgroundColor: BORDER, marginHorizontal: 16 }} />

          <SettingsRow
            icon="moon-outline"
            label="Dark Mode"
            rightEl={
              <Switch
                value={isDark}
                onValueChange={toggleColorScheme}
                trackColor={{ false: '#333', true: ACCENT + '88' }}
                thumbColor={isDark ? ACCENT : '#888'}
              />
            }
          />

          <View style={{ height: 1, backgroundColor: BORDER, marginHorizontal: 16 }} />

          <SettingsRow
            icon="information-circle-outline"
            label="About FitAI"
            onPress={() =>
              Alert.alert('FitAI', 'Your AI-powered fitness companion.\nVersion 1.0.0')
            }
          />
        </View>

        {/* Account danger zone */}
        <View
          style={{
            marginHorizontal: 20,
            backgroundColor: CARD,
            borderRadius: 16,
            borderWidth: 1,
            borderColor: '#FF444422',
            marginBottom: 40,
            overflow: 'hidden',
          }}
        >
          <SettingsRow
            icon="log-out-outline"
            label="Log Out"
            onPress={handleLogout}
            danger
          />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
