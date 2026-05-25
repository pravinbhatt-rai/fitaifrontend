import React from 'react';
import { ScrollView, View, KeyboardAvoidingView, Platform, type ViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

interface ScreenProps extends ViewProps {
  children: React.ReactNode;
  scrollable?: boolean;
  padded?: boolean;
  safeArea?: boolean;
  keyboardAvoiding?: boolean;
  className?: string;
  contentClassName?: string;
}

export function Screen({
  children,
  scrollable = false,
  padded = true,
  safeArea = true,
  keyboardAvoiding = false,
  className = '',
  contentClassName = '',
  ...props
}: ScreenProps) {
  const Wrapper = safeArea ? SafeAreaView : View;

  const content = scrollable ? (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerClassName={`flex-grow ${padded ? 'px-4 py-4' : ''} ${contentClassName}`}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  ) : (
    <View className={`flex-1 ${padded ? 'px-4 py-4' : ''} ${contentClassName}`}>
      {children}
    </View>
  );

  const wrappedContent = keyboardAvoiding ? (
    <KeyboardAvoidingView
      className="flex-1"
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {content}
    </KeyboardAvoidingView>
  ) : (
    content
  );

  return (
    <Wrapper
      className={`flex-1 bg-neutral-50 dark:bg-neutral-900 ${className}`}
      {...(props as ViewProps)}
    >
      {wrappedContent}
    </Wrapper>
  );
}
