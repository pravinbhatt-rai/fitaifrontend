import React from 'react';
import { ScrollView, View, KeyboardAvoidingView, Platform, type ViewProps } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { C } from '@/constants/clay';

interface ScreenProps extends ViewProps {
  children: React.ReactNode;
  scrollable?: boolean;
  padded?: boolean;
  safeArea?: boolean;
  keyboardAvoiding?: boolean;
  className?: string;
  contentClassName?: string;
  bg?: string;
}

export function Screen({
  children,
  scrollable = false,
  padded = true,
  safeArea = true,
  keyboardAvoiding = false,
  className = '',
  contentClassName = '',
  bg,
  style,
  ...props
}: ScreenProps) {
  const Wrapper = safeArea ? SafeAreaView : View;
  const bgColor = bg ?? C.bg;

  const content = scrollable ? (
    <ScrollView
      showsVerticalScrollIndicator={false}
      contentContainerStyle={[{ flexGrow: 1 }, padded && { paddingHorizontal: 16, paddingVertical: 16 }]}
      keyboardShouldPersistTaps="handled"
    >
      {children}
    </ScrollView>
  ) : (
    <View style={[{ flex: 1 }, padded && { paddingHorizontal: 16, paddingVertical: 16 }]}>
      {children}
    </View>
  );

  const wrappedContent = keyboardAvoiding ? (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      {content}
    </KeyboardAvoidingView>
  ) : (
    content
  );

  return (
    <Wrapper
      style={[{ flex: 1, backgroundColor: bgColor }, style as any]}
      {...(props as ViewProps)}
    >
      {wrappedContent}
    </Wrapper>
  );
}
