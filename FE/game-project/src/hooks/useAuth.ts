"use client";

import { useEffect, useRef } from 'react';
import { useUserStore } from '@/store/useUserStore';
import { useGameStore } from '@/store/useGameStore';
import { createInitialDemoCards } from '@/lib/tutorialData';

/**
 * [SKELETON DEMO] Privy / BE 인증 완전 제거.
 * 마운트 즉시 mock 유저로 세팅하고 게임을 PLAYING 상태로 전환한다.
 */
export const useAuth = () => {
  const { setAuth, setProfile } = useUserStore();
  const initDone = useRef(false);

  useEffect(() => {
    if (initDone.current) return;
    initDone.current = true;

    // 게임 상태 초기화 + 즉시 PLAYING
    useGameStore.setState({
      gold: 500000,
      coffee: 0,
      nickname: '최수원',
      gameStatus: 'PLAYING',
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
    setProfile({ nickname: '최수원', level: 1, gold: 500000, coin: 0 });
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { authenticated: true, user: null };
};
