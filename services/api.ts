import axios, {
  type AxiosInstance,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
} from 'axios';
import { Config } from '@/constants/config';
import { useAuthStore } from '@/store/auth.store';
import { useAppStore } from '@/store/app.store';

let isRefreshing = false;
let refreshQueue: Array<(token: string) => void> = [];

function processQueue(token: string) {
  refreshQueue.forEach((resolve) => resolve(token));
  refreshQueue = [];
}

async function tryRefreshToken(): Promise<string | null> {
  const { refreshToken, setToken, logout } = useAuthStore.getState();
  if (!refreshToken) {
    logout();
    return null;
  }

  try {
    const response = await axios.post<{ data: { token: string } }>(
      `${Config.apiUrl}/auth/refresh`,
      { refreshToken },
    );
    const newToken = response.data.data.token;
    setToken(newToken);
    return newToken;
  } catch {
    logout();
    return null;
  }
}

export const api: AxiosInstance = axios.create({
  baseURL: Config.apiUrl,
  timeout: Config.apiTimeout,
  headers: {
    'Content-Type': 'application/json',
    Accept: 'application/json',
  },
});

api.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = useAuthStore.getState().token;
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error),
);

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config as AxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && !originalRequest._retry) {
      if (isRefreshing) {
        return new Promise<string>((resolve) => {
          refreshQueue.push(resolve);
        }).then((token) => {
          if (originalRequest.headers) {
            originalRequest.headers.Authorization = `Bearer ${token}`;
          }
          return api(originalRequest);
        });
      }

      originalRequest._retry = true;
      isRefreshing = true;

      const newToken = await tryRefreshToken();
      isRefreshing = false;

      if (newToken) {
        processQueue(newToken);
        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
        }
        return api(originalRequest);
      }
    }

    const skipToast = (originalRequest as AxiosRequestConfig & { skipErrorToast?: boolean })
      .skipErrorToast;

    if (!skipToast && error.response?.status !== 401) {
      // Network error (no response) — can't reach the server.
      // Only show one toast; don't spam one per request.
      if (!error.response) {
        const alreadyShown = (globalThis as any).__networkErrorShown;
        if (!alreadyShown) {
          (globalThis as any).__networkErrorShown = true;
          useAppStore.getState().addToast({
            type: 'error',
            title: 'Cannot reach server — check Wi-Fi',
          });
          // Reset the flag after 8s so it can show again if needed
          setTimeout(() => { (globalThis as any).__networkErrorShown = false; }, 8000);
        }
      } else {
        const message =
          (error.response?.data as { message?: string })?.message ?? 'Something went wrong';
        useAppStore.getState().addToast({ type: 'error', title: message });
      }
    }

    return Promise.reject(error);
  },
);
