"use client";

import { useEffect } from 'react';
import { setTokenRefresher } from '@/lib/axios';
import { useUserStore } from '@/store/useUserStore';

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export const useAuth = () => {
  const { accessToken, refreshToken, isAuthenticated, isGuest } = useUserStore();

  useEffect(() => {
    // refresh token으로 access token 갱신
    const refreshAccessToken = async (): Promise<string | null> => {
      const currentRefresh = useUserStore.getState().refreshToken;
      if (!currentRefresh) return null;

      try {
        const res = await fetch(`${API_URL}/api/v1/auth/refresh`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ refreshToken: currentRefresh }),
        });
        const data = await res.json();
        if (data.success && data.data?.accessToken) {
          useUserStore.getState().updateAccessToken(data.data.accessToken);
          if (data.data.refreshToken) {
            useUserStore.getState().updateRefreshToken(data.data.refreshToken);
          }
          return data.data.accessToken;
        }
      } catch {
        // 갱신 실패 시 null 반환 → axios interceptor가 세션 만료 처리
      }
      return null;
    };

    setTokenRefresher(refreshAccessToken);
    return () => setTokenRefresher(null);
  }, [isAuthenticated]);

  return { authenticated: isAuthenticated, accessToken, isGuest };
};
