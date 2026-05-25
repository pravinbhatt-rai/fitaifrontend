import React, { useEffect } from 'react';
import { View, Pressable } from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withTiming,
  runOnJS,
} from 'react-native-reanimated';
import { Ionicons } from '@expo/vector-icons';
import { UIText } from '@/components/ui/Text';
import { useAppStore } from '@/store/app.store';
import type { ToastMessage, ToastType } from '@/types/common';

const TOAST_DURATION = 4000;

const toastConfig: Record<ToastType, { icon: string; containerClass: string; iconColor: string }> = {
  success: { icon: 'checkmark-circle', containerClass: 'bg-green-500', iconColor: '#fff' },
  error: { icon: 'close-circle', containerClass: 'bg-red-500', iconColor: '#fff' },
  warning: { icon: 'warning', containerClass: 'bg-amber-500', iconColor: '#fff' },
  info: { icon: 'information-circle', containerClass: 'bg-blue-500', iconColor: '#fff' },
};

function ToastItem({ toast, onDismiss }: { toast: ToastMessage; onDismiss: (id: string) => void }) {
  const translateY = useSharedValue(-80);
  const opacity = useSharedValue(0);
  const config = toastConfig[toast.type];

  const animatedStyle = useAnimatedStyle(() => ({
    transform: [{ translateY: translateY.value }],
    opacity: opacity.value,
  }));

  const dismiss = () => onDismiss(toast.id);

  useEffect(() => {
    translateY.value = withSpring(0, { damping: 15, stiffness: 200 });
    opacity.value = withTiming(1, { duration: 200 });

    const timer = setTimeout(() => {
      opacity.value = withTiming(0, { duration: 200 });
      translateY.value = withTiming(-60, { duration: 200 }, (finished) => {
        if (finished) runOnJS(dismiss)();
      });
    }, toast.duration ?? TOAST_DURATION);

    return () => clearTimeout(timer);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <Animated.View
      style={animatedStyle}
      className={`mx-4 mb-2 rounded-2xl p-4 flex-row items-start shadow-lg ${config.containerClass}`}
    >
      <Ionicons
        name={config.icon as keyof typeof Ionicons.glyphMap}
        size={22}
        color={config.iconColor}
        style={{ marginTop: 1 }}
      />
      <View className="flex-1 ml-3">
        <UIText className="text-white font-sans-semibold text-sm">{toast.title}</UIText>
        {toast.description && (
          <UIText className="text-white/80 text-xs mt-0.5 font-sans">{toast.description}</UIText>
        )}
      </View>
      <Pressable onPress={dismiss} hitSlop={8}>
        <Ionicons name="close" size={18} color="rgba(255,255,255,0.8)" />
      </Pressable>
    </Animated.View>
  );
}

export function ToastContainer() {
  const toasts = useAppStore((s) => s.toasts);
  const removeToast = useAppStore((s) => s.removeToast);

  if (toasts.length === 0) return null;

  return (
    <View className="absolute top-14 left-0 right-0 z-50">
      {toasts.map((toast) => (
        <ToastItem key={toast.id} toast={toast} onDismiss={removeToast} />
      ))}
    </View>
  );
}
