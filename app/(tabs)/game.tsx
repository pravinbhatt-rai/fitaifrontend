import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  Alert,
  ActivityIndicator,
  StyleSheet,
  Dimensions,
} from 'react-native';
import MapView, {
  Polygon,
  Polyline,
  Marker,
  PROVIDER_DEFAULT,
  type Region,
} from 'react-native-maps';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withRepeat,
  withSequence,
  withTiming,
  withSpring,
  FadeInDown,
  FadeIn,
  Easing,
} from 'react-native-reanimated';
import { SafeAreaView } from 'react-native-safe-area-context';
import { Ionicons } from '@expo/vector-icons';
import { useJogSession } from '@/features/game/hooks/useJogSession';
import { useGameStats, useMapTerritories, type Territory } from '@/services/gameService';
import type { JogResult } from '@/services/gameService';

const BG = '#0A0A0A';
const CARD = '#141414';
const BORDER = '#1E1E1E';
const ACCENT = '#00FF87';
const { width: SW } = Dimensions.get('window');

// ── Dark map style ────────────────────────────────────────────────────────────
const DARK_MAP_STYLE = [
  { elementType: 'geometry', stylers: [{ color: '#0f0f0f' }] },
  { elementType: 'labels.text.fill', stylers: [{ color: '#555' }] },
  { elementType: 'labels.text.stroke', stylers: [{ color: '#0f0f0f' }] },
  { featureType: 'road', elementType: 'geometry', stylers: [{ color: '#1a1a1a' }] },
  { featureType: 'road', elementType: 'geometry.stroke', stylers: [{ color: '#212a37' }] },
  { featureType: 'water', elementType: 'geometry', stylers: [{ color: '#0a0f1a' }] },
  { featureType: 'poi', stylers: [{ visibility: 'off' }] },
  { featureType: 'transit', stylers: [{ visibility: 'off' }] },
];

function geojsonToCoords(geojson: string): Array<{ latitude: number; longitude: number }> {
  try {
    const parsed = JSON.parse(geojson);
    const rings: number[][][] =
      parsed.type === 'Polygon'
        ? parsed.coordinates
        : parsed.type === 'MultiPolygon'
        ? parsed.coordinates[0]
        : [];
    return (rings[0] ?? []).map(([lon, lat]) => ({ latitude: lat, longitude: lon }));
  } catch {
    return [];
  }
}

// ── Pulse ring for jog button ─────────────────────────────────────────────────
function PulseRing() {
  const scale = useSharedValue(1);
  const opacity = useSharedValue(0.6);
  useEffect(() => {
    scale.value = withRepeat(
      withSequence(withTiming(1.7, { duration: 1000, easing: Easing.out(Easing.ease) }), withTiming(1, { duration: 0 })),
      -1,
    );
    opacity.value = withRepeat(
      withSequence(withTiming(0, { duration: 1000 }), withTiming(0.6, { duration: 0 })),
      -1,
    );
  }, []);
  const style = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }], opacity: opacity.value }));
  return (
    <Animated.View
      style={[style, { position: 'absolute', width: 88, height: 88, borderRadius: 44, borderWidth: 2, borderColor: '#FF4444' }]}
    />
  );
}

// ── Elapsed timer ─────────────────────────────────────────────────────────────
function ElapsedTimer({ startTime }: { startTime: Date }) {
  const [sec, setSec] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setSec(Math.floor((Date.now() - startTime.getTime()) / 1000)), 1000);
    return () => clearInterval(id);
  }, [startTime]);
  const m = Math.floor(sec / 60), s = sec % 60;
  return (
    <Text style={{ color: '#F5F5F5', fontSize: 20, fontWeight: '700' }}>
      {String(m).padStart(2, '0')}:{String(s).padStart(2, '0')}
    </Text>
  );
}

