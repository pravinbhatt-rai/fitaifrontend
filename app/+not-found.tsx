import React from 'react';
import { View } from 'react-native';
import { Link, Stack } from 'expo-router';
import { UIText, Button } from '@/components/ui';
import { Screen } from '@/components/layout/Screen';

export default function NotFoundScreen() {
  return (
    <>
      <Stack.Screen options={{ title: 'Not Found' }} />
      <Screen className="items-center justify-center">
        <UIText variant="h1" className="text-6xl mb-4">
          404
        </UIText>
        <UIText variant="h3" className="mb-2 text-center">
          Page not found
        </UIText>
        <UIText muted className="text-center mb-8">
          The page you're looking for doesn't exist.
        </UIText>
        <Link href="/(tabs)" asChild>
          <Button title="Go Home" variant="primary" />
        </Link>
      </Screen>
    </>
  );
}
