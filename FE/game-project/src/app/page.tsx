"use client";

import dynamic from "next/dynamic";
import { useEffect } from "react";
import { useGameStore } from "@/store/useGameStore";
import { useUserStore } from "@/store/useUserStore";
import { getDeviceId } from "@/lib/deviceId";

declare global {
  interface Window {
    Kakao: any;
  }
}

const GameCanvas = dynamic(() => import("@/components/GameCanvas"), { ssr: false });
const MainHUD = dynamic(() => import("@/components/MainHUD"), { ssr: false });

const ASSET_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';
const KAKAO_REST_API_KEY = process.env.NEXT_PUBLIC_KAKAO_REST_API_KEY!;
const KAKAO_REDIRECT_URI = process.env.NEXT_PUBLIC_KAKAO_REDIRECT_URI!;

export default function Home() {
  const { isAuthenticated, isNewUser, nickname } = useUserStore();
  const { gameStatus, setNickname, startGame, setGameStatus, isHUDModalOpen, setTutorialActive, setTutorialIsNewUser } = useGameStore();
  const kakaoLogin = () => {
    const redirectUri = KAKAO_REDIRECT_URI || `${window.location.origin}/auth/callback`;
    const url = new URL('https://kauth.kakao.com/oauth/authorize');
    url.searchParams.set('client_id', KAKAO_REST_API_KEY);
    url.searchParams.set('redirect_uri', redirectUri);
    url.searchParams.set('response_type', 'code');
    window.location.href = url.toString();
  };

  const guestLogin = async () => {
    const guestId = await getDeviceId();

    try {
      const res = await fetch(`${window.location.origin}/api/v1/auth/guest`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ deviceId: guestId }),
      });
      const data = await res.json();

      if (res.ok && data.success) {
        const { accessToken, refreshToken, isNewUser } = data.data;
        useUserStore.getState().setAuth(accessToken, { isNewUser, isGuest: true });
        if (refreshToken) useUserStore.getState().updateRefreshToken(refreshToken);
        useGameStore.getState().setNickname('게스트');
        useGameStore.getState().setResources(0, 0);
        useGameStore.getState().resetTutorialState();
        return;
      }
    } catch {
      // BE 미구현 시 로컬 모드로 폴백
    }

    // BE 없을 때 로컬 전용 폴백
    useUserStore.getState().setAuth('guest', { isNewUser: false, nickname: '게스트', isGuest: true });
    useGameStore.getState().setNickname('게스트');
    useGameStore.getState().setResources(0, 0);
    useGameStore.getState().resetTutorialState();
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
            src={`${ASSET_BASE}/assets/001/city_bg.webp`}
            alt=""
            className="w-full h-full object-cover"
            draggable={false}
          />
        </div>
      )}

      {/* 로그인 전 */}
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
            className="flex items-center gap-3 bg-white text-[#3C1E1E] px-5 py-2.5 rounded text-base font-semibold font-sans transition-colors shadow hover:bg-gray-100 active:bg-gray-200"
          >
            <span>게스트로 시작하기</span>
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
