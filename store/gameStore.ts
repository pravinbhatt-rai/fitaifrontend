import { create } from 'zustand';
import { immer } from 'zustand/middleware/immer';

export interface RoutePoint {
  lat: number;
  lon: number;
  timestamp: number;
}

interface GameState {
  activeJogSessionId: number | null;
  isJogging: boolean;
  currentRoute: RoutePoint[];
  distanceKm: number;
  startTime: Date | null;
  pendingPoints: RoutePoint[];
}

interface GameActions {
  startJog: (sessionId: number) => void;
  addPoint: (point: RoutePoint) => void;
  clearPendingPoints: () => void;
  endJog: () => void;
  reset: () => void;
}

function haversineKm(a: RoutePoint, b: RoutePoint): number {
  const R = 6371;
  const dLat = ((b.lat - a.lat) * Math.PI) / 180;
  const dLon = ((b.lon - a.lon) * Math.PI) / 180;
  const sinDLat = Math.sin(dLat / 2);
  const sinDLon = Math.sin(dLon / 2);
  const x =
    sinDLat * sinDLat +
    Math.cos((a.lat * Math.PI) / 180) *
      Math.cos((b.lat * Math.PI) / 180) *
      sinDLon *
      sinDLon;
  return R * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
}

const initialState: GameState = {
  activeJogSessionId: null,
  isJogging: false,
  currentRoute: [],
  distanceKm: 0,
  startTime: null,
  pendingPoints: [],
};

export const useGameStore = create<GameState & GameActions>()(
  immer((set) => ({
    ...initialState,

    startJog: (sessionId) =>
      set((state) => {
        state.activeJogSessionId = sessionId;
        state.isJogging = true;
        state.currentRoute = [];
        state.distanceKm = 0;
        state.startTime = new Date();
        state.pendingPoints = [];
      }),

    addPoint: (point) =>
      set((state) => {
        const last = state.currentRoute[state.currentRoute.length - 1];
        if (last) {
          state.distanceKm += haversineKm(last, point);
        }
        state.currentRoute.push(point);
        state.pendingPoints.push(point);
      }),

    clearPendingPoints: () =>
      set((state) => {
        state.pendingPoints = [];
      }),

    endJog: () =>
      set((state) => {
        state.isJogging = false;
        state.activeJogSessionId = null;
        state.pendingPoints = [];
      }),

    reset: () =>
      set((state) => {
        Object.assign(state, initialState);
      }),
  })),
);
