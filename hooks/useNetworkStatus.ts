import { useEffect } from 'react';
import NetInfo from '@react-native-community/netinfo';
import { useAppStore } from '@/store/app.store';

export function useNetworkStatus() {
  const isOnline = useAppStore((s) => s.isOnline);
  const setOnlineStatus = useAppStore((s) => s.setOnlineStatus);

  useEffect(() => {
    const unsubscribe = NetInfo.addEventListener((state) => {
      setOnlineStatus(state.isConnected ?? true);
    });
    return unsubscribe;
  }, [setOnlineStatus]);

  return { isOnline };
}
