import React from 'react';
import { View } from 'react-native';
import { ToastContainer } from '@/components/feedback/Toast';
import { LoadingOverlay } from '@/components/feedback/LoadingOverlay';

interface ToastProviderProps {
  children: React.ReactNode;
}

export function ToastProvider({ children }: ToastProviderProps) {
  return (
    <View className="flex-1">
      {children}
      <ToastContainer />
      <LoadingOverlay />
    </View>
  );
}
