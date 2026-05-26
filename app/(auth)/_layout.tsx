import React from 'react';
import { Redirect, Stack } from 'expo-router';
import { useAuthStore } from '@/store/auth.store';

export default function AuthLayout() {
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const isOnboarded = useAuthStore((s) => s.isOnboarded);

  if (isAuthenticated && isOnboarded) {
    return <Redirect href="/(tabs)" />;
  }

  if (isAuthenticated && !isOnboarded) {
    return <Redirect href="/(onboarding)/welcome" />;
  }

  return (
    <Stack screenOptions={{ headerShown: false, animation: 'slide_from_right' }}>
      <Stack.Screen name="login" />
      <Stack.Screen name="register" />
    </Stack>
  );
}
