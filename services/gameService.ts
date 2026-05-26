import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from './api';
import { API } from '@/constants/api';
import { QueryKeys } from '@/constants/config';

// ── Types ─────────────────────────────────────────────────────────────────────

export interface GpsPoint {
  lat: number;
  lon: number;
}

export interface Territory {
  id: number;
  user_id: number;
  color_hex: string;
  area_km2: number;
  geojson: string;
  created_at: string;
}

export interface GameStats {
  total_territories: number;
  total_area_km2: number;
  total_jog_sessions: number;
  total_distance_km: number;
  total_xp_from_jogs: number;
}

export interface JogResult {
  session_id: number;
  distance_km: number;
  duration_secs: number;
  calories: number;
  xp_earned: number;
  territory_created: boolean;
  territory_id: number | null;
  new_achievements: any[];
}

// ── Hooks ─────────────────────────────────────────────────────────────────────

export function useGameStats() {
  return useQuery({
    queryKey: ['game', 'stats'],
    queryFn: async () => {
      const res = await api.get<GameStats>(API.game.stats);
      return res.data;
    },
    staleTime: 1000 * 60 * 5,
  });
}

export function useMapTerritories(bbox: {
  min_lat: number;
  min_lon: number;
  max_lat: number;
  max_lon: number;
} | null) {
  return useQuery({
    queryKey: ['game', 'map', bbox],
    queryFn: async () => {
      if (!bbox) return [];
      const res = await api.get<Territory[]>(API.game.map, { params: bbox });
      return res.data;
    },
    enabled: !!bbox,
    staleTime: 1000 * 30,
  });
}

export function useStartJog() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      const res = await api.post<{ session_id: number; started_at: string }>(
        API.game.startSession,
      );
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['game', 'stats'] });
    },
  });
}

export function useSendPoints(sessionId: number | null) {
  return useMutation({
    mutationFn: async (points: GpsPoint[]) => {
      if (!sessionId) throw new Error('No active jog session');
      const res = await api.post(API.game.addPoints(sessionId), { points });
      return res.data;
    },
  });
}

export function useEndJog(sessionId: number | null) {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (create_territory: boolean = true) => {
      if (!sessionId) throw new Error('No active jog session');
      const res = await api.post<JogResult>(API.game.endSession(sessionId), {
        create_territory,
      });
      return res.data;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['game'] });
      qc.invalidateQueries({ queryKey: QueryKeys.achievements.all });
      qc.invalidateQueries({ queryKey: QueryKeys.health.summary });
    },
  });
}
