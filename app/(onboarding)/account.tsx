import React, { useState } from 'react';
import {
  View,
  TextInput,
  Pressable,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useRouter } from 'expo-router';
import { UIText } from '@/components/ui/Text';
import { ProgressBar } from '@/components/ui/ProgressBar';
import { useOnboardingStore } from '@/store/onboarding.store';

function SecureInput({
  label,
  value,
  onChangeText,
  placeholder,
  error,
}: {
  label: string;
  value: string;
  onChangeText: (v: string) => void;
  placeholder: string;
  error?: string;
}) {
  const [visible, setVisible] = useState(false);
  const [focused, setFocused] = useState(false);

  return (
    <View className="mb-5">
      <UIText variant="label" style={{ color: '#AAA', marginBottom: 8 }}>
        {label}
      </UIText>
      <View
        className="flex-row items-center rounded-xl px-4"
        style={{
          backgroundColor: '#161616',
          borderWidth: 1.5,
          borderColor: error ? '#EF4444' : focused ? '#00FF87' : '#2A2A2A',
          height: 52,
        }}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#444"
          secureTextEntry={!visible}
          autoCapitalize="none"
          autoCorrect={false}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{ flex: 1, color: '#FFF', fontSize: 16, fontFamily: 'Inter-Regular' }}
        />
        <Pressable onPress={() => setVisible((v) => !v)} className="pl-2">
          <UIText style={{ color: '#555', fontSize: 13 }}>{visible ? 'HIDE' : 'SHOW'}</UIText>
        </Pressable>
      </View>
      {error && (
        <UIText variant="caption" style={{ color: '#EF4444', marginTop: 4 }}>
          {error}
        </UIText>
      )}
    </View>
  );
}

function EmailInput({
  value,
  onChangeText,
  error,
}: {
  value: string;
  onChangeText: (v: string) => void;
  error?: string;
}) {
  const [focused, setFocused] = useState(false);

  return (
    <View className="mb-5">
      <UIText variant="label" style={{ color: '#AAA', marginBottom: 8 }}>
        Email address
      </UIText>
      <View
        className="flex-row items-center rounded-xl px-4"
        style={{
          backgroundColor: '#161616',
          borderWidth: 1.5,
          borderColor: error ? '#EF4444' : focused ? '#00FF87' : '#2A2A2A',
          height: 52,
        }}
      >
        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder="you@example.com"
          placeholderTextColor="#444"
          keyboardType="email-address"
          autoCapitalize="none"
          autoCorrect={false}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          style={{ flex: 1, color: '#FFF', fontSize: 16, fontFamily: 'Inter-Regular' }}
        />
      </View>
      {error && (
        <UIText variant="caption" style={{ color: '#EF4444', marginTop: 4 }}>
          {error}
        </UIText>
      )}
    </View>
  );
}

function validate(email: string, password: string, confirm: string) {
  const errors: Record<string, string> = {};
  if (!email.includes('@') || !email.includes('.')) {
    errors.email = 'Enter a valid email address';
  }
  if (password.length < 8) {
    errors.password = 'Password must be at least 8 characters';
  }
  if (password !== confirm) {
    errors.confirm = 'Passwords do not match';
  }
  return errors;
}

export default function AccountScreen() {
  const router = useRouter();
  const store = useOnboardingStore();
  const [errors, setErrors] = useState<Record<string, string>>({});

  function handleContinue() {
    const errs = validate(store.email, store.password, store.confirm_password);
    if (Object.keys(errs).length > 0) {
      setErrors(errs);
      return;
    }
    setErrors({});
    router.push('/(onboarding)/summary');
  }

  const isReady =
    store.email.trim().length > 0 &&
    store.password.length >= 8 &&
    store.confirm_password.length > 0;

  return (
    <KeyboardAvoidingView
      className="flex-1"
      style={{ backgroundColor: '#0A0A0A' }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView className="flex-1 px-6 pt-14" showsVerticalScrollIndicator={false}>
        <ProgressBar progress={5 / 6} className="mb-8" />

        <UIText variant="caption" style={{ color: '#00FF87', letterSpacing: 2, marginBottom: 8 }}>
          STEP 5 OF 6
        </UIText>
        <UIText variant="h2" style={{ color: '#FFFFFF', marginBottom: 8 }}>
          Create your account
        </UIText>
        <UIText variant="body" style={{ color: '#666', marginBottom: 32 }}>
          Your data stays on your device. We just need credentials to identify you.
        </UIText>

        <EmailInput
          value={store.email}
          onChangeText={(v) => {
            store.setField('email', v);
            if (errors.email) setErrors((e) => ({ ...e, email: '' }));
          }}
          error={errors.email}
        />

        <SecureInput
          label="Password"
          value={store.password}
          onChangeText={(v) => {
            store.setField('password', v);
            if (errors.password) setErrors((e) => ({ ...e, password: '' }));
          }}
          placeholder="Min. 8 characters"
          error={errors.password}
        />

        <SecureInput
          label="Confirm password"
          value={store.confirm_password}
          onChangeText={(v) => {
            store.setField('confirm_password', v);
            if (errors.confirm) setErrors((e) => ({ ...e, confirm: '' }));
          }}
          placeholder="Repeat your password"
          error={errors.confirm}
        />

        {/* Password hints */}
        <View className="rounded-xl p-4 mb-8" style={{ backgroundColor: '#161616', borderWidth: 1, borderColor: '#2A2A2A' }}>
          {[
            { met: store.password.length >= 8, text: 'At least 8 characters' },
            { met: /[A-Z]/.test(store.password), text: 'One uppercase letter' },
            { met: /[0-9]/.test(store.password), text: 'One number' },
          ].map((rule) => (
            <View key={rule.text} className="flex-row items-center mb-2">
              <UIText style={{ color: rule.met ? '#00FF87' : '#444', marginRight: 8, fontSize: 13 }}>
                {rule.met ? '✓' : '○'}
              </UIText>
              <UIText variant="caption" style={{ color: rule.met ? '#00FF87' : '#555' }}>
                {rule.text}
              </UIText>
            </View>
          ))}
        </View>

        <Pressable
          onPress={handleContinue}
          className="w-full items-center justify-center rounded-2xl py-4 mb-8"
          style={{
            backgroundColor: isReady ? '#00FF87' : '#1A1A1A',
            borderWidth: isReady ? 0 : 1,
            borderColor: '#2A2A2A',
          }}
        >
          <UIText variant="h4" style={{ color: isReady ? '#0A0A0A' : '#444', fontSize: 17 }}>
            Review & Submit
          </UIText>
        </Pressable>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
