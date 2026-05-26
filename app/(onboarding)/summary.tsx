import React, { useState, useMemo } from 'react';
import { View, Pressable, ScrollView, ActivityIndicator } from 'react-native';
import { useRouter } from 'expo-router';
import { UIText } from '@/components/ui/Text';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { useOnboardingStore } from '@/store/onboarding.store';
import { useAuthStore } from '@/store/auth.store';
import { api } from '@/services/api';
import { API } from '@/constants/api';
import type { AuthResponse, RegisterPayload } from '@/types/user';

const GOAL_LABELS: Record<string, string> = {
  lose_weight: 'Lose Weight',
  build_muscle: 'Build Muscle',
  stay_fit: 'Stay Fit',
  improve_health: 'Improve Health',
};

const ACTIVITY_LABELS: Record<string, string> = {
  sedentary: 'Sedentary',
  light: 'Lightly Active',
  moderate: 'Moderately Active',
  active: 'Active',
  very_active: 'Very Active',
};

const ACTIVITY_MULTIPLIERS: Record<string, number> = {
  sedentary: 1.2,
  light: 1.375,
  moderate: 1.55,
  active: 1.725,
  very_active: 1.9,
};

function calculateMacros(store: ReturnType<typeof useOnboardingStore.getState>) {
  const weight = parseFloat(store.weight_kg) || 70;
  const height = parseFloat(store.height_cm) || 170;
  const age = parseInt(store.age, 10) || 25;
  const sex = store.sex ?? 'male';
  const goal = store.goal ?? 'stay_fit';
  const activity = store.activity_level ?? 'moderate';

  // Mifflin-St Jeor BMR
  const bmr =
    sex === 'male'
      ? 10 * weight + 6.25 * height - 5 * age + 5
      : 10 * weight + 6.25 * height - 5 * age - 161;

  let tdee = bmr * (ACTIVITY_MULTIPLIERS[activity] ?? 1.55);

  if (goal === 'lose_weight') tdee -= 500;
  else if (goal === 'build_muscle') tdee += 300;

  const calories = Math.round(tdee);

  let proteinFactor = 2.0;
  if (goal === 'build_muscle') proteinFactor = 2.2;
  else if (goal === 'lose_weight') proteinFactor = 2.0;
  else proteinFactor = 1.6;

  const protein_g = Math.round(weight * proteinFactor);
  const fat_g = Math.round((calories * 0.25) / 9);
  const carbs_g = Math.round((calories - protein_g * 4 - fat_g * 9) / 4);

  return { calories, protein_g, carbs_g, fat_g };
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return (
    <View className="flex-row items-center justify-between py-3" style={{ borderBottomWidth: 1, borderBottomColor: '#1E1E1E' }}>
      <UIText variant="label" style={{ color: '#888' }}>{label}</UIText>
      <UIText variant="label" style={{ color: '#FFF' }}>{value}</UIText>
    </View>
  );
}

function MacroCard({ label, value, unit, color }: { label: string; value: number; unit: string; color: string }) {
  return (
    <View
      className="flex-1 items-center rounded-xl py-4"
      style={{ backgroundColor: '#161616', borderWidth: 1, borderColor: '#2A2A2A' }}
    >
      <UIText style={{ color, fontSize: 22, fontFamily: 'Inter-Bold' }}>{value}</UIText>
      <UIText variant="caption" style={{ color: '#888', marginTop: 2 }}>{unit}</UIText>
      <UIText variant="caption" style={{ color: '#555', marginTop: 2 }}>{label}</UIText>
    </View>
  );
}

