"use client";

import { useState } from "react";
import { useGameStore } from "@/store/useGameStore";

interface RankingModalProps {
  onClose: () => void;
}

type TabType = "GOLD" | "STATS" | "CARD";

// [SKELETON DEMO] 더미 랭킹 데이터
const DUMMY_GOLD_RANKINGS = [
  { rank: 1, nickname: '전설의개발자', gold: 9850000 },
  { rank: 2, nickname: '스타트업킹', gold: 7320000 },
  { rank: 3, nickname: '풀스택마스터', gold: 6540000 },
  { rank: 4, nickname: '코딩머신123', gold: 4980000 },
  { rank: 5, nickname: '나는S급이다', gold: 3720000 },
  { rank: 6, nickname: '개발자지망생', gold: 2650000 },
  { rank: 7, nickname: '밤샘코더', gold: 1830000 },
  { rank: 8, nickname: '배포왕', gold: 1420000 },
  { rank: 9, nickname: '버그헌터', gold: 980000 },
  { rank: 10, nickname: '주니어개발러', gold: 620000 },
];

const DUMMY_STATS_RANKINGS = [
  { rank: 1, nickname: '전설의개발자', statTotal: 4820 },
  { rank: 2, nickname: '풀스택마스터', statTotal: 4350 },
  { rank: 3, nickname: '스타트업킹', statTotal: 3980 },
  { rank: 4, nickname: '나는S급이다', statTotal: 3510 },
  { rank: 5, nickname: '코딩머신123', statTotal: 3120 },
  { rank: 6, nickname: '배포왕', statTotal: 2740 },
  { rank: 7, nickname: '밤샘코더', statTotal: 2380 },
  { rank: 8, nickname: '버그헌터', statTotal: 1950 },
  { rank: 9, nickname: '개발자지망생', statTotal: 1620 },
  { rank: 10, nickname: '주니어개발러', statTotal: 1240 },
];

const DUMMY_CARD_RANKINGS = [
  { rank: 1, nickname: '전설의개발자', sCount: 8, aCount: 15 },
  { rank: 2, nickname: '나는S급이다', sCount: 6, aCount: 18 },
  { rank: 3, nickname: '풀스택마스터', sCount: 5, aCount: 20 },
  { rank: 4, nickname: '스타트업킹', sCount: 4, aCount: 16 },
  { rank: 5, nickname: '코딩머신123', sCount: 3, aCount: 14 },
  { rank: 6, nickname: '배포왕', sCount: 2, aCount: 17 },
  { rank: 7, nickname: '밤샘코더', sCount: 2, aCount: 12 },
  { rank: 8, nickname: '버그헌터', sCount: 1, aCount: 10 },
  { rank: 9, nickname: '개발자지망생', sCount: 0, aCount: 8 },
  { rank: 10, nickname: '주니어개발러', sCount: 0, aCount: 6 },
];

