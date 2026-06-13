import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  ActivityIndicator,
  RefreshControl,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import {
  useLeaderboard,
  useMyRank,
  type LeaderboardEntry,
} from '@/services/achievementService';
import { LeaderboardRow } from '@/features/leaderboard/components/LeaderboardRow';
import { useAuthStore } from '@/store/auth.store';
import { useQuery } from '@tanstack/react-query';
import { api } from '@/services/api';
import { API } from '@/constants/api';

const ACCENT = '#00FF87';
const BG = '#0A0A0A';
const CARD = '#1A1A1A';
const BORDER = '#252525';

type Tab = 'global' | 'weekly';

export default function LeaderboardScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const [activeTab, setActiveTab] = useState<Tab>('global');
  const [refreshing, setRefreshing] = useState(false);

  const { data: globalEntries, isLoading: globalLoading, refetch: refetchGlobal } = useLeaderboard(50);

  const weeklyQuery = useQuery({
    queryKey: ['leaderboard', 'weekly', 50],
    queryFn: async () => {
      const res = await api.get<{ leaderboard: Array<LeaderboardEntry & { weekly_xp?: number }>; count: number }>(
        API.leaderboard.weekly,
        { params: { limit: 50 } },
      );
      return (res.data.leaderboard ?? []).map((e) => ({ ...e, xp: e.weekly_xp ?? e.xp })) as LeaderboardEntry[];
    },
    staleTime: 1000 * 60 * 5,
  });

  const { data: myRank, refetch: refetchRank } = useMyRank();

  const entries = activeTab === 'global' ? globalEntries : weeklyQuery.data;
  const isLoading = activeTab === 'global' ? globalLoading : weeklyQuery.isLoading;

  const handleRefresh = async () => {
    setRefreshing(true);
    await Promise.all([refetchGlobal(), weeklyQuery.refetch(), refetchRank()]);
    setRefreshing(false);
  };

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
        <View>
          <Text style={{ color: '#888', fontSize: 12 }}>Global Rankings</Text>
          <Text style={{ color: '#F5F5F5', fontSize: 20, fontWeight: '700' }}>Leaderboard</Text>
        </View>
      </View>

      {/* My rank banner */}
      {myRank && (
        <View
          style={{
            marginHorizontal: 20,
            marginBottom: 12,
            backgroundColor: '#00FF8711',
            borderRadius: 14,
            padding: 14,
            flexDirection: 'row',
            alignItems: 'center',
            borderWidth: 1,
            borderColor: ACCENT + '44',
          }}
        >
          <View style={{ flex: 1 }}>
            <Text style={{ color: ACCENT, fontSize: 13, fontWeight: '600' }}>
              {user?.name ?? 'You'}
            </Text>
            <Text style={{ color: '#888', fontSize: 12, marginTop: 2 }}>
              Lv.{myRank.level} · {myRank.xp.toLocaleString()} XP
            </Text>
          </View>
          <View style={{ alignItems: 'flex-end' }}>
            {myRank.global_rank ? (
              <>
                <Text style={{ color: ACCENT, fontSize: 22, fontWeight: '800' }}>
                  #{myRank.global_rank}
                </Text>
                <Text style={{ color: '#888', fontSize: 11 }}>Global</Text>
              </>
            ) : (
              <Text style={{ color: '#666', fontSize: 13 }}>Not ranked yet</Text>
            )}
          </View>
        </View>
      )}

      {/* Tab selector */}
      <View
        style={{
          flexDirection: 'row',
          marginHorizontal: 20,
          marginBottom: 12,
          backgroundColor: CARD,
          borderRadius: 12,
          padding: 4,
          borderWidth: 1,
          borderColor: BORDER,
        }}
      >
        {(['global', 'weekly'] as Tab[]).map((tab) => (
          <Pressable
            key={tab}
            onPress={() => setActiveTab(tab)}
            style={{
              flex: 1,
              paddingVertical: 8,
              borderRadius: 10,
              alignItems: 'center',
              backgroundColor: activeTab === tab ? ACCENT : 'transparent',
            }}
          >
            <Text
              style={{
                color: activeTab === tab ? '#000' : '#888',
                fontSize: 14,
                fontWeight: '600',
              }}
            >
              {tab === 'global' ? '🌍 Global' : '📅 This Week'}
            </Text>
          </Pressable>
        ))}
      </View>

      {/* Podium - top 3 */}
      {!isLoading && entries && entries.length >= 3 && (
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'flex-end',
            justifyContent: 'center',
            marginHorizontal: 20,
            marginBottom: 20,
            gap: 8,
          }}
        >
          {/* 2nd place */}
          <View style={{ flex: 1, alignItems: 'center' }}>
            <View
              style={{
                width: 56,
                height: 56,
                borderRadius: 28,
                backgroundColor: '#C0C0C022',
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 2,
                borderColor: '#C0C0C0',
                marginBottom: 6,
              }}
            >
              <Text style={{ fontSize: 24 }}>🥈</Text>
            </View>
            <Text style={{ color: '#F5F5F5', fontSize: 12, fontWeight: '600' }} numberOfLines={1}>
              {entries[1].name.split(' ')[0]}
            </Text>
            <Text style={{ color: '#C0C0C0', fontSize: 11 }}>{entries[1].xp.toLocaleString()}</Text>
            <View
              style={{
                width: '100%',
                height: 50,
                backgroundColor: '#C0C0C022',
                borderTopLeftRadius: 8,
                borderTopRightRadius: 8,
                marginTop: 6,
                borderWidth: 1,
                borderColor: '#C0C0C044',
              }}
            />
          </View>

          {/* 1st place */}
          <View style={{ flex: 1, alignItems: 'center' }}>
            <View
              style={{
                width: 68,
                height: 68,
                borderRadius: 34,
                backgroundColor: '#FFD70022',
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 2,
                borderColor: '#FFD700',
                marginBottom: 6,
              }}
            >
              <Text style={{ fontSize: 30 }}>🥇</Text>
            </View>
            <Text style={{ color: '#F5F5F5', fontSize: 13, fontWeight: '700' }} numberOfLines={1}>
              {entries[0].name.split(' ')[0]}
            </Text>
            <Text style={{ color: '#FFD700', fontSize: 12, fontWeight: '600' }}>
              {entries[0].xp.toLocaleString()} XP
            </Text>
            <View
              style={{
                width: '100%',
                height: 70,
                backgroundColor: '#FFD70022',
                borderTopLeftRadius: 8,
                borderTopRightRadius: 8,
                marginTop: 6,
                borderWidth: 1,
                borderColor: '#FFD70044',
              }}
            />
          </View>

          {/* 3rd place */}
          <View style={{ flex: 1, alignItems: 'center' }}>
            <View
              style={{
                width: 56,
                height: 56,
                borderRadius: 28,
                backgroundColor: '#CD7F3222',
                alignItems: 'center',
                justifyContent: 'center',
                borderWidth: 2,
                borderColor: '#CD7F32',
                marginBottom: 6,
              }}
            >
              <Text style={{ fontSize: 24 }}>🥉</Text>
            </View>
            <Text style={{ color: '#F5F5F5', fontSize: 12, fontWeight: '600' }} numberOfLines={1}>
              {entries[2].name.split(' ')[0]}
            </Text>
            <Text style={{ color: '#CD7F32', fontSize: 11 }}>{entries[2].xp.toLocaleString()}</Text>
            <View
              style={{
                width: '100%',
                height: 35,
                backgroundColor: '#CD7F3222',
                borderTopLeftRadius: 8,
                borderTopRightRadius: 8,
                marginTop: 6,
                borderWidth: 1,
                borderColor: '#CD7F3244',
              }}
            />
          </View>
        </View>
      )}

      {/* Full list */}
      {isLoading ? (
        <View style={{ flex: 1, alignItems: 'center', justifyContent: 'center' }}>
          <ActivityIndicator color={ACCENT} size="large" />
        </View>
      ) : (
        <ScrollView
          showsVerticalScrollIndicator={false}
          contentContainerStyle={{ paddingHorizontal: 20, paddingBottom: 40 }}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={handleRefresh} tintColor={ACCENT} />
          }
        >
          {!entries || entries.length === 0 ? (
            <View style={{ alignItems: 'center', paddingTop: 40 }}>
              <Text style={{ fontSize: 40, marginBottom: 12 }}>🏆</Text>
              <Text style={{ color: '#888', fontSize: 16 }}>No rankings yet</Text>
              <Text style={{ color: '#555', fontSize: 13, marginTop: 6, textAlign: 'center' }}>
                Complete workouts and jogs to earn XP and claim your spot!
              </Text>
            </View>
          ) : (
            entries.map((entry) => (
              <LeaderboardRow
                key={entry.user_id}
                entry={entry}
                isMe={entry.user_id === user?.id}
              />
            ))
          )}
        </ScrollView>
      )}
    </SafeAreaView>
  );
}
