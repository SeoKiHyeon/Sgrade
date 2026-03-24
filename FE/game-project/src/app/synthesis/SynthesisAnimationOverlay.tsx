/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useRef } from "react";

// --- 타입 정의 ---
interface CardSkill {
  skillType: string;
  value: number;
}

interface CardListItem {
  cardId: number;
  grade: string;
  name: string;
  imageUrl: string;
  skill1: CardSkill;
  skill2: CardSkill;
  skill3: CardSkill;
}

interface Props {
  materialCards: CardListItem[];
  resultCard: CardListItem | null;
  isSuccess: boolean;
  onImmerse?: () => void;
  onShowResult: () => void;
  onComplete: () => void;
}

function createScenes(Phaser: any) {
  class SynthesisScene extends Phaser.Scene {
    private materialCards!: CardListItem[];
    private resultCard!: CardListItem | null;
    private isSuccess!: boolean;
    private onImmerseRef!: { current: (() => void) | undefined }; // Added
    private onShowResultRef!: { current: () => void };
    private onCompleteRef!: { current: () => void };

    private W: number = 1280;
    private H: number = 720;
    private CARD_W: number = 220; // 재료 카드는 약간 작게
    private CARD_H: number = 330;
    private RESULT_CARD_W: number = 333; // 결과 카드는 크게
    private RESULT_CARD_H: number = 500;
    private centerX: number = 640;
    private centerY: number = 360;

    private bg!: Phaser.GameObjects.Rectangle;
    private cardContainers: Phaser.GameObjects.Container[] = []; // Renamed from materialContainers
    private resultContainer!: Phaser.GameObjects.Container;

    constructor() {
      super({ key: 'SynthesisScene' });
    }

    init(data: any) {
      this.materialCards = data.materialCards; // Renamed
      this.resultCard = data.resultCard; // Renamed
      this.isSuccess = data.isSuccess;
      this.onImmerseRef = data.onImmerseRef; // Added
      this.onShowResultRef = data.onShowResultRef;
      this.onCompleteRef = data.onCompleteRef;
    }

    preload() {
      // 모든 재료 카드 이미지 로드
      this.materialCards.forEach((card, i) => { // Renamed
        this.load.image(`mat_${i}`, card.imageUrl);
      });
      // 결과 카드 이미지 로드
      if (this.resultCard) { // Renamed
        this.load.image("result_card", this.resultCard.imageUrl);
      }
    }

    create() {
      // 배경 투명
      this.bg = this.add.rectangle(this.centerX, this.centerY, this.W, this.H, 0x000000, 0).setDepth(0);

      // "합성 중..." 텍스트
      const titleText = this.add.text(this.centerX, 80, "합성 중...", {
        fontFamily: "'StardustS', 'Stardust', Arial, sans-serif",
        fontSize: "48px",
        color: "#ffffff",
        stroke: "#000000",
        strokeThickness: 6
      }).setOrigin(0.5).setAlpha(0);

      this.tweens.add({ targets: titleText, alpha: 1, duration: 500 });

      // 즉시 몰입 페이즈 시작 (UI 숨김)
      if (this.onImmerseRef.current) this.onImmerseRef.current();

      this.startSynthesisAnimation();

      // 1초 후: 뒤섞기 애니메이션 시작
      this.time.delayedCall(1000, () => {
        this.tweens.add({ targets: titleText, alpha: 0, duration: 300 });

        // 모든 카드를 중앙으로 모으고 뒤섞기 시작
        this.cardContainers.forEach((container, i) => {
          this.tweens.add({
            targets: container,
            x: this.centerX,
            y: this.centerY,
            rotation: Phaser.Math.DegToRad(Phaser.Math.Between(-360, 360)),
            duration: 500,
            ease: "Power2",
            onComplete: () => {
              // 뒤섞기(Shuffle) 반복
              this.tweens.add({
                targets: container,
                x: this.centerX + Phaser.Math.Between(-40, 40),
                y: this.centerY + Phaser.Math.Between(-40, 40),
                rotation: container.rotation + Phaser.Math.DegToRad(Phaser.Math.Between(-90, 90)),
                duration: 200,
                yoyo: true,
                repeat: 5, // 약 1.2초간 뒤섞기
                onComplete: i === 0 ? () => this.triggerFusionEffect() : undefined
              });
            }
          });
        });
      });
    }

    private startSynthesisAnimation() {
      const count = this.materialCards.length;
      const spacing = 260; // 카드 간격

      this.materialCards.forEach((card, i) => {
        const offsetX = (i - (count - 1) / 2) * spacing;
        const targetX = this.centerX + offsetX;
        const targetY = this.centerY;
        
        const startX = targetX;
        const startY = targetY + 200; // 강화처럼 아래에서 등장

        const sprite = this.add.sprite(0, 0, `mat_${i}`);
        sprite.setDisplaySize(this.CARD_W, this.CARD_H);

        const container = this.add.container(startX, startY, [sprite]);
        container.setSize(this.CARD_W, this.CARD_H);
        container.setAlpha(0);
        container.setDepth(10 + i);

        this.cardContainers.push(container);

        // 1. 재료 카드 등장
        this.tweens.add({
          targets: container,
          alpha: 1,
          x: targetX,
          y: targetY,
          duration: 600,
          delay: i * 150, // 순차적 등장
          ease: "Back.easeOut"
        });
      });
    }

    private triggerFusionEffect() {
      // 모든 카드 폭발하며 사라짐
      this.cardContainers.forEach(c => {
        this.tweens.add({ targets: c, scale: 0, alpha: 0, duration: 300 });
      });
      // 1. 파티클 수렴 효과
      this.add.particles(this.centerX, this.centerY, "energy_dot", {
        speed: { min: 200, max: 500 },
        scale: { start: 1, end: 0 },
        alpha: { start: 1, end: 0 },
        lifespan: 600,
        blendMode: 'ADD',
        frequency: -1
      });
      
      // 화면 흔들림
      this.cameras.main.shake(300, 0.015);

      // 화이트홀 연출 (화이트 서클이 커짐)
      const hole = this.add.circle(this.centerX, this.centerY, 10, 0xffffff, 1).setDepth(50);
      this.tweens.add({
        targets: hole,
        radius: 800,
        alpha: 0,
        duration: 800,
        ease: "Expo.easeOut",
        onComplete: () => {
          hole.destroy();
          // 실패든 성공이든 이제 카드를 똑같이 보여줌
          this.showResultCard();
        }
      });
    }

    private showResultCard() {
      if (!this.resultCard) return;

      const sprite = this.add.sprite(0, 0, "result_card");
      sprite.setDisplaySize(this.RESULT_CARD_W, this.RESULT_CARD_H);

      this.resultContainer = this.add.container(this.centerX, this.centerY, [sprite]);
      this.resultContainer.setSize(this.RESULT_CARD_W, this.RESULT_CARD_H);
      this.resultContainer.setScale(0);
      this.resultContainer.setDepth(60);

      // 결과 텍스트 (SUCCESS 또는 FAILED)
      const textStr = this.isSuccess ? "SUCCESS!" : "FAILED...";
      const textColor = this.isSuccess ? "#ffffff" : "#ff4444";
      const resultText = this.add.text(this.centerX, this.centerY - 280, textStr, {
        fontFamily: "'StardustS', 'Stardust', Arial, sans-serif",
        fontSize: "80px", fontStyle: "bold",
        color: textColor, stroke: "#000000", strokeThickness: 8,
      }).setOrigin(0.5, 0.5).setDepth(70).setScale(0).setAlpha(0);

      // 능력치 표시
      const statYPositions = [
        this.RESULT_CARD_H / 2 - this.RESULT_CARD_H * 0.27,
        this.RESULT_CARD_H / 2 - this.RESULT_CARD_H * 0.16,
        this.RESULT_CARD_H / 2 - this.RESULT_CARD_H * 0.06,
      ];
      
      const skills = [this.resultCard.skill1, this.resultCard.skill2, this.resultCard.skill3];
      skills.forEach((skill, i) => {
        const label = skill.skillType.toUpperCase() === 'DEVOPS' ? 'DEV' : skill.skillType.toUpperCase();
        const txt = this.add.text(0, statYPositions[i], `${label}  ${skill.value}`, {
          fontFamily: "StardustS, Stardust, Arial",
          fontSize: "30px", // 사용자가 요청한 크기 반영
          color: "#ffffff",
          stroke: "#000000",
          strokeThickness: 3,
        }).setOrigin(0.5, 1).setAlpha(0).setDepth(65);
        this.resultContainer.add(txt);
        this.tweens.add({ targets: txt, alpha: 1, duration: 400, delay: 1200 + i * 150 });
      });

      // 카드 팝 등장
      this.tweens.add({
        targets: this.resultContainer,
        scale: 1,
        duration: 600,
        ease: "Back.easeOut"
      });

      // 텍스트 팝 등장
      this.tweens.add({
        targets: resultText,
        scale: 1,
        alpha: 1,
        duration: 500,
        ease: "Back.easeOut"
      });

      // 1.5초 대기 후 왼쪽으로 쓱 밀어내기
      this.time.delayedCall(1500, () => {
        // 이동 시작과 동시에 모달창과 네비게이션 바를 페이드 인 (onShowResult 호출)
        this.onShowResultRef.current();

        // 결과 텍스트는 페이드 아웃
        this.tweens.add({ targets: resultText, alpha: 0, duration: 400 });
        
        // 카드는 왼쪽 정중앙 위치로 부드럽게 이동
        this.tweens.add({
          targets: this.resultContainer,
          x: this.centerX - 260, // 모달창(우측)을 위한 여백 확보
          duration: 700,
          ease: "Cubic.easeInOut"
        });
      });
    }
  }

  class BootScene extends Phaser.Scene {
    constructor() { super({ key: 'BootScene' }); }
    create(data: any) {
      // 에너지 도트 텍스처 생성
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xffffff, 1);
      g.fillCircle(4, 4, 4);
      g.generateTexture("energy_dot", 8, 8);
      g.destroy();

      this.scene.add("SynthesisScene", SynthesisScene, true, data);
    }
  }

  return [BootScene, SynthesisScene];
}

