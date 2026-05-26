import React, { useState, forwardRef } from 'react';
import { TextInput, View, Pressable, type TextInputProps, StyleSheet } from 'react-native';
import { UIText } from './Text';
import { C, clayInput, clayShadow } from '@/constants/clay';

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  hint?: string;
  leftIcon?: React.ReactNode;
  rightIcon?: React.ReactNode;
  onRightIconPress?: () => void;
  containerClassName?: string;
}

export const Input = forwardRef<TextInput, InputProps>(
  (
    {
      label,
      error,
      hint,
      leftIcon,
      rightIcon,
      onRightIconPress,
      containerClassName = '',
      className = '',
      ...props
    },
    ref,
  ) => {
    const [focused, setFocused] = useState(false);
    const hasError = !!error;

    return (
      <View style={{ width: '100%' }}>
        {label && (
          <UIText
            variant="label"
            style={{ marginBottom: 8, color: C.textSecondary, fontSize: 13, fontWeight: '600', letterSpacing: 0.5 }}
          >
            {label.toUpperCase()}
          </UIText>
        )}

        <View
          style={[
            {
              flexDirection: 'row',
              alignItems: 'center',
              overflow: 'hidden',
            },
            clayInput(focused, hasError),
          ]}
        >
          {leftIcon && (
            <View style={{ paddingLeft: 14, paddingRight: 4 }}>
              {leftIcon}
            </View>
          )}

          <TextInput
            ref={ref}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholderTextColor={C.textMuted}
            style={{
              flex: 1,
              paddingHorizontal: leftIcon ? 8 : 16,
              paddingVertical: 14,
              fontSize: 15,
              color: C.textPrimary,
              fontWeight: '400',
            }}
            {...props}
          />

          {rightIcon && (
            <Pressable onPress={onRightIconPress} style={{ paddingRight: 14, paddingLeft: 4 }}>
              {rightIcon}
            </Pressable>
          )}
        </View>

        {(error || hint) && (
          <UIText
            variant="caption"
            style={{
              marginTop: 6,
              fontSize: 12,
              color: hasError ? C.rose : C.textMuted,
            }}
          >
            {error ?? hint}
          </UIText>
        )}
      </View>
    );
  },
);

Input.displayName = 'Input';
