"use client";

import dynamic from "next/dynamic";
import { useGameStore } from "@/store/useGameStore";

const GameCanvas = dynamic(() => import("@/components/GameCanvas"), { ssr: false });
const MainHUD = dynamic(() => import("@/components/MainHUD"), { ssr: false });

/**
 * [SKELETON DEMO] 로그인/동기화 로직 전부 제거.
 * useAuth(AuthProvider)에서 즉시 PLAYING 상태로 세팅하므로 여기서는 렌더링만 담당.
 */
export default function Home() {
  const { gameStatus, isHUDModalOpen } = useGameStore();

  return (
    <main className="absolute inset-0 overflow-hidden bg-black text-white font-dot">
      {/* 게임 캔버스 */}
      <div className="absolute inset-0 z-0">
        <GameCanvas />
      </div>

      {/* HUD 모달 오픈 시 Phaser 캔버스 클릭 차단 */}
      {isHUDModalOpen && (
        <div className="fixed inset-0 z-[35] pointer-events-auto" />
      )}

      {/* 메인 HUD */}
      {gameStatus === "PLAYING" && (
        <div className="absolute inset-0 z-40 pointer-events-none">
          <MainHUD />
        </div>
      )}
    </main>
  );
}
