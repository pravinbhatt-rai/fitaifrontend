import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  Pressable,
  TextInput,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useRouter } from 'expo-router';
import { Ionicons } from '@expo/vector-icons';
import { useAuthStore } from '@/store/auth.store';
import { api } from '@/services/api';
import { API } from '@/constants/api';
import type { Goal, ActivityLevel } from '@/types/user';

const ACCENT = '#00FF87';
const BG = '#0A0A0A';
const CARD = '#1A1A1A';
const BORDER = '#252525';

// ── Chip selector ─────────────────────────────────────────────────────────────
function ChipSelector<T extends string>({
  label,
  options,
  selected,
  onSelect,
  labelFn,
}: {
  label: string;
  options: readonly T[];
  selected: T;
  onSelect: (v: T) => void;
  labelFn?: (v: T) => string;
}) {
  return (
    <View style={{ marginBottom: 20 }}>
      <Text style={{ color: '#888', fontSize: 12, fontWeight: '600', marginBottom: 8 }}>
        {label}
      </Text>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8 }}>
        {options.map((opt) => (
          <Pressable
            key={opt}
            onPress={() => onSelect(opt)}
            style={{
              paddingHorizontal: 14,
              paddingVertical: 8,
              borderRadius: 20,
              backgroundColor: selected === opt ? ACCENT : CARD,
              borderWidth: 1,
              borderColor: selected === opt ? ACCENT : BORDER,
            }}
          >
            <Text
              style={{
                color: selected === opt ? '#000' : '#888',
                fontSize: 13,
                fontWeight: '600',
                textTransform: 'capitalize',
              }}
            >
              {labelFn ? labelFn(opt) : opt.replace(/_/g, ' ')}
            </Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}

// ── Number field ──────────────────────────────────────────────────────────────
function NumberField({
  label,
  value,
  unit,
  onChange,
  min,
  max,
}: {
  label: string;
  value: number;
  unit: string;
  onChange: (v: number) => void;
  min?: number;
  max?: number;
}) {
  return (
    <View style={{ marginBottom: 20 }}>
      <Text style={{ color: '#888', fontSize: 12, fontWeight: '600', marginBottom: 8 }}>
        {label}
      </Text>
      <View
        style={{
          flexDirection: 'row',
          alignItems: 'center',
          backgroundColor: CARD,
          borderRadius: 12,
          borderWidth: 1,
          borderColor: BORDER,
          overflow: 'hidden',
        }}
      >
        <Pressable
          onPress={() => onChange(Math.max(min ?? 0, value - 1))}
          style={{ padding: 14 }}
        >
          <Ionicons name="remove" size={20} color="#888" />
        </Pressable>
        <View style={{ flex: 1, alignItems: 'center' }}>
          <Text style={{ color: '#F5F5F5', fontSize: 20, fontWeight: '700' }}>
            {value}{' '}
            <Text style={{ color: '#888', fontSize: 14, fontWeight: '400' }}>{unit}</Text>
          </Text>
        </View>
        <Pressable
          onPress={() => onChange(Math.min(max ?? 999, value + 1))}
          style={{ padding: 14 }}
        >
          <Ionicons name="add" size={20} color="#888" />
        </Pressable>
      </View>
    </View>
  );
}

const GOALS: Goal[] = ['lose_weight', 'build_muscle', 'stay_fit', 'improve_health'];
const ACTIVITY_LEVELS: ActivityLevel[] = ['sedentary', 'light', 'moderate', 'active', 'very_active'];

const GOAL_LABELS: Record<Goal, string> = {
  lose_weight: '🔥 Lose Weight',
  build_muscle: '💪 Build Muscle',
  stay_fit: '⚡ Stay Fit',
  improve_health: '❤️ Improve Health',
};

const ACTIVITY_LABELS: Record<ActivityLevel, string> = {
  sedentary: 'Sedentary',
  light: 'Light',
  moderate: 'Moderate',
  active: 'Active',
  very_active: 'Very Active',
};

export default function EditProfileScreen() {
  const router = useRouter();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);

  const [name, setName] = useState(user?.name ?? '');
  const [age, setAge] = useState(user?.age ?? 25);
  const [weight, setWeight] = useState(user?.weight_kg ?? 70);
  const [height, setHeight] = useState(user?.height_cm ?? 170);
  const [goal, setGoal] = useState<Goal>(user?.goal ?? 'stay_fit');
  const [activity, setActivity] = useState<ActivityLevel>(user?.activity_level ?? 'moderate');
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  const hasChanges =
    name !== user.name ||
    age !== user.age ||
    weight !== user.weight_kg ||
    height !== user.height_cm ||
    goal !== user.goal ||
    activity !== user.activity_level;

  const handleSave = async () => {
    if (!name.trim()) {
      Alert.alert('Validation', 'Name cannot be empty.');
      return;
    }
    setSaving(true);
    try {
      const res = await api.put(API.auth.updateProfile, {
        name: name.trim(),
        age,
        weight_kg: weight,
        height_cm: height,
        goal,
        activity_level: activity,
      });
      setUser(res.data);
      Alert.alert('Saved!', 'Your profile has been updated.', [
        { text: 'OK', onPress: () => router.back() },
      ]);
    } catch (err: any) {
      Alert.alert('Error', err?.response?.data?.detail ?? 'Could not save profile.');
    } finally {
      setSaving(false);
    }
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
        <View style={{ flex: 1 }}>
          <Text style={{ color: '#888', fontSize: 12 }}>Account</Text>
          <Text style={{ color: '#F5F5F5', fontSize: 20, fontWeight: '700' }}>Edit Profile</Text>
        </View>
        <Pressable
          onPress={handleSave}
          disabled={saving || !hasChanges}
          style={{
            backgroundColor: hasChanges ? ACCENT : '#252525',
            borderRadius: 12,
            paddingHorizontal: 16,
            paddingVertical: 8,
            opacity: saving ? 0.7 : 1,
          }}
        >
          {saving ? (
            <ActivityIndicator color="#000" size="small" />
          ) : (
            <Text
              style={{
                color: hasChanges ? '#000' : '#555',
                fontSize: 14,
                fontWeight: '700',
              }}
            >
              Save
            </Text>
          )}
        </Pressable>
      </View>

      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{ paddingHorizontal: 20, paddingTop: 12, paddingBottom: 40 }}
      >
        {/* Name */}
        <View style={{ marginBottom: 20 }}>
          <Text style={{ color: '#888', fontSize: 12, fontWeight: '600', marginBottom: 8 }}>
            NAME
          </Text>
          <TextInput
            value={name}
            onChangeText={setName}
            style={{
              backgroundColor: CARD,
              borderRadius: 12,
              borderWidth: 1,
              borderColor: BORDER,
              padding: 14,
              color: '#F5F5F5',
              fontSize: 16,
            }}
            placeholderTextColor="#555"
            placeholder="Your name"
          />
        </View>

        {/* Age */}
        <NumberField
          label="AGE"
          value={age}
          unit="yrs"
          onChange={setAge}
          min={13}
          max={100}
        />

        {/* Weight */}
        <NumberField
          label="WEIGHT"
          value={weight}
          unit="kg"
          onChange={setWeight}
          min={30}
          max={300}
        />

        {/* Height */}
        <NumberField
          label="HEIGHT"
          value={height}
          unit="cm"
          onChange={setHeight}
          min={100}
          max={250}
        />

        {/* Goal */}
        <ChipSelector
          label="GOAL"
          options={GOALS}
          selected={goal}
          onSelect={setGoal}
          labelFn={(v) => GOAL_LABELS[v]}
        />

        {/* Activity level */}
        <ChipSelector
          label="ACTIVITY LEVEL"
          options={ACTIVITY_LEVELS}
          selected={activity}
          onSelect={setActivity}
          labelFn={(v) => ACTIVITY_LABELS[v]}
        />

        {/* Info */}
        <View
          style={{
            backgroundColor: '#00FF8711',
            borderRadius: 12,
            padding: 14,
            borderWidth: 1,
            borderColor: ACCENT + '33',
          }}
        >
          <Text style={{ color: ACCENT, fontSize: 13, fontWeight: '600', marginBottom: 4 }}>
            ⚡ Updates your fitness plan
          </Text>
          <Text style={{ color: '#888', fontSize: 12 }}>
            Changing your goal or activity level will affect your daily calorie targets and workout recommendations.
          </Text>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
