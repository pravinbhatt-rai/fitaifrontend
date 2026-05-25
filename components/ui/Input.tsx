import React, { useState, forwardRef } from 'react';
import { TextInput, View, Pressable, type TextInputProps } from 'react-native';
import { UIText } from './Text';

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
      <View className={`w-full ${containerClassName}`}>
        {label && (
          <UIText variant="label" className="mb-1.5 text-neutral-700 dark:text-neutral-300">
            {label}
          </UIText>
        )}

        <View
          className={[
            'flex-row items-center rounded-xl border bg-neutral-50 dark:bg-neutral-800',
            hasError
              ? 'border-red-500'
              : focused
                ? 'border-primary-500'
                : 'border-neutral-200 dark:border-neutral-700',
          ].join(' ')}
        >
          {leftIcon && <View className="pl-3">{leftIcon}</View>}

          <TextInput
            ref={ref}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
            placeholderTextColor="#94a3b8"
            className={`flex-1 px-4 py-3.5 text-base font-sans text-neutral-900 dark:text-neutral-100 ${className}`}
            {...props}
          />

          {rightIcon && (
            <Pressable onPress={onRightIconPress} className="pr-3">
              {rightIcon}
            </Pressable>
          )}
        </View>

        {(error || hint) && (
          <UIText
            variant="caption"
            className={`mt-1 ${hasError ? 'text-red-500' : 'text-neutral-500 dark:text-neutral-400'}`}
          >
            {error ?? hint}
          </UIText>
        )}
      </View>
    );
  },
);

Input.displayName = 'Input';
