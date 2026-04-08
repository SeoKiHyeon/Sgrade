import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface UserState {
  accessToken: string | null;
  refreshToken: string | null;
  isNewUser: boolean | null;
  isAuthenticated: boolean;
  isGuest: boolean;
  nickname: string | null;
  level: number;
  gold: number;
  coin: number;

  // Actions
  setAuth: (accessToken: string, data: { isNewUser: boolean; nickname?: string; isGuest?: boolean; [key: string]: any }) => void;
  updateRefreshToken: (token: string) => void;
  setProfile: (data: { nickname: string; level: number; gold: number; coin: number }) => void;
  setNickname: (nickname: string) => void;
  finalizeOnboarding: () => void;
  clearUser: () => void;
  updateAccessToken: (token: string) => void;
}

export const useUserStore = create<UserState>()(
  persist(
    (set) => ({
      accessToken: null,
      refreshToken: null,
      isNewUser: null,
      isAuthenticated: false,
      isGuest: false,
      nickname: null,
      level: 1,
      gold: 0,
      coin: 0,

      updateRefreshToken: (token) => set({ refreshToken: token }),

      setAuth: (accessToken, data) => set({
        accessToken,
        isNewUser: data.isNewUser ?? null,
        nickname: data.nickname || null,
        isAuthenticated: true,
        isGuest: data.isGuest ?? false,
      }),

      setProfile: (data) => set({
        nickname: data.nickname,
        level: data.level,
        gold: data.gold,
        coin: data.coin,
      }),

      setNickname: (nickname) => set({ nickname }),

      finalizeOnboarding: () => set({ isNewUser: false }),

      updateAccessToken: (token) => set({ accessToken: token }),

      clearUser: () => set({
        accessToken: null,
        refreshToken: null,
        isNewUser: null,
        isAuthenticated: false,
        isGuest: false,
        nickname: null,
        level: 1,
        gold: 0,
        coin: 0,
      }),
    }),
    {
      name: 'user-storage',
      // accessToken, isAuthenticated, isNewUser 도 유지 (카카오 SDK 방식은 세션 별도 없음)
      partialize: (state) => ({
        accessToken: state.accessToken,
        refreshToken: state.refreshToken,
        isAuthenticated: state.isAuthenticated,
        isNewUser: state.isNewUser,
        isGuest: state.isGuest,
        nickname: state.nickname,
        level: state.level,
        gold: state.gold,
        coin: state.coin,
      }),
    }
  )
);
