import React from 'react';
import { View, Text } from 'react-native';
import type { LeaderboardEntry } from '@/services/achievementService';

interface LeaderboardRowProps {
  entry: LeaderboardEntry;
  isMe?: boolean;
}

const RANK_COLORS: Record<number, string> = {
  1: '#FFD700',
  2: '#C0C0C0',
  3: '#CD7F32',
};

const RANK_BG: Record<number, string> = {
  1: '#FFD70022',
  2: '#C0C0C022',
  3: '#CD7F3222',
};

function levelLabel(level: number): string {
  if (level >= 50) return '⚡ Legend';
  if (level >= 30) return '💎 Elite';
  if (level >= 20) return '🔥 Pro';
  if (level >= 10) return '⭐ Rising';
  return '🌱 Rookie';
}

export function LeaderboardRow({ entry, isMe }: LeaderboardRowProps) {
  const rankColor = RANK_COLORS[entry.rank] ?? (isMe ? '#00FF87' : '#555');
  const rankBg = RANK_BG[entry.rank] ?? (isMe ? '#00FF8722' : 'transparent');
  const topThree = entry.rank <= 3;

  const initials = entry.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <View
      style={{
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: isMe ? '#00FF8711' : '#1A1A1A',
        borderRadius: 12,
        padding: 12,
        marginBottom: 6,
        borderWidth: 1,
        borderColor: isMe ? '#00FF8744' : topThree ? rankColor + '44' : '#252525',
      }}
    >
      {/* Rank */}
      <View
        style={{
          width: 36,
          height: 36,
          borderRadius: 18,
          alignItems: 'center',
          justifyContent: 'center',
          backgroundColor: rankBg || '#252525',
          marginRight: 12,
        }}
      >
        <Text
          style={{
            color: rankColor,
            fontSize: topThree ? 18 : 14,
            fontWeight: '700',
          }}
        >
          {topThree ? ['🥇', '🥈', '🥉'][entry.rank - 1] : `#${entry.rank}`}
        </Text>
      </View>

      {/* Avatar */}
      <View
        style={{
          width: 40,
          height: 40,
          borderRadius: 20,
          backgroundColor: isMe ? '#00FF8733' : '#252525',
          alignItems: 'center',
          justifyContent: 'center',
          marginRight: 12,
        }}
      >
        <Text style={{ fontSize: 16, fontWeight: '700', color: isMe ? '#00FF87' : '#888' }}>
          {initials}
        </Text>
      </View>

      {/* Name + badge */}
      <View style={{ flex: 1 }}>
        <Text
          style={{
            color: isMe ? '#00FF87' : '#F5F5F5',
            fontSize: 14,
            fontWeight: isMe ? '700' : '600',
          }}
        >
          {entry.name} {isMe ? '(You)' : ''}
        </Text>
        <Text style={{ color: '#888', fontSize: 12, marginTop: 1 }}>
          Lv.{entry.level} · {levelLabel(entry.level)}
        </Text>
      </View>

      {/* XP */}
      <View style={{ alignItems: 'flex-end' }}>
        <Text style={{ color: isMe ? '#00FF87' : '#F5F5F5', fontSize: 15, fontWeight: '700' }}>
          {entry.xp.toLocaleString()}
        </Text>
        <Text style={{ color: '#555', fontSize: 11 }}>XP</Text>
      </View>
    </View>
  );
}