// ── Completion modal ──────────────────────────────────────────────────────────
function ResultModal({ result, onDismiss }: { result: JogResult; onDismiss: () => void }) {
  return (
    <View style={StyleSheet.absoluteFillObject}>
      <View style={{ flex: 1, backgroundColor: 'rgba(0,0,0,0.85)', justifyContent: 'flex-end' }}>
        <View style={{ backgroundColor: CARD, borderTopLeftRadius: 24, borderTopRightRadius: 24, padding: 24 }}>
          <Text style={{ color: ACCENT, fontSize: 24, fontWeight: '800', textAlign: 'center', marginBottom: 4 }}>
            🏃 Jog Complete!
          </Text>
          <Text style={{ color: '#888', fontSize: 14, textAlign: 'center', marginBottom: 20 }}>Great work!</Text>
          <View style={{ flexDirection: 'row', gap: 10, marginBottom: 10 }}>
            {[
              { value: result.distance_km.toFixed(2), label: 'km', color: ACCENT },
              { value: String(result.calories), label: 'kcal', color: '#F59E0B' },
              { value: `+${result.xp_earned}`, label: 'XP', color: '#8B5CF6' },
            ].map((s) => (
              <View key={s.label} style={{ flex: 1, backgroundColor: '#1E1E1E', borderRadius: 12, padding: 14, alignItems: 'center' }}>
                <Text style={{ color: s.color, fontSize: 22, fontWeight: '700' }}>{s.value}</Text>
                <Text style={{ color: '#888', fontSize: 12 }}>{s.label}</Text>
              </View>
            ))}
          </View>
          {result.territory_created && (
            <View style={{ backgroundColor: ACCENT + '11', borderRadius: 12, padding: 12, marginBottom: 16, borderWidth: 1, borderColor: ACCENT + '44' }}>
              <Text style={{ color: ACCENT, fontSize: 14, fontWeight: '700', textAlign: 'center' }}>🗺️ New Territory Claimed!</Text>
            </View>
          )}
          {(result.new_achievements ?? []).length > 0 && (
            <View style={{ backgroundColor: '#F59E0B11', borderRadius: 12, padding: 12, marginBottom: 16 }}>
              <Text style={{ color: '#F59E0B', fontSize: 13, fontWeight: '700', marginBottom: 4 }}>🏆 Achievements Unlocked!</Text>
              {(result.new_achievements ?? []).map((a: any, i: number) => (
                <Text key={i} style={{ color: '#F5F5F5', fontSize: 13 }}>{a.badge_emoji} {a.name}</Text>
              ))}
            </View>
          )}
          <Pressable onPress={onDismiss} style={{ backgroundColor: ACCENT, borderRadius: 14, padding: 16, alignItems: 'center' }}>
            <Text style={{ color: '#000', fontSize: 16, fontWeight: '700' }}>Awesome! 🎉</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

// ── Territory Jog Game ────────────────────────────────────────────────────────
function TerritoryJogScreen({ onBack }: { onBack: () => void }) {
  const mapRef = useRef<MapView>(null);
  const [region, setRegion] = useState<Region | null>(null);
  const [mapBbox, setMapBbox] = useState<{ min_lat: number; min_lon: number; max_lat: number; max_lon: number } | null>(null);
  const [jogResult, setJogResult] = useState<JogResult | null>(null);

  const { data: territories } = useMapTerritories(mapBbox);
  const { data: stats, refetch: refetchStats } = useGameStats();
  const { isJogging, distanceKm, startTime, currentRoute, startJog, endJog, isStarting, isEnding, hasGPS } = useJogSession();

  const onRegionChangeComplete = useCallback((r: Region) => {
    setRegion(r);
    setMapBbox({
      min_lat: r.latitude - r.latitudeDelta / 2,
      max_lat: r.latitude + r.latitudeDelta / 2,
      min_lon: r.longitude - r.longitudeDelta / 2,
      max_lon: r.longitude + r.longitudeDelta / 2,
    });
  }, []);

  useEffect(() => {
    if (isJogging && currentRoute.length > 0 && mapRef.current) {
      const last = currentRoute[currentRoute.length - 1];
      mapRef.current.animateToRegion({ latitude: last.lat, longitude: last.lon, latitudeDelta: 0.005, longitudeDelta: 0.005 }, 500);
    }
  }, [isJogging, currentRoute.length]);

  const handleToggleJog = async () => {
    if (isJogging) {
      Alert.alert('End Jog?', 'Create a territory from your route?', [
        { text: 'No Territory', onPress: () => doEnd(false) },
        { text: 'Create Territory', style: 'default', onPress: () => doEnd(true) },
      ]);
    } else {
      await startJog();
    }
  };

  const doEnd = async (createTerritory: boolean) => {
    try {
      const result = await endJog(createTerritory);
      if (result) setJogResult(result);
      refetchStats();
    } catch (err: any) {
      Alert.alert('Error', err?.message ?? 'Could not end session');
    }
  };

  const routeCoords = currentRoute.map((p) => ({ latitude: p.lat, longitude: p.lon }));
  const userLocation = currentRoute.length > 0 ? currentRoute[currentRoute.length - 1] : null;

  return (
    <View style={{ flex: 1, backgroundColor: BG }}>
      {/* Back button */}
      <Pressable
        onPress={onBack}
        style={{ position: 'absolute', top: 56, left: 16, zIndex: 10, backgroundColor: 'rgba(0,0,0,0.6)', borderRadius: 20, paddingHorizontal: 14, paddingVertical: 8, flexDirection: 'row', alignItems: 'center', gap: 6 }}
      >
        <Ionicons name="chevron-back" size={18} color="#FFF" />
        <Text style={{ color: '#FFF', fontSize: 14, fontWeight: '600' }}>Games</Text>
      </Pressable>

      <MapView
        ref={mapRef}
        style={{ flex: 1 }}
        provider={PROVIDER_DEFAULT}
        customMapStyle={DARK_MAP_STYLE}
        showsUserLocation={!isJogging}
        showsMyLocationButton={false}
        onRegionChangeComplete={onRegionChangeComplete}
        initialRegion={{ latitude: 51.505, longitude: -0.09, latitudeDelta: 0.05, longitudeDelta: 0.05 }}
      >
        {(Array.isArray(territories) ? territories : []).map((t: Territory) => {
          const coords = geojsonToCoords(t.geojson);
          if (!coords.length) return null;
          return <Polygon key={t.id} coordinates={coords} fillColor={t.color_hex + '44'} strokeColor={t.color_hex} strokeWidth={2} />;
        })}
        {isJogging && routeCoords.length > 1 && <Polyline coordinates={routeCoords} strokeColor="#FF6B35" strokeWidth={4} />}
        {isJogging && userLocation && (
          <Marker coordinate={{ latitude: userLocation.lat, longitude: userLocation.lon }} anchor={{ x: 0.5, y: 0.5 }}>
            <View style={{ width: 16, height: 16, borderRadius: 8, backgroundColor: ACCENT, borderWidth: 3, borderColor: '#fff', shadowColor: ACCENT, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.8, shadowRadius: 6 }} />
          </Marker>
        )}
      </MapView>

      {/* HUD overlay when jogging */}
      {isJogging && startTime && (
        <View style={{ position: 'absolute', top: 60, left: 20, right: 20, backgroundColor: 'rgba(0,0,0,0.8)', borderRadius: 16, padding: 16, flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderColor: ACCENT + '44' }}>
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text style={{ color: ACCENT, fontSize: 22, fontWeight: '800' }}>{distanceKm.toFixed(2)}</Text>
            <Text style={{ color: '#888', fontSize: 11 }}>km</Text>
          </View>
          <View style={{ width: 1, height: 36, backgroundColor: '#333' }} />
          <View style={{ flex: 1, alignItems: 'center' }}>
            <ElapsedTimer startTime={startTime} />
            <Text style={{ color: '#888', fontSize: 11 }}>time</Text>
          </View>
          <View style={{ width: 1, height: 36, backgroundColor: '#333' }} />
          <View style={{ flex: 1, alignItems: 'center' }}>
            <Text style={{ color: '#F5F5F5', fontSize: 22, fontWeight: '700' }}>{currentRoute.length}</Text>
            <Text style={{ color: '#888', fontSize: 11 }}>GPS pts</Text>
          </View>
        </View>
      )}

      {!hasGPS && (
        <View style={{ position: 'absolute', top: 60, left: 20, right: 20, backgroundColor: '#F59E0B22', borderRadius: 12, padding: 12, borderWidth: 1, borderColor: '#F59E0B44' }}>
          <Text style={{ color: '#F59E0B', fontSize: 13, fontWeight: '600' }}>⚠️ GPS Not Available — run: npx expo install expo-location</Text>
        </View>
      )}

      {/* Bottom sheet */}
      <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, backgroundColor: BG, borderTopLeftRadius: 24, borderTopRightRadius: 24, borderTopWidth: 1, borderColor: BORDER, paddingBottom: 34 }}>
        <View style={{ alignItems: 'center', paddingVertical: 12 }}>
          <View style={{ width: 36, height: 4, borderRadius: 2, backgroundColor: '#333' }} />
        </View>

        {stats && (
          <View style={{ flexDirection: 'row', paddingHorizontal: 20, gap: 10, marginBottom: 14 }}>
            {[
              { value: stats.total_territories, label: 'territories', color: ACCENT },
              { value: stats.total_distance_km.toFixed(1), label: 'km jogged', color: '#F5F5F5' },
              { value: stats.total_area_km2.toFixed(1), label: 'km² owned', color: '#8B5CF6' },
            ].map((s) => (
              <View key={s.label} style={{ flex: 1, backgroundColor: CARD, borderRadius: 12, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: BORDER }}>
                <Text style={{ color: s.color, fontSize: 18, fontWeight: '700' }}>{s.value}</Text>
                <Text style={{ color: '#888', fontSize: 11 }}>{s.label}</Text>
              </View>
            ))}
          </View>
        )}

        <View style={{ paddingHorizontal: 20 }}>
          <Pressable
            onPress={handleToggleJog}
            disabled={isStarting || isEnding}
            style={{ backgroundColor: isJogging ? '#FF4444' : ACCENT, borderRadius: 18, paddingVertical: 18, alignItems: 'center', flexDirection: 'row', justifyContent: 'center', gap: 10, shadowColor: isJogging ? '#FF4444' : ACCENT, shadowOffset: { width: 0, height: 0 }, shadowOpacity: 0.4, shadowRadius: 12, elevation: 8 }}
          >
            {isStarting || isEnding ? (
              <ActivityIndicator color={isJogging ? '#fff' : '#000'} />
            ) : (
              <>
                <Ionicons name={isJogging ? 'stop-circle' : 'play-circle'} size={26} color={isJogging ? '#fff' : '#000'} />
                <Text style={{ color: isJogging ? '#fff' : '#000', fontSize: 17, fontWeight: '700' }}>
                  {isJogging ? 'Stop Jog 🛑' : 'Start Jog 🏃'}
                </Text>
              </>
            )}
          </Pressable>
        </View>
      </View>

      {jogResult && <ResultModal result={jogResult} onDismiss={() => setJogResult(null)} />}
    </View>
  );
}

