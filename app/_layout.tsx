import '../global.css';
import React, { useEffect } from 'react';
import { LogBox } from 'react-native';
import { Stack } from 'expo-router';

// Suppress dev-only warnings that come from Expo/Reanimated internals, not app code:
//  • SafeAreaView deprecation fires from expo-router's internal layout wrappers
//  • Reduced motion is an OS accessibility setting — informational, not actionable
LogBox.ignoreLogs([
  'SafeAreaView has been deprecated',
  '[Reanimated] Reduced motion setting is enabled',
]);
import { StatusBar } from 'expo-status-bar';
import * as SplashScreen from 'expo-splash-screen';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { ThemeProvider } from '@/providers/ThemeProvider';
import { QueryProvider } from '@/providers/QueryProvider';
import { ToastProvider } from '@/providers/ToastProvider';
import { ErrorBoundary } from '@/components/feedback/ErrorBoundary';
import { useAuthStore } from '@/store/auth.store';
import { useNetworkStatus } from '@/hooks/useNetworkStatus';

SplashScreen.preventAutoHideAsync();

function RootLayoutNav() {
  const isHydrated = useAuthStore((s) => s.isHydrated);
  useNetworkStatus();

  // Hide splash once Zustand has rehydrated from AsyncStorage
  useEffect(() => {
    if (isHydrated) {
      SplashScreen.hideAsync();
    }
  }, [isHydrated]);

  // Wait for hydration before rendering any route — prevents flash of wrong screen
  if (!isHydrated) return null;

  return (
    <>
      <StatusBar style="light" />
      <Stack screenOptions={{ headerShown: false, animation: 'fade' }}>
        <Stack.Screen name="(tabs)" />
        <Stack.Screen name="(auth)" />
        <Stack.Screen name="(onboarding)" />
        <Stack.Screen name="+not-found" />
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <ErrorBoundary>
      <GestureHandlerRootView style={{ flex: 1 }}>
        <QueryProvider>
          <ThemeProvider>
            <ToastProvider>
              <RootLayoutNav />
            </ToastProvider>
          </ThemeProvider>
        </QueryProvider>
      </GestureHandlerRootView>
    </ErrorBoundary>
  );
}
