import { useEffect, useRef, useCallback } from 'react';
import { Alert, Platform } from 'react-native';
import { useGameStore } from '@/store/gameStore';
import { useStartJog, useSendPoints, useEndJog } from '@/services/gameService';

// Lazy-load expo-location so the app starts even if the package isn't installed yet
let Location: any = null;
try {
  Location = require('expo-location');
} catch {
  // expo-location not installed; GPS features will be disabled
}

export function useJogSession() {
  const store = useGameStore();
  const startJogMutation = useStartJog();
  const sendPoints = useSendPoints(store.activeJogSessionId);
  const endJogMutation = useEndJog(store.activeJogSessionId);

  const locationSubRef = useRef<any>(null);
  const flushIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Flush pending GPS points to backend every 10 seconds
  const flushPoints = useCallback(async () => {
    const pending = store.pendingPoints;
    if (!pending.length || !store.activeJogSessionId) return;
    const snapshot = pending.map((p) => ({ lat: p.lat, lon: p.lon }));
    store.clearPendingPoints();
    try {
      await sendPoints.mutateAsync(snapshot);
    } catch {
      // non-fatal; points already removed from pending
    }
  }, [store.pendingPoints, store.activeJogSessionId]);

  // Start jog: request permissions → create backend session → start GPS tracking
  const startJog = useCallback(async () => {
    if (!Location) {
      Alert.alert(
        'GPS Not Available',
        'Install expo-location with: npx expo install expo-location\nThen rebuild the app.',
      );
      return;
    }

    const { status } = await Location.requestForegroundPermissionsAsync();
    if (status !== 'granted') {
      Alert.alert('Permission Denied', 'Location permission is required for GPS tracking.');
      return;
    }

    try {
      const { session_id } = await startJogMutation.mutateAsync();
      store.startJog(session_id);

      // Start watching position
      locationSubRef.current = await Location.watchPositionAsync(
        {
          accuracy: Location.Accuracy?.High ?? 5,
          distanceInterval: 5, // meters
          timeInterval: 3000,
        },
        (loc: any) => {
          store.addPoint({
            lat: loc.coords.latitude,
            lon: loc.coords.longitude,
            timestamp: loc.timestamp,
          });
        },
      );

      // Flush to backend every 10s
      flushIntervalRef.current = setInterval(flushPoints, 10_000);
    } catch (err: any) {
      Alert.alert('Error', err?.message ?? 'Could not start jog session');
    }
  }, [startJogMutation, store, flushPoints]);

  // End jog: flush remaining points → end backend session → cleanup
  const endJog = useCallback(
    async (createTerritory = true) => {
      if (flushIntervalRef.current) {
        clearInterval(flushIntervalRef.current);
        flushIntervalRef.current = null;
      }
      if (locationSubRef.current) {
        locationSubRef.current.remove?.();
        locationSubRef.current = null;
      }

      // Flush any remaining points
      const remaining = store.pendingPoints;
      if (remaining.length && store.activeJogSessionId) {
        try {
          await sendPoints.mutateAsync(remaining.map((p) => ({ lat: p.lat, lon: p.lon })));
        } catch {
          // best-effort
        }
      }

      try {
        const result = await endJogMutation.mutateAsync(createTerritory);
        store.endJog();
        return result;
      } catch (err: any) {
        store.endJog();
        throw err;
      }
    },
    [store, sendPoints, endJogMutation],
  );

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (flushIntervalRef.current) clearInterval(flushIntervalRef.current);
      if (locationSubRef.current) locationSubRef.current.remove?.();
    };
  }, []);

  return {
    isJogging: store.isJogging,
    distanceKm: store.distanceKm,
    startTime: store.startTime,
    currentRoute: store.currentRoute,
    startJog,
    endJog,
    isStarting: startJogMutation.isPending,
    isEnding: endJogMutation.isPending,
    hasGPS: !!Location,
  };
}