// ── Game catalogue data ───────────────────────────────────────────────────────
const GAMES = [
  {
    id: 'territory_jog',
    title: 'Territory Jog',
    emoji: '🗺️',
    description: 'Run outside to claim map territories. The more ground you cover, the bigger your empire.',
    tags: ['GPS', 'Outdoor', 'Cardio'],
    accent: '#00FF87',
    available: true,
    stats: true,
  },
  {
    id: 'nutrition_quest',
    title: 'Nutrition Quest',
    emoji: '🥗',
    description: 'Hit your daily macro targets to level up your chef skills and unlock recipe badges.',
    tags: ['Nutrition', 'Daily'],
    accent: '#F59E0B',
    available: false,
  },
  {
    id: 'workout_battle',
    title: 'Workout Battle',
    emoji: '💪',
    description: 'Challenge friends to weekly workout volume battles. Most reps wins.',
    tags: ['PvP', 'Strength'],
    accent: '#EF4444',
    available: false,
  },
  {
    id: 'step_race',
    title: 'Daily Step Race',
    emoji: '👟',
    description: 'Compete on the global daily step leaderboard. Every step counts.',
    tags: ['Steps', 'Leaderboard'],
    accent: '#3B82F6',
    available: false,
  },
  {
    id: 'sleep_champion',
    title: 'Sleep Champion',
    emoji: '😴',
    description: 'Maintain a perfect sleep schedule for 7 days to earn the Sleep Master badge.',
    tags: ['Sleep', 'Streak'],
    accent: '#8B5CF6',
    available: false,
  },
] as const;

