import React from 'react';
import { View, ActivityIndicator, Modal } from 'react-native';
import { UIText } from '@/components/ui/Text';
import { useAppStore } from '@/store/app.store';

export function LoadingOverlay() {
  const isLoading = useAppStore((s) => s.isLoading);
  const loadingMessage = useAppStore((s) => s.loadingMessage);

  return (
    <Modal transparent visible={isLoading} animationType="fade" statusBarTranslucent>
      <View className="flex-1 items-center justify-center bg-black/40">
        <View className="bg-white dark:bg-neutral-800 rounded-3xl p-8 items-center gap-4 mx-8 shadow-2xl">
          <ActivityIndicator size="large" color="#22c55e" />
          {loadingMessage && (
            <UIText variant="bodySmall" muted className="text-center">
              {loadingMessage}
            </UIText>
          )}
        </View>
      </View>
    </Modal>
  );
}

export function InlineLoader({ message }: { message?: string }) {
  return (
    <View className="flex-1 items-center justify-center gap-3 py-12">
      <ActivityIndicator size="large" color="#22c55e" />
      {message && <UIText muted>{message}</UIText>}
    </View>
  );
}
