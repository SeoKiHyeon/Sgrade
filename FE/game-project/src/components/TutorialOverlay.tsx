"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useGameStore } from "@/store/useGameStore";

// ──────────────────────────────────────────
// 타입
// ──────────────────────────────────────────
interface DialogLine {
  speaker: string;
  text: string;
  avatar: string;
}

interface StepConfig {
  step: number;
  dialogs: DialogLine[];
  /** 대화가 끝난 뒤 보여줄 행동 안내 문구 */
  actionHint: string;
  /** 행동 버튼 클릭 시 이동할 페이지 */
  nextPage: string;
}

// ──────────────────────────────────────────
// 에셋 경로
// ──────────────────────────────────────────
const A = '/assets/tutorial';
const NPC  = (n: number) => `${A}/tutorialNPC_00${n}.webp`;
const CHAR = (n: number) => `${A}/tutorialCharacter_00${n}.webp`;
const MODAL = `${A}/tutorialModal_000.webp`;

// ──────────────────────────────────────────
// 스텝별 대화 & 설정
// ──────────────────────────────────────────
const STEPS: StepConfig[] = [
  {
    step: 1,
    // /gacha 페이지 — 팀 빌딩 (D등급 3장 자동 지급)
    dialogs: [
      { speaker: "박코딩",  avatar: NPC(0),  text: "안녕하세요, 대표님! 저는 박코딩이라고 합니다. 앞으로 잘 부탁드려요!" },
      { speaker: "박코딩",  avatar: NPC(0),  text: "스타트업을 시작하려면 먼저 팀이 필요해요. 전단지 뽑기로 개발자 3명을 영입해드릴게요!" },
      { speaker: "박코딩",  avatar: NPC(1),  text: "D등급이지만 걱정 마세요. 강화와 합성으로 얼마든지 키울 수 있답니다!" },
    ],
    actionHint: "카드를 확인했으면 첫 퀘스트를 시작해봅시다!",
    nextPage: "/quest",
  },
  {
    step: 2,
    // /quest 페이지 — 프로젝트 진행 (첫 번째 퀘스트)
    dialogs: [
      { speaker: "박코딩",  avatar: NPC(1),  text: "팀이 생겼으니 첫 프로젝트를 시작해봅시다!" },
      { speaker: "박코딩",  avatar: NPC(1),  text: "책상을 클릭하면 퀘스트를 선택할 수 있어요. 카드를 배치하고 시작해보세요!" },
      { speaker: "나",       avatar: CHAR(0), text: "(좋아, 처음이니까 해볼 만하겠지...)" },
    ],
    actionHint: "첫 번째 퀘스트를 진행해주세요! ↑ 책상을 클릭하세요",
    nextPage: "/quest",
  },
  {
    step: 3,
    // /quest 페이지 — 어려운 퀘스트 (두 번째 퀘스트)
    dialogs: [
      { speaker: "나",       avatar: CHAR(0), text: "첫 프로젝트 완료! 생각보다 잘 됐는데?" },
      { speaker: "박코딩",  avatar: NPC(2),  text: "대표님, 다음 클라이언트에서 연락이 왔어요. 이번엔 요구 스탯이 좀 더 높아요." },
      { speaker: "나",       avatar: CHAR(0), text: "...이 팀으로 될까? 일단 해보자." },
    ],
    actionHint: "두 번째 퀘스트를 진행해주세요! ↑ 책상을 클릭하세요",
    nextPage: "/enhance",
  },
  {
    step: 4,
    // /enhance 페이지 — 강화
    dialogs: [
      { speaker: "박코딩",  avatar: NPC(1),  text: "대표님, 카드를 강화하면 능력치를 올릴 수 있어요!" },
      { speaker: "박코딩",  avatar: NPC(1),  text: "퀘스트 보상으로 받은 골드로 강화를 한번 해봅시다!" },
      { speaker: "나",       avatar: CHAR(1), text: "강화라... 좋아, 어떻게 하는 건지 알아보자." },
    ],
    actionHint: "카드를 선택하고 강화를 진행해주세요! ↑",
    nextPage: "/quest",
  },
  {
    step: 5,
    // /quest 페이지 — 너무 어려운 퀘스트 (불가능)
    dialogs: [
      { speaker: "박코딩",  avatar: NPC(3),  text: "대표님... 새 의뢰가 들어왔는데요." },
      { speaker: "나",       avatar: CHAR(1), text: "어디 봐봐... 뭐야, 요구 스탯이 말도 안 되게 높잖아!" },
      { speaker: "박코딩",  avatar: NPC(3),  text: "현재 팀으로는 불가능해요. 카드를 합성해서 더 강한 직원을 만들어야 해요!" },
      { speaker: "나",       avatar: CHAR(1), text: "합성이라고? 그런 방법도 있었나. 어서 해보자." },
    ],
    actionHint: "합성 페이지로 이동합니다 →",
    nextPage: "/synthesis",
  },
  {
    step: 6,
    // /synthesis 페이지 — 합성
    dialogs: [
      { speaker: "박코딩",  avatar: NPC(2),  text: "두 장의 카드를 합치면 더 강한 새 카드가 탄생해요!" },
      { speaker: "박코딩",  avatar: NPC(2),  text: "합성을 완료하면 그 퀘스트도 클리어할 수 있을 거예요. 해봅시다!" },
      { speaker: "나",       avatar: CHAR(2), text: "이거라면... 진짜 S급을 향한 첫 걸음이 되겠는데!" },
    ],
    actionHint: "합성을 완료해주세요! ↑",
    nextPage: "/",
  },
];

