import { useQuery } from '@tanstack/react-query';
import { api } from './api';
import { API } from '@/constants/api';
import { QueryKeys } from '@/constants/config';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface Achievement {
  achievement_id: string;
  name: string;
  description: string;
  category: string;
  xp_reward: number;
  badge_emoji: string;
  unlocked_at: string;
}

export interface AchievementStatus {
  unlocked: Achievement[];
  locked: Array<{
    achievement_id: string;
    name: string;
    description: string;
    category: string;
    xp_reward: number;
    badge_emoji: string;
  }>;
  unlocked_count: number;
  total_achievements: number;
  total_xp: number;
  level: number;
  next_level: number | null;
  next_level_xp: number | null;
  xp_to_next_level: number | null;
}

export interface LeaderboardEntry {
  rank: number;
  user_id: number;
  name: string;
  xp: number;
  level: number;
}

export interface MyRank {
  global_rank: number | null;
  weekly_rank: number | null;
  xp: number;
  level: number;
  weekly_xp: number;
  percentile: number | null;
}

// ── Hooks ─────────────────────────────────────────────────────────────────────

export function useAchievements() {
  return useQuery({
    queryKey: QueryKeys.achievements.all,
    queryFn: async () => {
      const res = await api.get<AchievementStatus>(API.achievements.me);
      return res.data;
    },
    staleTime: 1000 * 60 * 5,
  });
}

export function useRecentAchievements() {
  return useQuery({
    queryKey: QueryKeys.achievements.recent,
    queryFn: async () => {
      const res = await api.get<Achievement[]>(API.achievements.recent);
      return res.data;
    },
    staleTime: 1000 * 60 * 5,
  });
}

export function useStreaks() {
  return useQuery({
    queryKey: QueryKeys.achievements.streaks,
    queryFn: async () => {
      const res = await api.get<Record<string, { current_streak: number; longest_streak: number }>>(
        API.achievements.streaks,
      );
      return res.data;
    },
    staleTime: 1000 * 60 * 5,
  });
}

export function useLeaderboard(limit: number = 20) {
  return useQuery({
    queryKey: QueryKeys.leaderboard.global(limit),
    queryFn: async () => {
      const res = await api.get<{ leaderboard: LeaderboardEntry[]; count: number }>(API.leaderboard.global, {
        params: { limit },
      });
      return res.data.leaderboard ?? [];
    },
    staleTime: 1000 * 60 * 5,
  });
}

export function useMyRank() {
  return useQuery({
    queryKey: QueryKeys.leaderboard.myRank,
    queryFn: async () => {
      const res = await api.get<MyRank>(API.leaderboard.myRank);
      return res.data;
    },
    staleTime: 1000 * 60 * 5,
  });
}
