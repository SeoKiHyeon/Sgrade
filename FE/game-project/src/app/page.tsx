"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";
import { useSession, signIn, signOut } from "next-auth/react";
import { useGameStore } from "@/store/useGameStore";
import { useUserStore } from "@/store/useUserStore";

function LoadingDots() {
  const [count, setCount] = useState(1);
  useEffect(() => {
    const id = setInterval(() => setCount(c => c >= 3 ? 1 : c + 1), 400);
    return () => clearInterval(id);
  }, []);
  return <span className="inline-block w-10 text-left">{'.'.repeat(count)}</span>;
}

const GameCanvas = dynamic(() => import("@/components/GameCanvas"), { ssr: false });
const MainHUD = dynamic(() => import("@/components/MainHUD"), { ssr: false });

const ASSET_BASE = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8080';

export default function Home() {
  const { status } = useSession();
  const authenticated = status === 'authenticated';
  const ready = status !== 'loading';
  const { isAuthenticated, isNewUser, nickname } = useUserStore();
  const { gameStatus, setNickname, startGame, setGameStatus, isHUDModalOpen, setTutorialActive, setTutorialIsNewUser } = useGameStore();
  const [syncTimedOut, setSyncTimedOut] = useState(false);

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

  // 서버 동기화 20초 타임아웃
  useEffect(() => {
    const isSyncing = authenticated && !isAuthenticated;
    if (!isSyncing) {
      setSyncTimedOut(false);
      return;
    }
    const timer = setTimeout(() => setSyncTimedOut(true), 20000);
    return () => clearTimeout(timer);
  }, [authenticated, isAuthenticated]);

  if (!ready) {
    return (
      <div className="bg-black text-white h-screen flex items-center justify-center font-dot text-4xl">
        LOADING<LoadingDots />
      </div>
    );
  }

  // 카카오 인증은 됐지만 BE 연동 대기 중 (useAuth.ts가 처리)
  const isSyncing = authenticated && !isAuthenticated;

  return (
    <main className="absolute inset-0 overflow-hidden bg-black text-white font-dot">
      {/* 0. 게임 캔버스 (배경, PLAYING 상태에서만 표시) */}
      <div className="absolute inset-0 z-0">
        <GameCanvas />
      </div>

      {/* 0-1. 로그인/동기화 배경 이미지 (nginx static) */}
      {!authenticated && (
        <div className="absolute inset-0 z-[1]">
          <img
            src={`${ASSET_BASE}/assets/001/city_bg.webp`}
            alt=""
            className="w-full h-full object-cover"
            draggable={false}
          />
        </div>
      )}

      {/* 1. 로그인 전 */}
      {!authenticated && (
        <div className="absolute inset-0 z-50 flex flex-col items-center justify-center p-4">
          <button
            onClick={() => signIn('kakao')}
            className="flex items-center gap-3 bg-[#FEE500] text-[#3C1E1E] px-5 py-2.5 rounded text-base font-semibold font-sans transition-colors shadow hover:bg-[#F0D800] active:bg-[#E8CE00] translate-y-[105px]"
          >
            <img src="/assets/kakao_logo.svg" alt="Kakao" className="w-5 h-5" />
            <span>카카오로 계속하기</span>
          </button>
        </div>
      )}

      {/* 2. 서버 동기화 중 (카카오 로그인 완료 → BE 연동 대기) */}
      {isSyncing && !syncTimedOut && (
        <div className="absolute inset-0 z-[60] flex flex-col items-center justify-center bg-[#8ea4b8]/80 font-dot text-white">
          <div className="w-16 h-16 border-8 border-t-yellow-400 border-white/20 rounded-full animate-spin mb-6" />
          <p className="text-2xl animate-pulse drop-shadow-md font-bold text-yellow-100">서버와 동기화 중...</p>
        </div>
      )}

      {/* 2-1. 동기화 타임아웃 모달 */}
      {syncTimedOut && (
        <div className="absolute inset-0 z-[70] flex items-center justify-center bg-black/60 font-dot">
          <div className="bg-[#b0c4de] p-8 border-4 border-[#6b859e] shadow-[8px_8px_0px_#4a5d73] flex flex-col items-center gap-6 max-w-sm text-center">
            <p className="text-slate-900 font-bold text-xl">서버와의 연결이 끊어졌습니다.</p>
            <p className="text-slate-700 text-base">다시 접속해주세요.</p>
            <button
              onClick={() => { setSyncTimedOut(false); signOut(); }}
              className="px-6 py-2 bg-[#4a5d73] text-white border-2 border-[#2a3d53] shadow-[3px_3px_0px_#1a2d43] active:translate-y-0.5 active:shadow-none font-bold text-base"
            >
              확인
            </button>
          </div>
        </div>
      )}

      {/* HUD 모달 오픈 시 Phaser 캔버스 클릭 차단 */}
      {isHUDModalOpen && (
        <div className="fixed inset-0 z-[35] pointer-events-auto" />
      )}

      {/* 3. 메인 HUD (PLAYING) */}
      {gameStatus === "PLAYING" && (
        <div className="absolute inset-0 z-40 pointer-events-none">
          <MainHUD />
        </div>
      )}
    </main>
  );
}
