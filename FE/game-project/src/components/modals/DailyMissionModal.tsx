"use client";

import { useState, useEffect, useCallback, useMemo } from "react";
import { usePrivy } from "@privy-io/react-auth";
import { useUserStore } from "@/store/useUserStore";
import { useTokenBalance } from "@/hooks/useTokenBalance";
import api from "@/lib/axios";
import { useGameStore } from "@/store/useGameStore";

interface DailyMissionModalProps {
  onClose: () => void;
}

type MissionCategory = "QUEST" | "DRAW" | "SYNTHESIS" | "ENHANCEMENT";

interface MissionItem {
  missionId: string | number;
  name: string;
  category: MissionCategory;
  requiredCount: number;
  rewardToken: number;
  currentCount: number;
  completed: boolean;
  rewardClaimed: boolean;
}

interface DailyMissionStatus {
  missionDate: string;
}

const CATEGORY_ICON: Record<MissionCategory, string> = {
  QUEST:       "📋",
  DRAW:        "🎴",
  SYNTHESIS:   "⚗️",
  ENHANCEMENT: "⬆️",
};

const CATEGORY_LABEL: Record<MissionCategory, string> = {
  QUEST:       "퀘스트",
  DRAW:        "뽑기",
  SYNTHESIS:   "합성",
  ENHANCEMENT: "강화",
};

