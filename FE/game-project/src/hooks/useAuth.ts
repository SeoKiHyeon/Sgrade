"use client";

import { useEffect, useRef } from 'react';
import { usePrivy, useIdentityToken } from '@privy-io/react-auth';
import { useUserStore } from '@/store/useUserStore';
import { useGameStore } from '@/store/useGameStore';
import client from '@/lib/axios';
import { setTokenRefresher } from '@/lib/axios';
import { useRouter } from 'next/navigation';
import { sendGAEvent } from '@/lib/gtag';
import { createInitialDemoCards } from '@/lib/tutorialData';

export const useAuth = () => {
  const { ready, authenticated, user, getAccessToken } = usePrivy();
  const { identityToken } = useIdentityToken();
  const { setAuth, setProfile, clearUser, updateAccessToken, isAuthenticated } = useUserStore();
  const router = useRouter();
  const isprocessing = useRef(false);

  // Axios 인터셉터에 토큰 갱신 함수 등록
  useEffect(() => {
    setTokenRefresher(getAccessToken);
    return () => setTokenRefresher(null);
  }, [getAccessToken]);

  // 30분마다 토큰 사전 갱신 (방치형 게임 세션 유지)
  useEffect(() => {
    if (!isAuthenticated) return;
    const REFRESH_INTERVAL = 30 * 60 * 1000; // 30분
    const id = setInterval(async () => {
      try {
        const newToken = await getAccessToken();
        if (newToken) updateAccessToken(newToken);
      } catch {
        // 갱신 실패 시 인터셉터가 다음 요청에서 처리
      }
    }, REFRESH_INTERVAL);
    return () => clearInterval(id);
  }, [isAuthenticated, getAccessToken, updateAccessToken]);

  // Problem 3: 토큰 준비 상태 디버그 로그
  useEffect(() => {
    console.log('[Auth] state check:', {
      ready,
      authenticated,
      isAuthenticated,
      hasIdentityToken: !!identityToken,
      hasUser: !!user,
    });
  }, [ready, authenticated, isAuthenticated, identityToken, user]);

  // [SKELETON DEMO] Privy 로그인 없이 즉시 mock 로그인
  useEffect(() => {
    isprocessing.current = true;
    console.log("[Auth] HACK: Skeleton Demo Auto Mock Login - resetting all state");
    // 매 새로고침마다 완전히 초기화
    useGameStore.setState({
      gold: 300000,
      coffee: 0,
      nickname: '최수원',
      gameStatus: 'IDLE',
      quests: [
        { id: 0, status: 'IDLE', isLocked: false, endTime: null, endAt: null, reward: 20000, title: '', questId: null, questType: null, requiredLevel: 0, unlockCostGold: 50000 },
        { id: 1, status: 'IDLE', isLocked: true,  endTime: null, endAt: null, reward: 20000, title: '', questId: null, questType: null, requiredLevel: 2, unlockCostGold: 50000 },
        { id: 2, status: 'IDLE', isLocked: true,  endTime: null, endAt: null, reward: 20000, title: '', questId: null, questType: null, requiredLevel: 3, unlockCostGold: 50000 },
        { id: 3, status: 'IDLE', isLocked: true,  endTime: null, endAt: null, reward: 20000, title: '', questId: null, questType: null, requiredLevel: 4, unlockCostGold: 50000 },
        { id: 4, status: 'IDLE', isLocked: true,  endTime: null, endAt: null, reward: 20000, title: '', questId: null, questType: null, requiredLevel: 5, unlockCostGold: 50000 },
      ],
      tutorialActive: false,
      tutorialQuestStep: null,
      tutorialQuestScriptVisible: false,
      tutorialGachaCount: 0,
      tutorialCards: createInitialDemoCards(),
      tutorialEnhanceCount: 0,
      tutorialScriptId: null,
      tutorialAccessPage: null,
      tutorialQuestTimerActive: false,
      tutorialIsNewUser: false,
      activeRewardModal: null,
      completeQuestTrigger: null,
      questFetchTrigger: null,
    });
    setAuth("dummy-token", { isNewUser: false, nickname: '최수원' });
    setProfile({ nickname: '최수원', level: 1, gold: 300000, coin: 0 });
    router.push('/');
    isprocessing.current = false;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { authenticated, user };
};
