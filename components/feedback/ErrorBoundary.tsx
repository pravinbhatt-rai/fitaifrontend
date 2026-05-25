import React, { Component, type ErrorInfo } from 'react';
import { View, Pressable } from 'react-native';
import { UIText } from '@/components/ui/Text';

interface Props {
  children: React.ReactNode;
  fallback?: React.ReactNode;
  onError?: (error: Error, info: ErrorInfo) => void;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    this.props.onError?.(error, info);
    if (__DEV__) {
      console.error('[ErrorBoundary]', error, info);
    }
  }

  reset = () => this.setState({ hasError: false, error: null });

  render() {
    if (this.state.hasError) {
      if (this.props.fallback) return this.props.fallback;

      return (
        <View className="flex-1 items-center justify-center px-8 gap-4">
          <UIText variant="h3" className="text-center">
            Something went wrong
          </UIText>
          <UIText muted className="text-center">
            {this.state.error?.message ?? 'An unexpected error occurred.'}
          </UIText>
          <Pressable
            onPress={this.reset}
            className="mt-2 bg-primary-500 px-6 py-3 rounded-xl"
          >
            <UIText className="text-white font-sans-semibold">Try Again</UIText>
          </Pressable>
        </View>
      );
    }

    return this.props.children;
  }
}