export default function DailyMissionModal({ onClose }: DailyMissionModalProps) {
  const { getAccessToken } = usePrivy();
  const { accessToken } = useUserStore();
  const { refetch: refetchCff } = useTokenBalance();

  const { missionCounts: rawCounts, missionClaimed: rawClaimed, claimMissionReward } = useGameStore();
  const [resultMsg, setResultMsg] = useState("");

  const missions: MissionItem[] = useMemo(() => {
    const missionCounts = rawCounts || { quest: 0, draw: 0, enhance: 0, synthesis: 0 };
    const missionClaimed = rawClaimed || {};
    
    const generateCategoryMissions = (
      categoryName: string,
      category: MissionCategory,
      currentCount: number,
      prefix: string
    ): MissionItem[] => {
      const counts = [1, 5, 10];
      const rewards = [5, 15, 45];
      return counts.map((req, i) => {
        const id = `${prefix}_${req}`;
        return {
          missionId: id,
          name: `${categoryName} ${req}회 진행`,
          category,
          requiredCount: req,
          rewardToken: rewards[i],
          currentCount: Math.min(currentCount, req),
          completed: currentCount >= req,
          rewardClaimed: !!missionClaimed[id],
        };
      });
    };

    const sortMissions = (list: MissionItem[]) => {
      return list.sort((a, b) => {
        if (a.completed && !a.rewardClaimed && (!b.completed || b.rewardClaimed)) return -1;
        if ((!a.completed || a.rewardClaimed) && b.completed && !b.rewardClaimed) return 1;
        if (a.rewardClaimed && !b.rewardClaimed) return 1;
        if (!a.rewardClaimed && b.rewardClaimed) return -1;
        return 0;
      });
    };

    const rawMissions = [
      ...generateCategoryMissions("퀘스트", "QUEST", missionCounts.quest, "Q"),
      ...generateCategoryMissions("뽑기", "DRAW", missionCounts.draw, "D"),
      ...generateCategoryMissions("강화", "ENHANCEMENT", missionCounts.enhance, "E"),
      ...generateCategoryMissions("합성", "SYNTHESIS", missionCounts.synthesis, "S"),
    ];

    return sortMissions(rawMissions);
  }, [rawCounts, rawClaimed]);

  const handleClaim = (mission: MissionItem) => {
    if (!mission.completed || mission.rewardClaimed) return;
    try {
      console.log("[DailyMission] HACK: Skipping claim API, forcing mock claim");
      
      const rewardToken = mission.rewardToken;
      claimMissionReward(String(mission.missionId), rewardToken);

      setResultMsg(`${rewardToken} 커피 보상이 수령되었습니다.`);
    } catch {
      setResultMsg("수령 중 오류가 발생했습니다. 잠시 후 다시 시도해주세요.");
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-[#8ea4b8]/80 font-dot font-bold pointer-events-auto pb-[calc(6cqw+10px)]"
      onClick={onClose}
      onPointerDown={e => e.stopPropagation()}
    >
      <div
        className="bg-[#b0c4de] p-7 border-4 border-[#6b859e] w-[580px] max-w-[90%] h-[580px] max-h-[85%] flex flex-col shadow-[8px_8px_0px_#4a5d73] relative"
        onClick={e => e.stopPropagation()}
        onPointerDown={e => e.stopPropagation()}
      >
        <button
          onClick={onClose}
          className="absolute top-2 right-4 text-white hover:text-red-600 text-3xl drop-shadow-md"
        >
          &times;
        </button>

        <h2 className="text-slate-900 font-bold text-3xl mb-2 text-center">데일리 미션</h2>
        <p className="text-center text-slate-600 text-sm mb-5">{new Date().toLocaleDateString()} 기준</p>

        <div className="flex-1 overflow-y-auto pr-2 custom-scrollbar space-y-3">
          {missions.length === 0 ? (
            <div className="text-center text-slate-600 py-10">미션 정보를 불러올 수 없습니다.</div>
          ) : (
            missions.map((mission) => {
              const canClaim = mission.completed && !mission.rewardClaimed;
              const progressPct = Math.min(100, Math.floor((mission.currentCount / mission.requiredCount) * 100));
              return (
                <div
                  key={mission.missionId}
                  className={`p-4 border-2 shadow-[4px_4px_0px_rgba(74,93,115,0.5)]
                    ${mission.rewardClaimed
                      ? "bg-[#8ea4b8] border-[#6b859e] text-slate-600"
                      : canClaim
                        ? "bg-green-100 border-green-600 text-slate-900 cursor-pointer active:translate-y-1 active:shadow-none"
                        : "bg-[#e2e8f0] border-slate-400 text-slate-800"
                    }`}
                  onClick={() => canClaim && handleClaim(mission)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xl">{CATEGORY_ICON[mission.category]}</span>
                      <span className="text-base font-bold">{mission.name}</span>
                      <span className="text-xs bg-[#6b859e] text-white px-2 py-0.5 rounded">
                        {CATEGORY_LABEL[mission.category]}
                      </span>
                    </div>
                    <div className="text-right shrink-0 ml-2">
                      {mission.rewardClaimed ? (
                        <span className="text-slate-500 text-sm">수령 완료</span>
                      ) : (
                        <span className="text-sm text-blue-700 font-bold">보상: {mission.rewardToken} 커피</span>
                      )}
                    </div>
                  </div>

                  {/* 진행률 바 */}
                  <div className="w-full bg-slate-300 rounded-full h-3 mb-1">
                    <div
                      className={`h-3 rounded-full transition-all ${mission.completed ? "bg-green-500" : "bg-blue-400"}`}
                      style={{ width: `${progressPct}%` }}
                    />
                  </div>
                  <div className="flex justify-between text-xs text-slate-600">
                    <span>{mission.currentCount} / {mission.requiredCount}</span>
                    {canClaim && (
                      <span className="text-green-600 font-bold animate-pulse">클릭하여 수령!</span>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* 결과 모달 */}
      {resultMsg && (
        <div className="fixed inset-0 z-[110] flex items-center justify-center bg-[#8ea4b8]/80 font-dot">
          <div className="bg-[#FFFCE4] border-4 border-[#6b859e] p-8 text-center max-w-sm shadow-[8px_8px_0px_#4a5d73]">
            <p className="text-xl mb-8 leading-relaxed text-slate-900 font-bold whitespace-pre-line">{resultMsg}</p>
            <button
              onClick={() => setResultMsg("")}
              className="w-full py-4 bg-[#ffcc00] text-black border-b-4 border-r-4 border-[#cc9900] active:border-0 active:translate-y-1 transition-all"
            >
              확인
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
