"use client";

import { useEffect, useRef } from 'react';
import { useSession, getSession } from 'next-auth/react';
import { useUserStore } from '@/store/useUserStore';
import { useGameStore } from '@/store/useGameStore';
import client from '@/lib/axios';
import { setTokenRefresher } from '@/lib/axios';
import { useRouter } from 'next/navigation';
import { sendGAEvent } from '@/lib/gtag';

export const useAuth = () => {
  const { data: session, status } = useSession();
  const { setAuth, setProfile, clearUser, isAuthenticated } = useUserStore();
  const router = useRouter();
  const isprocessing = useRef(false);

  // Axios 인터셉터에 토큰 갱신 함수 등록 (NextAuth 세션에서 accessToken 추출)
  useEffect(() => {
    setTokenRefresher(async () => {
      const s = await getSession();
      return (s as any)?.accessToken ?? null;
    });
    return () => setTokenRefresher(null);
  }, []);

  useEffect(() => {
    const loginToBackend = async () => {
      if (status === 'loading') return;

      // 카카오 세션이 만료됐는데 앱은 로그인 상태인 경우 초기화
      if (status === 'unauthenticated' && isAuthenticated) {
        clearUser();
        router.push('/');
        return;
      }

      const accessToken = (session as any)?.accessToken as string | undefined;

      // NextAuth 인증은 됐지만 우리 서비스 로그인은 안 된 상태일 때 진행
      if (status === 'authenticated' && !isAuthenticated && accessToken && !isprocessing.current) {
        try {
          isprocessing.current = true;

          const response = await client.post(
            '/api/v1/auth/login',
            {},
            { headers: { Authorization: `Bearer ${accessToken}` } }
          );

          if (response.data.success) {
            setAuth(accessToken, response.data.data);
            sendGAEvent("login_success", {
              user_type: response.data.data.isNewUser ? "new" : "returning",
            });

            if (response.data.data.isNewUser) {
              router.push('/onboarding');
            } else {
              const profileRes = await client.get('/api/v1/users/me', {
                headers: { Authorization: `Bearer ${accessToken}` },
              });

              if (profileRes.data.success) {
                setProfile(profileRes.data.data);
                const { gold, coin, nickname } = profileRes.data.data;
                useGameStore.getState().setResources(gold, coin);
                useGameStore.getState().setNickname(nickname);
                useGameStore.getState().resetTutorialState();
              }

              try {
                const desksRes = await client.get('/api/v1/desks', {
                  headers: { Authorization: `Bearer ${accessToken}` },
                });
                if (desksRes.data.success) {
                  useGameStore.getState().setDesksFromApi(desksRes.data.data);
                }
              } catch (desksError) {
                console.error('[Desks] API error:', desksError);
              }

              try {
                const activeRes = await client.get('/api/v1/quests/active', {
                  headers: { Authorization: `Bearer ${accessToken}` },
                });
                if (activeRes.data.success && Array.isArray(activeRes.data.data)) {
                  useGameStore.getState().syncActiveQuests(activeRes.data.data);
                }
              } catch (activeError) {
                console.error('[ActiveQuests] API error:', activeError);
              }

              router.push('/');
            }
          }
        } catch (error: any) {
          // 이미 가입된 유저 → 프로필 조회 후 메인으로
          if (error.response?.status === 409 && error.response?.data?.error?.code === 'U002') {
            try {
              const profileRes = await client.get('/api/v1/users/me', {
                headers: { Authorization: `Bearer ${accessToken}` },
              });
              if (profileRes.data.success) {
                setAuth(accessToken, { isNewUser: false, nickname: profileRes.data.data.nickname });
                setProfile(profileRes.data.data);
                const { gold, coin, nickname } = profileRes.data.data;
                useGameStore.getState().setResources(gold, coin);
                useGameStore.getState().setNickname(nickname);
                useGameStore.getState().resetTutorialState();

                try {
                  const desksRes = await client.get('/api/v1/desks', {
                    headers: { Authorization: `Bearer ${accessToken}` },
                  });
                  if (desksRes.data.success) {
                    useGameStore.getState().setDesksFromApi(desksRes.data.data);
                  }
                } catch (desksError) {
                  console.error('[Desks] API error:', desksError);
                }

                try {
                  const activeRes = await client.get('/api/v1/quests/active', {
                    headers: { Authorization: `Bearer ${accessToken}` },
                  });
                  if (activeRes.data.success && Array.isArray(activeRes.data.data)) {
                    useGameStore.getState().syncActiveQuests(activeRes.data.data);
                  }
                } catch (activeError) {
                  console.error('[ActiveQuests] API error:', activeError);
                }

                router.push('/');
              }
            } catch (profileError) {
              console.error('[Auth] Profile fetch failed after 409:', profileError);
            }
            return;
          }
          console.error('[Auth] Backend login error:', error);
        } finally {
          isprocessing.current = false;
        }
      }
    };

    loginToBackend();
  }, [status, session, isAuthenticated, setAuth, setProfile, clearUser, router]);

  return { authenticated: status === 'authenticated', user: session?.user };
};
