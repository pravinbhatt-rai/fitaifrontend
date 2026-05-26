import React from 'react';
import { View } from 'react-native';
import { Link } from 'expo-router';
import Animated, { FadeInDown } from 'react-native-reanimated';
import { Screen } from '@/components/layout/Screen';
import { UIText } from '@/components/ui/Text';
import { LoginForm } from '@/features/auth/components/LoginForm';

export default function LoginScreen() {
  return (
    <Screen scrollable keyboardAvoiding padded>
      <Animated.View entering={FadeInDown.duration(400).springify()} className="flex-1 justify-center py-8">
        <View className="mb-10">
          <UIText variant="h2" className="mb-2">
            Welcome back 👋
          </UIText>
          <UIText muted>
            Sign in to continue your fitness journey.
          </UIText>
        </View>

        <LoginForm />

        <View className="flex-row justify-center mt-8 gap-1">
          <UIText muted>Don't have an account?</UIText>
          <Link href="/(onboarding)/welcome">
            <UIText className="text-primary-500 font-sans-semibold">Sign Up</UIText>
          </Link>
        </View>
      </Animated.View>
    </Screen>
  );
}
