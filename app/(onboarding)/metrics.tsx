import React, { useRef } from 'react';
import { View, TextInput, Pressable, ScrollView, KeyboardAvoidingView, Platform } from 'react-native';
import { useRouter } from 'expo-router';
import { UIText } from '@/components/ui/Text';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { useOnboardingStore } from '@/store/onboarding.store';
import type { Sex } from '@/types/user';

const SEX_OPTIONS: { value: Sex; label: string }[] = [
  { value: 'male', label: 'Male' },
  { value: 'female', label: 'Female' },
  { value: 'other', label: 'Other' },
];

function ToggleChip({
  label,
  selected,
  onPress,
}: {
  label: string;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      onPress={onPress}
      className="flex-1 items-center justify-center py-3 rounded-xl"
      style={{
        backgroundColor: selected ? '#00FF871A' : '#161616',
        borderWidth: 1.5,
        borderColor: selected ? '#00FF87' : '#2A2A2A',
      }}
    >
      <UIText style={{ color: selected ? '#00FF87' : '#888', fontWeight: selected ? '600' : '400' }}>
        {label}
      </UIText>
    </Pressable>
  );
}

function UnitToggle({
  options,
  selected,
  onSelect,
}: {
  options: [string, string];
  selected: string;
  onSelect: (v: string) => void;
}) {
  return (
    <View className="flex-row rounded-xl overflow-hidden" style={{ backgroundColor: '#161616', borderWidth: 1, borderColor: '#2A2A2A' }}>
      {options.map((opt) => (
        <Pressable
          key={opt}
          onPress={() => onSelect(opt)}
          className="flex-1 items-center py-2"
          style={{ backgroundColor: selected === opt ? '#00FF8722' : 'transparent' }}
        >
          <UIText style={{ color: selected === opt ? '#00FF87' : '#666', fontSize: 13 }}>{opt}</UIText>
        </Pressable>
      ))}
    </View>
  );
}

function FieldInput({
  label,
  value,
  onChangeText,
  placeholder,
  keyboardType = 'default',
  unit,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder: string;
  keyboardType?: 'default' | 'numeric' | 'decimal-pad';
  unit?: string;
}) {
  return (
    <View className="mb-5">
      <UIText variant="label" style={{ color: '#AAA', marginBottom: 8 }}>
        {label}
      </UIText>
      <View
        className="flex-row items-center rounded-xl px-4"
        style={{ backgroundColor: '#161616', borderWidth: 1.5, borderColor: '#2A2A2A', height: 52 }}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#444"
          keyboardType={keyboardType}
          style={{ flex: 1, color: '#FFF', fontSize: 16, fontFamily: 'Inter-Regular' }}
        />
        {unit && <UIText style={{ color: '#555' }}>{unit}</UIText>}
      </View>
    </View>
  );
}