// ── Game Card ─────────────────────────────────────────────────────────────────
function GameCard({
  game,
  stats,
  onPlay,
}: {
  game: typeof GAMES[number];
  stats?: { total_territories: number; total_distance_km: number } | null;
  onPlay: () => void;
}) {
  const scale = useSharedValue(1);
  const animStyle = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  return (
    <Animated.View entering={FadeInDown.springify()}>
      <Animated.View style={animStyle}>
      <Pressable
        onPress={() => {
          if (!game.available) return;
          scale.value = withSpring(0.97, { damping: 15 }, () => { scale.value = withSpring(1); });
          onPlay();
        }}
        style={{
          backgroundColor: CARD,
          borderRadius: 20,
          borderWidth: 1,
          borderColor: game.available ? game.accent + '33' : BORDER,
          overflow: 'hidden',
          marginBottom: 14,
        }}
      >
        {/* Accent bar */}
        <View style={{ height: 3, backgroundColor: game.available ? game.accent : '#2A2A2A' }} />

        <View style={{ padding: 18 }}>
          <View style={{ flexDirection: 'row', alignItems: 'flex-start', gap: 14 }}>
            {/* Icon */}
            <View style={{ width: 56, height: 56, borderRadius: 16, alignItems: 'center', justifyContent: 'center', backgroundColor: game.accent + '18', borderWidth: 1, borderColor: game.accent + '30' }}>
              <Text style={{ fontSize: 28 }}>{game.emoji}</Text>
            </View>

            {/* Text */}
            <View style={{ flex: 1 }}>
              <View style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                <Text style={{ color: '#F5F5F5', fontSize: 16, fontWeight: '700' }}>{game.title}</Text>
                {!game.available && (
                  <View style={{ backgroundColor: '#333', borderRadius: 6, paddingHorizontal: 8, paddingVertical: 2 }}>
                    <Text style={{ color: '#888', fontSize: 10, fontWeight: '700', letterSpacing: 0.5 }}>SOON</Text>
                  </View>
                )}
              </View>
              <Text style={{ color: '#777', fontSize: 13, lineHeight: 18 }}>{game.description}</Text>
            </View>
          </View>

          {/* Tags */}
          <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 6, marginTop: 12 }}>
            {game.tags.map((tag) => (
              <View key={tag} style={{ backgroundColor: game.accent + '18', borderRadius: 8, paddingHorizontal: 10, paddingVertical: 3, borderWidth: 1, borderColor: game.accent + '30' }}>
                <Text style={{ color: game.accent, fontSize: 11, fontWeight: '600' }}>{tag}</Text>
              </View>
            ))}
          </View>

          {/* Stats row for territory jog */}
          {game.id === 'territory_jog' && stats && (
            <View style={{ flexDirection: 'row', gap: 16, marginTop: 14, paddingTop: 14, borderTopWidth: 1, borderTopColor: BORDER }}>
              <View>
                <Text style={{ color: ACCENT, fontSize: 18, fontWeight: '700' }}>{stats.total_territories}</Text>
                <Text style={{ color: '#666', fontSize: 11 }}>territories</Text>
              </View>
              <View>
                <Text style={{ color: '#F5F5F5', fontSize: 18, fontWeight: '700' }}>{stats.total_distance_km.toFixed(1)} km</Text>
                <Text style={{ color: '#666', fontSize: 11 }}>jogged total</Text>
              </View>
            </View>
          )}

          {/* Play button */}
          <Pressable
            onPress={game.available ? onPlay : undefined}
            style={{
              marginTop: 14,
              borderRadius: 12,
              paddingVertical: 12,
              alignItems: 'center',
              backgroundColor: game.available ? game.accent : '#1A1A1A',
              borderWidth: game.available ? 0 : 1,
              borderColor: '#2A2A2A',
            }}
          >
            <Text style={{ color: game.available ? '#000' : '#555', fontSize: 14, fontWeight: '700' }}>
              {game.available ? `Play ${game.title}` : 'Coming Soon'}
            </Text>
          </Pressable>
        </View>
      </Pressable>
      </Animated.View>
    </Animated.View>
  );
}

