"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useGameStore } from "@/store/useGameStore";
import { useUserStore } from "@/store/useUserStore";

declare global {
  interface Window {
    Kakao: any;
  }
}

const GameCanvas = dynamic(() => import("@/components/GameCanvas"), { ssr: false });
const MainHUD = dynamic(() => import("@/components/MainHUD"), { ssr: false });

const KAKAO_REDIRECT_URI = process.env.NEXT_PUBLIC_KAKAO_REDIRECT_URI!;
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export default function Home() {
  const { isAuthenticated, isNewUser, nickname } = useUserStore();
  const { gameStatus, setNickname, startGame, setGameStatus, isHUDModalOpen, setTutorialActive, setTutorialIsNewUser } = useGameStore();
  const [guestLoading, setGuestLoading] = useState(false);

  const kakaoLogin = () => {
    const redirectUri = KAKAO_REDIRECT_URI || `${window.location.origin}/auth/callback`;

    if (!window.Kakao) {
      console.error('[Kakao] SDK not loaded');
      return;
    }

    if (!window.Kakao.isInitialized()) {
      const jsKey = process.env.NEXT_PUBLIC_KAKAO_JS_KEY;
      if (!jsKey) {
        console.error('[Kakao] JS key not set');
        return;
      }
      window.Kakao.init(jsKey);
    }

    window.Kakao.Auth.authorize({ redirectUri });
  };

  const guestLogin = async () => {
    setGuestLoading(true);
    try {
      const { getDeviceId } = await import('@/lib/deviceId');
      const deviceId = await getDeviceId();

      const res = await fetch(`${API_URL}/api/v1/auth/guest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deviceId }),
      });
      const data = await res.json();

      if (data.success) {
        const { accessToken, refreshToken, newUser: isNewUser } = data.data;
        useUserStore.getState().setAuth(accessToken, { isNewUser, isGuest: true });
        if (refreshToken) useUserStore.getState().updateRefreshToken(refreshToken);

        if (isNewUser) {
          sessionStorage.setItem('tutorialPending', '1');
          window.location.href = '/onboarding';
          return;
        }

        // 기존 게스트: 프로필 로드
        const { default: client } = await import('@/lib/axios');
        try {
          const profileRes = await client.get('/api/v1/users/me', {
            headers: { Authorization: `Bearer ${accessToken}` },
          });
          if (profileRes.data.success) {
            useUserStore.getState().setProfile(profileRes.data.data);
            const { gold, coin, nickname: nick } = profileRes.data.data;
            useGameStore.getState().setResources(gold, coin);
            if (nick) useGameStore.getState().setNickname(nick);
          }
        } catch {}
      } else {
        console.error('[GuestLogin] failed:', data);
      }
    } catch (err) {
      console.error('[GuestLogin] error:', err);
    } finally {
      setGuestLoading(false);
    }
  };

  useEffect(() => {
    if (isAuthenticated && isNewUser === false && gameStatus !== 'PLAYING') {
      if (nickname) setNickname(nickname);
      if (sessionStorage.getItem('tutorialPending') === '1') {
        sessionStorage.removeItem('tutorialPending');
        setTutorialIsNewUser(true);
        setTutorialActive(true);
      }
      startGame();
    }
    if (!isAuthenticated && gameStatus === 'PLAYING') {
      setGameStatus('IDLE');
    }
  }, [isAuthenticated, isNewUser, nickname, gameStatus, setNickname, startGame, setGameStatus, setTutorialActive]);

  return (
    <main className="absolute inset-0 overflow-hidden bg-black text-white font-dot">
      {/* 게임 캔버스 */}
      <div className="absolute inset-0 z-0">
        <GameCanvas />
      </div>

      {/* 로그인 전 배경 이미지 */}
      {!isAuthenticated && (
        <div className="absolute inset-0 z-[1]">
          <img
            src="/assets/001/city_bg.webp"
            alt=""
            className="w-full h-full object-cover"
            draggable={false}
          />
        </div>
      )}

      {/* 로그인 버튼 */}
      {!isAuthenticated && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center gap-3 p-4 translate-y-[105px]">
          <button
            onClick={kakaoLogin}
            className="flex items-center gap-3 bg-[#FEE500] text-[#3C1E1E] px-5 py-2.5 rounded text-base font-semibold font-sans transition-colors shadow hover:bg-[#F0D800] active:bg-[#E8CE00]"
          >
            <img src="/assets/kakao_logo.svg" alt="Kakao" className="w-5 h-5" />
            <span>카카오로 계속하기</span>
          </button>
          <button
            onClick={guestLogin}
            disabled={guestLoading}
            className="flex items-center gap-3 bg-white text-[#3C1E1E] px-5 py-2.5 rounded text-base font-semibold font-sans transition-colors shadow hover:bg-gray-100 active:bg-gray-200 disabled:opacity-60 disabled:cursor-not-allowed"
          >
            {guestLoading ? '로그인 중...' : '게스트로 시작하기'}
          </button>
        </div>
      )}

      {/* HUD 모달 오픈 시 Phaser 캔버스 클릭 차단 */}
      {isHUDModalOpen && (
        <div className="fixed inset-0 z-[35] pointer-events-auto" />
      )}

      {/* 메인 HUD (PLAYING) */}
      {gameStatus === "PLAYING" && (
        <div className="absolute inset-0 z-40 pointer-events-none">
          <MainHUD />
        </div>
      )}
    </main>
  );
}
