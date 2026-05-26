import React, { useState, useMemo } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAchievements } from '@/services/achievementService';
import { AchievementBadge } from '@/features/achievements/components/AchievementBadge';

const ACCENT = '#00FF87';
const BG = '#0A0A0A';
const CARD = '#1A1A1A';
const BORDER = '#252525';

const CATEGORIES = ['All', 'streak', 'workout', 'nutrition', 'distance', 'milestone', 'social'];

const CATEGORY_LABELS: Record<string, string> = {
  All: '🌟 All',
  streak: '🔥 Streak',
  workout: '💪 Workout',
  nutrition: '🥗 Nutrition',
  distance: '📍 Distance',
  milestone: '🏆 Milestone',
  social: '👥 Social',
};

export default function AchievementsScreen() {
  const router = useRouter();
  const { data, isLoading } = useAchievements();
  const [query, setQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [showLocked, setShowLocked] = useState(true);

  const allItems = useMemo(() => {
    if (!data) return [];
    const unlocked = (data.unlocked ?? []).map((a) => ({ ...a, unlocked: true }));
    const locked = showLocked
      ? (data.locked ?? []).map((a) => ({ ...a, unlocked: false, unlocked_at: undefined as string | undefined }))
      : [];
    return [...unlocked, ...locked];
  }, [data, showLocked]);

  const filtered = useMemo(() => {
    let items = allItems;
    if (selectedCategory !== 'All') {
      items = items.filter((a) => a.category === selectedCategory);
    }
    if (query.trim()) {
      const q = query.toLowerCase();
      items = items.filter(
        (a) => a.name.toLowerCase().includes(q) || a.description.toLowerCase().includes(q),
      );
    }
    return items;
  }, [allItems, selectedCategory, query]);

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: BG }} edges={['top']}>
      {/* Header */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 20,
          paddingTop: 12,
          paddingBottom: 8,
        }}
      >
        <Pressable
          onPress={() => router.back()}
          style={{
            width: 36,
            height: 36,
            borderRadius: 18,
            backgroundColor: CARD,
            alignItems: 'center',
            justifyContent: 'center',
            marginRight: 12,
          }}
        >
          <Ionicons name="chevron-back" size={20} color="#F5F5F5" />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Text style={{ color: '#888', fontSize: 12 }}>Your Progress</Text>
          <Text style={{ color: '#F5F5F5', fontSize: 20, fontWeight: '700' }}>Achievements</Text>
        </View>
        {data && (
          <View
            style={{
              backgroundColor: ACCENT + '22',
              borderRadius: 10,
              paddingHorizontal: 10,
              paddingVertical: 6,
            }}
          >
            <Text style={{ color: ACCENT, fontSize: 13, fontWeight: '700' }}>
              {data.unlocked_count}/{data.total_achievements}
            </Text>
          </View>
        )}
      </View>

      {/* Stats row */}
      {data && (
        <View
          style={{
            flexDirection: 'row',
            marginHorizontal: 20,
            marginBottom: 12,
            gap: 10,
          }}
        >
          <View style={{ flex: 1, backgroundColor: CARD, borderRadius: 12, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: BORDER }}>
            <Text style={{ color: ACCENT, fontSize: 18, fontWeight: '700' }}>
              {data.total_xp.toLocaleString()}
            </Text>
            <Text style={{ color: '#888', fontSize: 11 }}>XP Earned</Text>
          </View>
          <View style={{ flex: 1, backgroundColor: CARD, borderRadius: 12, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: BORDER }}>
            <Text style={{ color: '#F5F5F5', fontSize: 18, fontWeight: '700' }}>
              Lv.{data.level}
            </Text>
            <Text style={{ color: '#888', fontSize: 11 }}>Current Level</Text>
          </View>
          <View style={{ flex: 1, backgroundColor: CARD, borderRadius: 12, padding: 12, alignItems: 'center', borderWidth: 1, borderColor: BORDER }}>
            <Text style={{ color: '#F59E0B', fontSize: 18, fontWeight: '700' }}>
              {data.xp_to_next_level?.toLocaleString() ?? '—'}
            </Text>
            <Text style={{ color: '#888', fontSize: 11 }}>To Next Level</Text>
          </View>
        </View>
      )}

      {/* Search bar */}
      <View
        style={{
          marginHorizontal: 20,
          backgroundColor: CARD,
          borderRadius: 12,
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 12,
          paddingVertical: 10,
          marginBottom: 10,
          borderWidth: 1,
          borderColor: BORDER,
        }}
      >
        <Ionicons name="search-outline" size={18} color="#555" style={{ marginRight: 8 }} />
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Search achievements…"
          placeholderTextColor="#555"
          style={{ flex: 1, color: '#F5F5F5', fontSize: 14 }}
        />
      </View>

      {/* Category filter */}
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, gap: 8, paddingBottom: 8 }}
      >
        {CATEGORIES.map((cat) => (
          <Pressable
            key={cat}
            onPress={() => setSelectedCategory(cat)}
            style={{
              paddingHorizontal: 14,
              paddingVertical: 6,
              borderRadius: 20,
              backgroundColor: selectedCategory === cat ? ACCENT : CARD,
              borderWidth: 1,
              borderColor: selectedCategory === cat ? ACCENT : BORDER,
            }}
          >
            <Text
              style={{
                color: selectedCategory === cat ? '#000' : '#888',
                fontSize: 13,
                fontWeight: '600',
              }}
            >
              {CATEGORY_LABELS[cat] ?? cat}
            </Text>
          </Pressable>
        ))}
      </ScrollView>

      {/* Show locked toggle */}
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          paddingHorizontal: 20,
          paddingVertical: 8,
          gap: 8,
        }}
      >
        <Pressable
          onPress={() => setShowLocked((v) => !v)}
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            gap: 6,
            paddingHorizontal: 12,
            paddingVertical: 6,
            backgroundColor: showLocked ? '#252525' : CARD,
            borderRadius: 8,
            borderWidth: 1,
            borderColor: BORDER,
          }}
        >
          <Ionicons
            name={showLocked ? 'eye-outline' : 'eye-off-outline'}
            size={14}
            color="#888"
          />
          <Text style={{ color: '#888', fontSize: 12 }}>
            {showLocked ? 'Hide locked' : 'Show locked'}
          </Text>
        </Pressable>
        <Text style={{ color: '#555', fontSize: 12 }}>{filtered.length} achievements</Text>
      </View>

      {/* Grid */}
      {isLoading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={ACCENT} size="large" />
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
        >
          {filtered.length === 0 ? (
            <View style={{ alignItems: 'center', paddingTop: 40 }}>
              <Text style={{ fontSize: 40, marginBottom: 12 }}>🔍</Text>
              <Text style={{ color: '#888', fontSize: 16 }}>No achievements found</Text>
            </View>
          ) : (
            <>
              {/* Unlocked section */}
              {filtered.some((a) => (a as any).unlocked) && (
                <>
                  <Text style={{ color: ACCENT, fontSize: 13, fontWeight: '600', marginTop: 8, marginBottom: 12 }}>
                    UNLOCKED
                  </Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginBottom: 20 }}>
                    {filtered
                      .filter((a) => (a as any).unlocked)
                      .map((a) => (
                        <AchievementBadge
                          key={a.achievement_id ?? a.name}
                          emoji={a.badge_emoji}
                          name={a.name}
                          description={a.description}
                          xpReward={a.xp_reward}
                          unlocked
                          unlockedAt={(a as any).unlocked_at}
                          category={a.category}
                          size="md"
                        />
                      ))}
                  </View>
                </>
              )}

              {/* Locked section */}
              {showLocked && filtered.some((a) => !(a as any).unlocked) && (
                <>
                  <Text style={{ color: '#555', fontSize: 13, fontWeight: '600', marginBottom: 12 }}>
                    LOCKED
                  </Text>
                  <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 16, marginBottom: 20 }}>
                    {filtered
                      .filter((a) => !(a as any).unlocked)
                      .map((a) => (
                        <AchievementBadge
                          key={a.achievement_id ?? a.name}
                          emoji={a.badge_emoji}
                          name={a.name}
                          description={a.description}
                          xpReward={a.xp_reward}
                          unlocked={false}
                          category={a.category}
                          size="md"
                        />
                      ))}
                  </View>
                </>
              )}
            </>
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
