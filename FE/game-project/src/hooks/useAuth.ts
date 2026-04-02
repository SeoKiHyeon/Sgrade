"use client";

import { useEffect } from 'react';
import { useUserStore } from '@/store/useUserStore';
import { setTokenRefresher } from '@/lib/axios';

export const useAuth = () => {
  const { isAuthenticated } = useUserStore();

  useEffect(() => {
    setTokenRefresher(async () => {
      return useUserStore.getState().accessToken ?? null;
    });
    return () => setTokenRefresher(null);
  }, []);

  return { authenticated: isAuthenticated };
};