export function SynthesisAnimationOverlay({ materialCards, resultCard, isSuccess, onImmerse, onShowResult, onComplete }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const onImmerseRef = useRef(onImmerse);
  onImmerseRef.current = onImmerse;
  const onShowResultRef = useRef(onShowResult);
  onShowResultRef.current = onShowResult;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!containerRef.current) return;
    const el = containerRef.current;
    let game: any = null;
    let mounted = true;

    (async () => {
      const Phaser = (await import("phaser")).default;
      if (!mounted || !el) return;

      const [BootScene] = createScenes(Phaser);

      game = new Phaser.Game({
        type: Phaser.CANVAS,
        width: 1280,
        height: 720,
        transparent: true,
        parent: el,
        backgroundColor: '#00000000',
        banner: false,
        audio: { noAudio: true },
        scene: [BootScene],
        render: { pixelArt: true },
      });

      game.scene.start('BootScene', {
        materialCards,
        resultCard,
        isSuccess,
        onImmerseRef,
        onShowResultRef,
        onCompleteRef,
      });
    })();

    return () => {
      mounted = false;
      if (game) {
        try { game.destroy(true); } catch (e) { console.error("Phaser destroy error:", e); }
      }
    };
  }, [materialCards, resultCard, isSuccess]);

  return (
    <div
      ref={containerRef}
      style={{
        position: "absolute",
        top: 0, left: 0,
        width: "100%", height: "100%",
        zIndex: 9999,
        pointerEvents: "auto",
        overflow: "hidden",
        background: "transparent",
      }}
    />
  );
}
