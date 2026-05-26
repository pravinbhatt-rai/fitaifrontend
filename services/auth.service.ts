import { api } from './api';
import type { LoginFormData } from '@/utils/validation';
import type { User } from '@/types/user';

interface BackendAuthResponse {
  access_token: string;
  token_type: string;
  user: User;
}

export interface NormalisedAuthResponse {
  user: User;
  tokens: {
    token: string;
    refreshToken: string;
  };
}

function normalise(raw: BackendAuthResponse): NormalisedAuthResponse {
  return {
    user: raw.user,
    tokens: {
      token: raw.access_token,
      refreshToken: raw.access_token,
    },
  };
}

export const authService = {
  login: async (data: LoginFormData): Promise<NormalisedAuthResponse> => {
    const response = await api.post<BackendAuthResponse>('/api/user/login', data);
    return normalise(response.data);
  },

  register: async (data: Omit<LoginFormData, 'confirmPassword'>): Promise<NormalisedAuthResponse> => {
    const response = await api.post<BackendAuthResponse>('/api/user/register', data);
    return normalise(response.data);
  },

  logout: async (): Promise<void> => {
    try { await api.post('/api/user/logout'); } catch { /* ignore */ }
  },

  getMe: async (): Promise<BackendAuthResponse['user']> => {
    const response = await api.get<BackendAuthResponse['user']>('/api/user/me');
    return response.data;
  },
};