export default function SummaryScreen() {
  const router = useRouter();
  const store = useOnboardingStore();
  const setAuth = useAuthStore((s) => s.setAuth);
  const setOnboarded = useAuthStore((s) => s.setOnboarded);
  const resetOnboarding = useOnboardingStore((s) => s.reset);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const macros = useMemo(() => calculateMacros(store), [
    store.weight_kg, store.height_cm, store.age, store.sex, store.goal, store.activity_level,
  ]);

  async function handleSubmit() {
    setLoading(true);
    setError(null);

    const payload: RegisterPayload = {
      email: store.email.trim().toLowerCase(),
      password: store.password,
      name: store.name.trim(),
      age: parseInt(store.age, 10),
      weight_kg: parseFloat(store.weight_kg),
      height_cm: parseFloat(store.height_cm),
      sex: store.sex!,
      goal: store.goal!,
      activity_level: store.activity_level!,
      wake_time: store.wake_time,
      equipment: store.equipment,
    };

    try {
      const res = await api.post<AuthResponse>(API.auth.register, payload);
      const { access_token, user } = res.data;

      setAuth(user, access_token);
      setOnboarded(true);
      resetOnboarding();
      router.replace('/(tabs)');
    } catch (err: any) {
      const msg =
        err?.response?.data?.detail ??
        err?.response?.data?.message ??
        'Registration failed. Please try again.';
      setError(typeof msg === 'string' ? msg : JSON.stringify(msg));
    } finally {
      setLoading(false);
    }
  }

  const formatTime = (t: string) => {
    const [h, m] = t.split(':').map(Number);
    const hr = h === 0 ? 12 : h > 12 ? h - 12 : h;
    return `${hr}:${String(m).padStart(2, '0')} ${h < 12 ? 'AM' : 'PM'}`;
  };

  return (
    <View className="flex-1 px-6 pt-14 pb-8" style={{ backgroundColor: '#0A0A0A' }}>
      <ProgressBar progress={1} className="mb-8" />

      <UIText variant="caption" style={{ color: '#00FF87', letterSpacing: 2, marginBottom: 8 }}>
        STEP 6 OF 6
      </UIText>
      <UIText variant="h2" style={{ color: '#FFFFFF', marginBottom: 4 }}>
        You're ready, {store.name || 'champ'}!
      </UIText>
      <UIText variant="body" style={{ color: '#666', marginBottom: 24 }}>
        Here's your personalised plan based on your profile.
      </UIText>

      <ScrollView showsVerticalScrollIndicator={false} className="flex-1">
        {/* Daily targets */}
        <UIText variant="label" style={{ color: '#AAA', marginBottom: 12 }}>
          Daily targets
        </UIText>
        <View
          className="rounded-2xl px-5 pt-2 pb-1 mb-4"
          style={{ backgroundColor: '#161616', borderWidth: 1, borderColor: '#2A2A2A' }}
        >
          <SummaryRow label="Calories" value={`${macros.calories} kcal`} />
          <SummaryRow label="Protein" value={`${macros.protein_g} g`} />
          <SummaryRow label="Carbohydrates" value={`${macros.carbs_g} g`} />
          <SummaryRow label="Fat" value={`${macros.fat_g} g`} />
        </View>

        {/* Macro visual */}
        <View className="flex-row gap-3 mb-6">
          <MacroCard label="Protein" value={macros.protein_g} unit="g" color="#00FF87" />
          <MacroCard label="Carbs" value={macros.carbs_g} unit="g" color="#3B82F6" />
          <MacroCard label="Fat" value={macros.fat_g} unit="g" color="#F59E0B" />
        </View>

        {/* Profile summary */}
        <UIText variant="label" style={{ color: '#AAA', marginBottom: 12 }}>
          Your profile
        </UIText>
        <View
          className="rounded-2xl px-5 pt-2 pb-1 mb-8"
          style={{ backgroundColor: '#161616', borderWidth: 1, borderColor: '#2A2A2A' }}
        >
          <SummaryRow label="Goal" value={GOAL_LABELS[store.goal ?? ''] ?? '—'} />
          <SummaryRow label="Age" value={`${store.age} years`} />
          <SummaryRow label="Weight" value={`${store.weight_kg} kg`} />
          <SummaryRow label="Height" value={`${store.height_cm} cm`} />
          <SummaryRow label="Activity" value={ACTIVITY_LABELS[store.activity_level ?? ''] ?? '—'} />
          <SummaryRow label="Wake time" value={formatTime(store.wake_time)} />
        </View>

        {error && (
          <View
            className="rounded-xl p-4 mb-4"
            style={{ backgroundColor: '#EF444420', borderWidth: 1, borderColor: '#EF4444' }}
          >
            <UIText variant="caption" style={{ color: '#EF4444' }}>{error}</UIText>
          </View>
        )}

        <Pressable
          onPress={handleSubmit}
          disabled={loading}
          className="w-full items-center justify-center rounded-2xl py-4 mb-4"
          style={{ backgroundColor: loading ? '#00FF8766' : '#00FF87' }}
        >
          {loading ? (
            <ActivityIndicator color="#0A0A0A" />
          ) : (
            <UIText variant="h4" style={{ color: '#0A0A0A', fontSize: 18 }}>
              Start My Journey 🚀
            </UIText>
          )}
        </Pressable>

        <UIText
          variant="caption"
          style={{ color: '#444', textAlign: 'center', marginBottom: 8 }}
        >
          By continuing you agree that all data is stored locally on your device.
        </UIText>
      </ScrollView>
    </View>
  );
}
