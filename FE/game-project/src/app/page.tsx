"use client";

import dynamic from "next/dynamic";
import { useEffect, useCallback } from "react";
import { useGameStore } from "@/store/useGameStore";
import { useUserStore } from "@/store/useUserStore";

const GameCanvas = dynamic(() => import("@/components/GameCanvas"), { ssr: false });
const MainHUD = dynamic(() => import("@/components/MainHUD"), { ssr: false });

const ASSET_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export default function Home() {
  const { isAuthenticated, isNewUser, nickname, setAuth } = useUserStore();
  const { gameStatus, setNickname, startGame, setGameStatus, isHUDModalOpen, setTutorialActive, setTutorialIsNewUser } = useGameStore();

  // 인증 완료 시 게임 상태 동기화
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

  const handleGuestLogin = useCallback(() => {
    setAuth('', { isNewUser: false, nickname: '게스트' });
  }, [setAuth]);

  return (
    <main className="absolute inset-0 overflow-hidden bg-black text-white font-dot">
      {/* 게임 캔버스 (배경, PLAYING 상태에서만 표시) */}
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

      {/* 로그인 버튼 */}
      {!isAuthenticated && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center p-4">
          <button
            onClick={handleGuestLogin}
            className="flex items-center gap-3 bg-white text-[#3c4043] px-5 py-2.5 rounded border border-[#dadce0] text-base font-semibold font-sans transition-colors shadow hover:bg-[#f8f9fa] hover:border-[#d2e3fc] active:bg-[#f1f3f4] translate-y-[105px]"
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
