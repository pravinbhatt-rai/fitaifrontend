import { Stack } from 'expo-router';

export default function OnboardingLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
        animation: 'slide_from_right',
        gestureEnabled: false,
        contentStyle: { backgroundColor: '#0A0A0A' },
      }}
    >
      <Stack.Screen name="welcome" options={{ gestureEnabled: false }} />
      <Stack.Screen name="goal" />
      <Stack.Screen name="metrics" />
      <Stack.Screen name="activity" />
      <Stack.Screen name="schedule" />
      <Stack.Screen name="account" />
      <Stack.Screen name="summary" />
    </Stack>
  );
}