export default function RankingModal({ onClose }: RankingModalProps) {
  const [activeTab, setActiveTab] = useState<TabType>("GOLD");
  const nickname = useGameStore(s => s.nickname);

  // [SKELETON DEMO] 탭에 따라 더미 데이터 반환
  const rankings =
    activeTab === "GOLD" ? DUMMY_GOLD_RANKINGS :
    activeTab === "STATS" ? DUMMY_STATS_RANKINGS :
    DUMMY_CARD_RANKINGS;

  // 내 순위: 닉네임 기준으로 더미 데이터에서 탐색, 없으면 마지막 순위 밑에 표시
  const myRanking = (() => {
    if (!nickname) return null;
    const found = rankings.find(r => r.nickname === nickname);
    if (found) return found;
    return activeTab === "GOLD"
      ? { rank: rankings.length + 1, nickname, gold: 100000 }
      : activeTab === "STATS"
      ? { rank: rankings.length + 1, nickname, statTotal: 0 }
      : { rank: rankings.length + 1, nickname, sCount: 0, aCount: 6 };
  })();

  const renderRankingItem = (item: any, isMe = false) => {
    const rankLabel = item.rank <= 3 ? ['🥇', '🥈', '🥉'][item.rank - 1] : `${item.rank}위`;

    let content = null;
    if (activeTab === "GOLD") {
      content = (
        <div className="flex justify-between items-center w-full">
          <span className="text-slate-900 text-base">{item.nickname}</span>
          <span className="text-[#ff9900] font-bold drop-shadow-sm text-base">{item.gold?.toLocaleString() || 0} G</span>
        </div>
      );
    } else if (activeTab === "STATS") {
      content = (
        <div className="flex justify-between items-center w-full">
          <span className="text-slate-900 text-base">{item.nickname}</span>
          <span className="text-blue-600 font-bold drop-shadow-sm text-base">합계: {item.statTotal?.toLocaleString() || 0}</span>
        </div>
      );
    } else if (activeTab === "CARD") {
      content = (
        <div className="flex justify-between items-center w-full">
          <span className="text-slate-900 text-base">{item.nickname}</span>
          <div className="flex gap-4 items-center">
            <span className="text-orange-500 font-bold text-sm">S: {item.sCount || 0}</span>
            <span className="text-blue-400 font-bold text-sm">A: {item.aCount || 0}</span>
          </div>
        </div>
      );
    }

    return (
      <div key={`${activeTab}-${item.rank}-${item.nickname}`} className={`flex items-center mb-3 p-3 border-2 border-[#6b859e] ${isMe ? 'bg-yellow-100/90' : 'bg-white/70'}`}>
        <span className={`w-10 text-center text-base mr-5 flex-shrink-0 ${item.rank <= 3 ? 'text-yellow-600 drop-shadow-sm text-xl' : 'text-slate-800'}`}>
          {rankLabel}
        </span>
        {content}
        {isMe && <span className="ml-2 text-xs text-yellow-700 flex-shrink-0">나</span>}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center bg-[#8ea4b8]/80 font-dot font-bold pointer-events-auto" onClick={onClose} onPointerDown={e => e.stopPropagation()}>
      <div className="bg-[#b0c4de] p-7 border-4 border-[#6b859e] w-[500px] max-w-[90%] h-[550px] max-h-[85%] flex flex-col shadow-[8px_8px_0px_#4a5d73] relative" onClick={e => e.stopPropagation()} onPointerDown={e => e.stopPropagation()}>

        <button onClick={onClose} className="absolute top-2 right-4 text-white hover:text-red-600 text-3xl drop-shadow-md">
          &times;
        </button>

        <h2 className="text-slate-900 font-bold text-3xl mb-7 text-center">랭킹</h2>

        <div className="flex gap-2 mb-5">
          <button
            onClick={() => setActiveTab("GOLD")}
            className={`flex-1 py-3 text-base border-2 border-slate-600 transition-colors ${activeTab === 'GOLD' ? 'bg-[#ffcc00] text-black shadow-inner shadow-black/20' : 'bg-[#6b859e] text-white hover:bg-[#8ea4b8]'}`}
          >
            누적 골드
          </button>
          <button
            onClick={() => setActiveTab("STATS")}
            className={`flex-1 py-3 text-base border-2 border-slate-600 transition-colors ${activeTab === 'STATS' ? 'bg-[#4a90e2] text-white shadow-inner shadow-black/20' : 'bg-[#6b859e] text-white hover:bg-[#8ea4b8]'}`}
          >
            능력치 총합
          </button>
          <button
            onClick={() => setActiveTab("CARD")}
            className={`flex-1 py-3 text-base border-2 border-slate-600 transition-colors ${activeTab === 'CARD' ? 'bg-[#5daf53] text-white shadow-inner shadow-black/20' : 'bg-[#6b859e] text-white hover:bg-[#8ea4b8]'}`}
          >
            소지 카드별
          </button>
        </div>

        <div className="flex-1 overflow-y-auto bg-[#8ea4b8] border-2 border-[#6b859e] p-4 pr-6 custom-scrollbar">
          <>
            {rankings.map((item) => renderRankingItem(item))}
            {myRanking && (
              <>
                <div className="border-t-2 border-dashed border-white/60 my-3" />
                <p className="text-white/80 text-xs mb-2">내 순위</p>
                {renderRankingItem(myRanking, true)}
              </>
            )}
          </>
        </div>
      </div>
    </div>
  );
}