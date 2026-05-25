import React, { useState } from 'react';
import { View } from 'react-native';
import { Link, useRouter } from 'expo-router';
import { useMutation } from '@tanstack/react-query';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Screen } from '@/components/layout/Screen';
import { UIText } from '@/components/ui/Text';
import { Button, Input } from '@/components/ui';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/store/auth.store';
import { useToast } from '@/hooks/useToast';
import { registerSchema, type RegisterFormData } from '@/utils/validation';

export default function RegisterScreen() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const toast = useToast();

  const [form, setForm] = useState<RegisterFormData>({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [errors, setErrors] = useState<Partial<Record<keyof RegisterFormData, string>>>({});

  const { mutate: register, isPending } = useMutation({
    mutationFn: () => authService.register({ name: form.name, email: form.email, password: form.password }),
    onSuccess: ({ user, tokens }) => {
      setAuth(user, tokens.token, tokens.refreshToken);
      router.replace('/(tabs)');
    },
    onError: () => {
      toast.error({ title: 'Registration failed', description: 'Please try again.' });
    },
  });

  const handleChange = (key: keyof RegisterFormData, value: string) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) setErrors((prev) => ({ ...prev, [key]: undefined }));
  };

  const handleSubmit = () => {
    const result = registerSchema.safeParse(form);
    if (!result.success) {
      const fieldErrors: Partial<Record<keyof RegisterFormData, string>> = {};
      result.error.errors.forEach((e) => {
        const key = e.path[0] as keyof RegisterFormData;
        if (!fieldErrors[key]) fieldErrors[key] = e.message;
      });
      setErrors(fieldErrors);
      return;
    }
    register();
  };

  return (
    <Screen scrollable keyboardAvoiding padded>
      <Animated.View entering={FadeInDown.duration(400).springify()} className="flex-1 justify-center py-8">
        <View className="mb-10">
          <UIText variant="h2" className="mb-2">Create account 🚀</UIText>
          <UIText muted>Start your AI-powered fitness journey today.</UIText>
        </View>

        <View className="gap-4">
          <Input
            label="Full Name"
            value={form.name}
            onChangeText={(v) => handleChange('name', v)}
            error={errors.name}
            placeholder="John Doe"
            autoCapitalize="words"
          />
          <Input
            label="Email"
            value={form.email}
            onChangeText={(v) => handleChange('email', v)}
            error={errors.email}
            placeholder="you@example.com"
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Input
            label="Password"
            value={form.password}
            onChangeText={(v) => handleChange('password', v)}
            error={errors.password}
            placeholder="••••••••"
            secureTextEntry
            autoCapitalize="none"
          />
          <Input
            label="Confirm Password"
            value={form.confirmPassword}
            onChangeText={(v) => handleChange('confirmPassword', v)}
            error={errors.confirmPassword}
            placeholder="••••••••"
            secureTextEntry
            autoCapitalize="none"
          />
          <Button title="Create Account" onPress={handleSubmit} loading={isPending} fullWidth className="mt-2" />
        </View>

        <View className="flex-row justify-center mt-8 gap-1">
          <UIText muted>Already have an account?</UIText>
          <Link href="/(auth)/login">
            <UIText className="text-primary-500 font-sans-semibold">Sign In</UIText>
          </Link>
        </View>
      </Animated.View>
    </Screen>
  );
}
