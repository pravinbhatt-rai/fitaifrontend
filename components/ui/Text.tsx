import React from 'react';
import { Text, type TextProps } from 'react-native';

type Variant = 'h1' | 'h2' | 'h3' | 'h4' | 'body' | 'bodySmall' | 'caption' | 'label';

interface UITextProps extends TextProps {
  variant?: Variant;
  muted?: boolean;
  className?: string;
}

const variantClasses: Record<Variant, string> = {
  h1: 'text-4xl font-sans-bold leading-tight',
  h2: 'text-3xl font-sans-bold leading-tight',
  h3: 'text-2xl font-sans-semibold leading-snug',
  h4: 'text-xl font-sans-semibold leading-snug',
  body: 'text-base font-sans leading-relaxed',
  bodySmall: 'text-sm font-sans leading-relaxed',
  caption: 'text-xs font-sans leading-normal',
  label: 'text-sm font-sans-medium leading-normal',
};

export function UIText({ variant = 'body', muted = false, className = '', children, ...props }: UITextProps) {
  return (
    <Text
      className={[
        variantClasses[variant],
        muted
          ? 'text-neutral-500 dark:text-neutral-400'
          : 'text-neutral-900 dark:text-neutral-100',
        className,
      ].join(' ')}
      {...props}
    >
      {children}
    </Text>
  );
}