// ──────────────────────────────────────────
// 컴포넌트
// ──────────────────────────────────────────
interface TutorialOverlayProps {
  /** 이 페이지에서 담당할 step 번호 */
  forStep: number;
}

export function TutorialOverlay({ forStep }: TutorialOverlayProps) {
  const router = useRouter();
  const { tutorialStep, setTutorialStep, isTutorialActive } = useGameStore();
  const [lineIndex, setLineIndex] = useState(0);
  const [showAction, setShowAction] = useState(false);

  const stepConfig = STEPS.find(s => s.step === forStep);

  // step이 바뀔 때 대화 초기화
  useEffect(() => {
    setLineIndex(0);
    setShowAction(false);
  }, [tutorialStep]);

  // 이 오버레이가 현재 step이 아니면 렌더링 안 함
  if (!isTutorialActive || tutorialStep !== forStep || !stepConfig) return null;

  const currentLine = stepConfig.dialogs[lineIndex];
  const isLastLine = lineIndex >= stepConfig.dialogs.length - 1;

  const handleNext = () => {
    if (showAction) return;
    if (!isLastLine) {
      setLineIndex(i => i + 1);
    } else {
      setShowAction(true);
    }
  };

  const handleAction = () => {
    const nextStep = tutorialStep + 1;
    setTutorialStep(nextStep);
    // step 7이면 튜토리얼 전체 완료 → 메인으로
    if (nextStep >= 7) {
      useGameStore.getState().setIsTutorialActive(false);
    }
    router.push(stepConfig.nextPage);
  };

  return (
    <>
      {/* 하단 영역 외 배경 어둡게 */}
      <div
        style={{
          position: 'fixed',
          inset: 0,
          bottom: 220,
          backgroundColor: 'rgba(0,0,0,0.35)',
          zIndex: 8999,
          pointerEvents: 'none',
        }}
      />

      {/* 대화 패널 */}
      <div
        onClick={handleNext}
        style={{
          position: 'fixed',
          bottom: 0,
          left: 0,
          right: 0,
          height: 220,
          zIndex: 9000,
          pointerEvents: 'auto',
          cursor: showAction ? 'default' : 'pointer',
          backgroundImage: `url('${MODAL}')`,
          backgroundSize: '100% 100%',
          backgroundRepeat: 'no-repeat',
          display: 'flex',
          alignItems: 'center',
          padding: '0 32px',
          gap: 20,
        }}
      >
        {/* 아바타 */}
        <img
          src={currentLine.avatar}
          alt={currentLine.speaker}
          style={{
            width: 160,
            height: 160,
            objectFit: 'contain',
            imageRendering: 'pixelated',
            flexShrink: 0,
          }}
        />

        {/* 텍스트 */}
        <div style={{ flex: 1, fontFamily: "'Stardust', sans-serif" }}>
          {/* 화자 이름 */}
          <div style={{ fontSize: 18, color: '#f1c40f', fontWeight: 'bold', marginBottom: 8 }}>
            {showAction ? '📌 다음 행동' : currentLine.speaker}
          </div>

          {!showAction ? (
            <>
              <div style={{ fontSize: 15, color: '#ffffff', lineHeight: 1.7 }}>
                {currentLine.text}
              </div>
              <div style={{ marginTop: 10, fontSize: 12, color: '#aaaaaa' }}>
                {isLastLine ? '클릭하면 행동 안내로 넘어갑니다 ▶' : '클릭하여 계속 ▶'}
              </div>
            </>
          ) : (
            <>
              <div style={{ fontSize: 15, color: '#ffe082', lineHeight: 1.7 }}>
                {stepConfig.actionHint}
              </div>
              <button
                onClick={(e) => { e.stopPropagation(); handleAction(); }}
                style={{
                  marginTop: 14,
                  padding: '8px 28px',
                  backgroundColor: '#f1c40f',
                  border: '3px solid #b8860b',
                  fontFamily: "'Stardust', sans-serif",
                  fontWeight: 'bold',
                  fontSize: 14,
                  cursor: 'pointer',
                  color: '#1a1a1a',
                }}
              >
                확인 →
              </button>
            </>
          )}
        </div>

        {/* 스텝 표시 */}
        <div
          style={{
            position: 'absolute',
            top: 12,
            right: 20,
            fontSize: 12,
            color: '#aaaaaa',
            fontFamily: "'Stardust', sans-serif",
          }}
        >
          STEP {tutorialStep} / 6
        </div>
      </div>
    </>
  );
}