export default function MetricsScreen() {
  const router = useRouter();
  const store = useOnboardingStore();

  const weightKg = store.weight_unit === 'kg'
    ? store.weight_kg
    : store.weight_kg ? String(Math.round(parseFloat(store.weight_kg) * 2.20462)) : '';

  const heightCm = store.height_unit === 'cm'
    ? store.height_cm
    : '';

  function handleWeightChange(val: string) {
    if (store.weight_unit === 'kg') {
      store.setField('weight_kg', val);
    } else {
      const kg = parseFloat(val) / 2.20462;
      store.setField('weight_kg', isNaN(kg) ? '' : String(Math.round(kg * 10) / 10));
    }
  }

  function handleHeightChange(val: string) {
    if (store.height_unit === 'cm') {
      store.setField('height_cm', val);
    }
  }

  function handleFtChange(val: string) {
    store.setField('height_ft', val);
    const ft = parseFloat(val) || 0;
    const inches = parseFloat(store.height_in) || 0;
    store.setField('height_cm', String(Math.round((ft * 30.48) + (inches * 2.54))));
  }

  function handleInChange(val: string) {
    store.setField('height_in', val);
    const ft = parseFloat(store.height_ft) || 0;
    const inches = parseFloat(val) || 0;
    store.setField('height_cm', String(Math.round((ft * 30.48) + (inches * 2.54))));
  }

  const isValid =
    store.name.trim().length > 0 &&
    store.age.trim().length > 0 &&
    store.sex !== null &&
    store.weight_kg.trim().length > 0 &&
    store.height_cm.trim().length > 0;

  return (
    <KeyboardAvoidingView
      className="flex-1"
      style={{ backgroundColor: '#0A0A0A' }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView className="flex-1 px-6 pt-14" showsVerticalScrollIndicator={false}>
        <ProgressBar progress={2 / 6} className="mb-8" />

        <UIText variant="caption" style={{ color: '#00FF87', letterSpacing: 2, marginBottom: 8 }}>
          STEP 2 OF 6
        </UIText>
        <UIText variant="h2" style={{ color: '#FFFFFF', marginBottom: 8 }}>
          About you
        </UIText>
        <UIText variant="body" style={{ color: '#666', marginBottom: 32 }}>
          We use this to calculate your personalised calorie and macro targets.
        </UIText>

        <FieldInput
          label="Your name"
          value={store.name}
          onChangeText={(v) => store.setField('name', v)}
          placeholder="Enter your name"
        />

        <FieldInput
          label="Age"
          value={store.age}
          onChangeText={(v) => store.setField('age', v)}
          placeholder="e.g. 25"
          keyboardType="numeric"
          unit="years"
        />

        {/* Sex */}
        <View className="mb-5">
          <UIText variant="label" style={{ color: '#AAA', marginBottom: 8 }}>
            Sex
          </UIText>
          <View className="flex-row gap-3">
            {SEX_OPTIONS.map((opt) => (
              <ToggleChip
                key={opt.value}
                label={opt.label}
                selected={store.sex === opt.value}
                onPress={() => store.setField('sex', opt.value)}
              />
            ))}
          </View>
        </View>

        {/* Weight */}
        <View className="mb-5">
          <View className="flex-row items-center justify-between mb-2">
            <UIText variant="label" style={{ color: '#AAA' }}>Weight</UIText>
            <UnitToggle
              options={['kg', 'lbs']}
              selected={store.weight_unit}
              onSelect={(v) => store.setField('weight_unit', v as 'kg' | 'lbs')}
            />
          </View>
          <View
            className="flex-row items-center rounded-xl px-4"
            style={{ backgroundColor: '#161616', borderWidth: 1.5, borderColor: '#2A2A2A', height: 52 }}
          >
            <TextInput
              value={store.weight_unit === 'kg' ? store.weight_kg : weightKg}
              onChangeText={handleWeightChange}
              placeholder={store.weight_unit === 'kg' ? 'e.g. 70' : 'e.g. 154'}
              placeholderTextColor="#444"
              keyboardType="decimal-pad"
              style={{ flex: 1, color: '#FFF', fontSize: 16, fontFamily: 'Inter-Regular' }}
            />
            <UIText style={{ color: '#555' }}>{store.weight_unit}</UIText>
          </View>
        </View>

        {/* Height */}
        <View className="mb-8">
          <View className="flex-row items-center justify-between mb-2">
            <UIText variant="label" style={{ color: '#AAA' }}>Height</UIText>
            <UnitToggle
              options={['cm', 'ft']}
              selected={store.height_unit}
              onSelect={(v) => store.setField('height_unit', v as 'cm' | 'ft')}
            />
          </View>
          {store.height_unit === 'cm' ? (
            <View
              className="flex-row items-center rounded-xl px-4"
              style={{ backgroundColor: '#161616', borderWidth: 1.5, borderColor: '#2A2A2A', height: 52 }}
            >
              <TextInput
                value={store.height_cm}
                onChangeText={handleHeightChange}
                placeholder="e.g. 175"
                placeholderTextColor="#444"
                keyboardType="numeric"
                style={{ flex: 1, color: '#FFF', fontSize: 16, fontFamily: 'Inter-Regular' }}
              />
              <UIText style={{ color: '#555' }}>cm</UIText>
            </View>
          ) : (
            <View className="flex-row gap-3">
              <View
                className="flex-1 flex-row items-center rounded-xl px-4"
                style={{ backgroundColor: '#161616', borderWidth: 1.5, borderColor: '#2A2A2A', height: 52 }}
              >
                <TextInput
                  value={store.height_ft}
                  onChangeText={handleFtChange}
                  placeholder="5"
                  placeholderTextColor="#444"
                  keyboardType="numeric"
                  style={{ flex: 1, color: '#FFF', fontSize: 16, fontFamily: 'Inter-Regular' }}
                />
                <UIText style={{ color: '#555' }}>ft</UIText>
              </View>
              <View
                className="flex-1 flex-row items-center rounded-xl px-4"
                style={{ backgroundColor: '#161616', borderWidth: 1.5, borderColor: '#2A2A2A', height: 52 }}
              >
                <TextInput
                  value={store.height_in}
                  onChangeText={handleInChange}
                  placeholder="9"
                  placeholderTextColor="#444"
                  keyboardType="numeric"
                  style={{ flex: 1, color: '#FFF', fontSize: 16, fontFamily: 'Inter-Regular' }}
                />
                <UIText style={{ color: '#555' }}>in</UIText>
              </View>
            </View>
          )}
        </View>

        <Pressable
          onPress={() => isValid && router.push('/(onboarding)/activity')}
          className="w-full items-center justify-center rounded-2xl py-4 mb-8"
          style={{
            backgroundColor: isValid ? '#00FF87' : '#1A1A1A',
            borderWidth: isValid ? 0 : 1,
            borderColor: '#2A2A2A',
          }}
        >
          <UIText variant="h4" style={{ color: isValid ? '#0A0A0A' : '#444', fontSize: 17 }}>
            Continue
          </UIText>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