// ── Main Screen ───────────────────────────────────────────────────────────────
export default function GameScreen() {
  const [activeGame, setActiveGame] = useState<string | null>(null);
  const { data: stats } = useGameStats();

  if (activeGame === 'territory_jog') {
    return <TerritoryJogScreen onBack={() => setActiveGame(null)} />;
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: BG }} edges={['top']}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 32 }}>
        {/* Header */}
        <Animated.View entering={FadeIn.duration(300)} style={{ paddingHorizontal: 20, paddingTop: 16, paddingBottom: 8 }}>
          <Text style={{ color: '#888', fontSize: 13, fontWeight: '500' }}>Activities</Text>
          <Text style={{ color: '#F5F5F5', fontSize: 26, fontWeight: '700', marginTop: 2 }}>Games</Text>
        </Animated.View>

        {/* XP banner */}
        {stats && (
          <Animated.View
            entering={FadeInDown.delay(60).springify()}
            style={{ marginHorizontal: 20, marginBottom: 20, borderRadius: 16, padding: 16, backgroundColor: ACCENT + '12', borderWidth: 1, borderColor: ACCENT + '30', flexDirection: 'row', alignItems: 'center', gap: 14 }}
          >
            <Text style={{ fontSize: 28 }}>⚡</Text>
            <View>
              <Text style={{ color: '#F5F5F5', fontSize: 14, fontWeight: '700' }}>
                {stats.total_xp_from_jogs} XP earned from games
              </Text>
              <Text style={{ color: '#888', fontSize: 12, marginTop: 2 }}>
                {stats.total_jog_sessions} sessions completed
              </Text>
            </View>
          </Animated.View>
        )}

        {/* Game cards */}
        <View style={{ paddingHorizontal: 20 }}>
          {GAMES.map((game, i) => (
            <Animated.View key={game.id} entering={FadeInDown.delay(i * 60).springify()}>
              <GameCard
                game={game}
                stats={game.id === 'territory_jog' ? stats ?? null : null}
                onPlay={() => setActiveGame(game.id)}
              />
            </Animated.View>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
