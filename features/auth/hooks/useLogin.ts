import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'expo-router';
import { authService } from '@/services/auth.service';
import { useAuthStore } from '@/store/auth.store';
import { useToast } from '@/hooks/useToast';
import type { LoginFormData } from '@/utils/validation';

export function useLogin() {
  const router = useRouter();
  const setAuth = useAuthStore((s) => s.setAuth);
  const setOnboarded = useAuthStore((s) => s.setOnboarded);
  const toast = useToast();

  return useMutation({
    mutationFn: (data: LoginFormData) => authService.login(data),
    onSuccess: (res) => {
      setAuth(res.user, res.tokens.token, res.tokens.refreshToken);
      setOnboarded(true);
      router.replace('/(tabs)');
    },
    onError: (error: { response?: { data?: { message?: string } } }) => {
      const message = error.response?.data?.message ?? 'Login failed. Please try again.';
      toast.error({ title: message });
    },
  });
}
