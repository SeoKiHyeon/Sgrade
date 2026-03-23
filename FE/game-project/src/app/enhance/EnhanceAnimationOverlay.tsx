/* eslint-disable @typescript-eslint/no-explicit-any */
"use client";

import { useEffect, useRef } from "react";

interface EnhanceSkill {
  type: string;
  before: number;
  after: number;
}

interface EnhanceAnimationCard {
  cardId: number;
  grade: string;
  imageUrl: string;
  skills: EnhanceSkill[];
}

interface Props {
  card: EnhanceAnimationCard;
  isSuccess: boolean;
  onShowResult: () => void;
  onComplete: () => void;
}

function createScenes(Phaser: any) {
  class EnhanceScene extends Phaser.Scene {
    private cardData!: EnhanceAnimationCard;
    private isSuccess!: boolean;
    private onShowResultRef!: { current: () => void };
    private onCompleteRef!: { current: () => void };
    private W: number = 1280;
    private H: number = 720;
    private CARD_W: number = 333;
    private CARD_H: number = 500;
    private centerX: number = 640;
    private centerY: number = 360;
    private leftTargetX: number = 300;

    private bg!: Phaser.GameObjects.Rectangle;
    private cardSprite!: Phaser.GameObjects.Sprite;
    private cardContainer!: Phaser.GameObjects.Container;
    private statTexts: Phaser.GameObjects.Text[] = [];

    constructor() {
      super({ key: 'EnhanceScene' });
    }

    init(data: any) {
      this.cardData = data.cardData;
      this.isSuccess = data.isSuccess;
      this.onShowResultRef = data.onShowResultRef;
      this.onCompleteRef = data.onCompleteRef;
    }

    preload() {
      this.load.image("enhance_card", this.cardData.imageUrl);
    }

    create() {
      this.bg = this.add.rectangle(this.centerX, this.centerY, this.W, this.H, 0x000000, 1);
      this.bg.setDepth(0);

      this.time.delayedCall(800, () => {
        // ── 카드 등장 ──
        this.cardSprite = this.add.sprite(0, 0, "enhance_card");
        this.cardSprite.setDisplaySize(this.CARD_W, this.CARD_H);

        this.cardContainer = this.add.container(this.centerX, this.centerY, [this.cardSprite]);
        this.cardContainer.setSize(this.CARD_W, this.CARD_H);
        this.cardContainer.setDepth(5);
        this.cardContainer.setScale(0);

        this.tweens.add({
          targets: this.cardContainer,
          scale: 1,
          duration: 500,
          ease: "Back.easeOut",
          onComplete: () => { this.startPulseAndEnergy(); this.showStatTexts(); },
        });

        const titleText = this.add.text(
          this.centerX, this.centerY - this.CARD_H / 2 - 60,
          "강화 중...",
          { fontFamily: "'StardustS', 'Stardust', Arial, sans-serif", fontSize: "48px", fontStyle: "bold", color: "#ffffff", stroke: "#000000", strokeThickness: 6 }
        ).setOrigin(0.5, 0.5).setAlpha(0).setDepth(10);

        this.tweens.add({ targets: titleText, alpha: 1, duration: 400 });

        this.time.delayedCall(1800, () => {
          this.tweens.add({ targets: titleText, alpha: 0, duration: 300, onComplete: () => titleText.destroy() });
          if (this.isSuccess) this.playSuccessAnimation();
          else this.playFailureAnimation();
        });
      });
    }

    private startPulseAndEnergy() {
      // ── 파티클: 에너지 집결 ──
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xffffff, 1);
      g.fillCircle(4, 4, 4);
      g.generateTexture("energy_dot", 8, 8);
      g.destroy();

      const emitter = this.add.particles(this.centerX, this.centerY, "energy_dot", {
        speed: { min: -80, max: -350 },
        angle: { min: 0, max: 360 },
        scale: { start: 0.9, end: 0 },
        alpha: { start: 0, end: 1 },
        lifespan: 550,
        quantity: 3,
        tint: [0xffec8b, 0xffd700, 0xffffff],
        emitZone: {
          type: "edge",
          source: new Phaser.Geom.Circle(0, 0, this.CARD_H * 0.85) as any,
          quantity: 60,
        } as any,
      }).setDepth(4);

      // ── 펄스: 원본 대비 최소 5px/side 축소(≈0.97)에서 1.04 사이로만 진동 ──
      // scale 0.97 = (333-10)/333 ≈ 원본보다 상하좌우 5px씩 작은 크기
      this.cardContainer.setScale(0.97);
      this.tweens.add({
        targets: this.cardContainer,
        scale: 1.04,
        duration: 550,
        yoyo: true,
        repeat: 2,
        ease: "Sine.easeInOut",
        onComplete: () => { this.cardContainer.setScale(1); },
      });

      this.time.delayedCall(1500, () => emitter.stop());
    }

    // ── 카드 능력치 텍스트 표시 (카드 이미지 내 stat 영역에 오버레이) ──
    // CSS .cardlist-big-card-stat: bottom 24.5% / 14.5% / 4% 와 동일 위치
    // 카드 로컬 좌표: 중심=(0,0), 상단=-CARD_H/2, 하단=+CARD_H/2
    // bottom X% → local y(bottom edge) = CARD_H/2 - CARD_H*X
    private showStatTexts() {
      const skills = this.cardData.skills;
      if (!skills || skills.length === 0) return;

      const statYPositions = [
        this.CARD_H / 2 - this.CARD_H * 0.245, // ≈ 127 (stat-1)
        this.CARD_H / 2 - this.CARD_H * 0.145, // ≈ 177 (stat-2)
        this.CARD_H / 2 - this.CARD_H * 0.040, // ≈ 230 (stat-3)
      ];

      skills.forEach((skill, i) => {
        const label = skill.type.toUpperCase() === 'DEVOPS' ? 'DEV' : skill.type.toUpperCase();
        const txt = this.add.text(
          0,
          statYPositions[i],
          `${label}  ${skill.before}`,
          {
            fontFamily: "Arial, sans-serif",
            fontSize: "17px",
            fontStyle: "bold",
            color: "#ffffff",
            stroke: "#000000",
            strokeThickness: 4,
            backgroundColor: "#00000055",
            padding: { left: 8, right: 8, top: 3, bottom: 3 },
          }
        ).setOrigin(0.5, 1).setAlpha(0).setDepth(12);

        this.cardContainer.add(txt);
        this.tweens.add({ targets: txt, alpha: 1, duration: 300, delay: 200 + i * 100 });
        this.statTexts.push(txt);
      });
    }

    // ── 성공 시 능력치 텍스트 갱신 ──
    private updateStatTextsForSuccess() {
      const skills = this.cardData.skills;
      this.statTexts.forEach((txt, i) => {
        const skill = skills[i];
        if (!skill) return;
        const label = skill.type.toUpperCase() === 'DEVOPS' ? 'DEV' : skill.type.toUpperCase();
        const diff = skill.after - skill.before;
        if (diff > 0) {
          txt.setText(`${label}  ${skill.before} → ${skill.after}  (+${diff})`);
          txt.setColor('#ffe566');
          txt.setStroke('#5a3800', 5);
        }
      });
    }

    // ══════════════════════════════════════════
    //  성공 애니메이션
    // ══════════════════════════════════════════
    private playSuccessAnimation() {
      const grade = this.cardData.grade;
      const flashColor =
        grade === 'S' ? 0x00e5ff :
        grade === 'A' ? 0xffea00 :
        grade === 'B' ? 0xc0c0c0 :
        0x00ffaa;

      // 1. 전면 플래시
      const flash = this.add.rectangle(this.centerX, this.centerY, this.W, this.H, flashColor, 0.9).setDepth(100);
      this.tweens.add({ targets: flash, alpha: 0, duration: 900, ease: "Expo.easeOut", onComplete: () => flash.destroy() });

      // 능력치 텍스트 갱신 (플래시 직후)
      this.time.delayedCall(150, () => this.updateStatTextsForSuccess());

      // 2. 카메라 흔들림
      this.cameras.main.shake(400, 0.022);

      // 3. 카드 팝 (커졌다 돌아옴)
      this.tweens.add({
        targets: this.cardContainer, scale: 1.18, duration: 280, ease: "Back.easeOut",
        onComplete: () => this.tweens.add({ targets: this.cardContainer, scale: 1.0, duration: 250, ease: "Sine.easeIn" }),
      });

      // 4. SUCCESS 텍스트 (팡 등장 후 페이드아웃)
      const txt = this.add.text(this.centerX, this.centerY - 80, "SUCCESS!", {
        fontFamily: "'StardustS', 'Stardust', Arial, sans-serif",
        fontSize: "90px", fontStyle: "bold",
        color: "#ffffff", stroke: "#000000", strokeThickness: 10,
      }).setOrigin(0.5, 0.5).setDepth(11).setScale(0).setAlpha(0);

      this.tweens.add({ targets: txt, scale: 1.1, alpha: 1, duration: 350, ease: "Back.easeOut",
        onComplete: () => {
          this.time.delayedCall(500, () => {
            this.tweens.add({ targets: txt, alpha: 0, duration: 300, onComplete: () => txt.destroy() });
          });
        }
      });

      // 5. 골드 파티클 버스트
      const gp = this.make.graphics({ x: 0, y: 0 });
      gp.fillStyle(0xffd700, 1);
      // fillStar 없음 — fillPoints로 5각 별 직접 생성
      const cx = 8, cy = 8, outerR = 7, innerR = 3;
      const starPts: { x: number; y: number }[] = [];
      for (let i = 0; i < 10; i++) {
        const angle = (i * Math.PI) / 5 - Math.PI / 2;
        const r = i % 2 === 0 ? outerR : innerR;
        starPts.push({ x: cx + r * Math.cos(angle), y: cy + r * Math.sin(angle) });
      }
      gp.fillPoints(starPts, true);
      gp.generateTexture("star_dot", 16, 16);
      gp.destroy();

      const burst = this.add.particles(this.centerX, this.centerY, "star_dot", {
        speed: { min: 120, max: 380 },
        angle: { min: 0, max: 360 },
        scale: { start: 1.0, end: 0 },
        alpha: { start: 1, end: 0 },
        lifespan: 700,
        quantity: 1,
        tint: [0xffd700, 0xffffff, 0xffec8b],
        gravityY: 80,
      }).setDepth(20);

      this.time.delayedCall(100, () => { burst.explode(28, this.centerX, this.centerY); });
      this.time.delayedCall(900, () => burst.destroy());

      // 6. 카드 글로우 (등급별 색)
      if (grade === 'S' || grade === 'A') {
        const glowColor = grade === 'S' ? 0x00e5ff : 0xffd700;
        const glow = this.add.rectangle(this.centerX, this.centerY, this.CARD_W + 20, this.CARD_H + 20, glowColor, 0.25).setDepth(4);
        this.tweens.add({ targets: glow, alpha: 0.5, duration: 400, yoyo: true, repeat: 2, onComplete: () => glow.destroy() });
      }

      this.time.delayedCall(1300, () => this.slideLeftAndShowResult());
    }

    // ══════════════════════════════════════════
    //  실패 애니메이션
    // ══════════════════════════════════════════
    private playFailureAnimation() {
      // 능력치 텍스트 회색 처리 (변화 없음 강조)
      this.time.delayedCall(200, () => {
        this.statTexts.forEach(txt => { txt.setColor('#888888'); txt.setStroke('#000000', 4); });
      });

      // 1. 어두운 빨간 플래시
      const flash = this.add.rectangle(this.centerX, this.centerY, this.W, this.H, 0xcc0000, 0.55).setDepth(100);
      this.tweens.add({ targets: flash, alpha: 0, duration: 700, ease: "Quad.easeOut", onComplete: () => flash.destroy() });

      // 2. 카메라 흔들림 (더 강하게)
      this.cameras.main.shake(500, 0.028);

      // 3. 카드 회색 + 살짝 축소 (낙심 효과)
      this.cardSprite.setTint(0x777777);
      this.tweens.add({ targets: this.cardContainer, scale: 0.92, duration: 250, ease: "Quad.easeOut",
        onComplete: () => {
          this.tweens.add({ targets: this.cardContainer, scale: 1.0, duration: 300, ease: "Bounce.easeOut" });
        }
      });

      // 4. FAILED 텍스트: 위에서 무겁게 낙하
      const txt = this.add.text(this.centerX, this.centerY - 200, "FAILED", {
        fontFamily: "'StardustS', 'Stardust', Arial, sans-serif",
        fontSize: "90px", fontStyle: "bold",
        color: "#666666", stroke: "#000000", strokeThickness: 12,
      }).setOrigin(0.5, 0.5).setDepth(11).setAlpha(0);

      this.tweens.add({ targets: txt, y: this.centerY - 60, alpha: 1, duration: 400, ease: "Bounce.easeOut",
        onComplete: () => {
          this.time.delayedCall(450, () => {
            this.tweens.add({ targets: txt, alpha: 0, duration: 300, onComplete: () => txt.destroy() });
          });
        }
      });

      // 5. 화면 가장자리 어두운 비네트
      const vignette = this.add.rectangle(this.centerX, this.centerY, this.W, this.H, 0x000000, 0).setDepth(3);
      this.tweens.add({ targets: vignette, alpha: 0.3, duration: 400, yoyo: true, hold: 200 });

      // 6. 검은 파티클 (산산조각 느낌)
      const sp = this.make.graphics({ x: 0, y: 0 });
      sp.fillStyle(0x333333, 1);
      sp.fillRect(0, 0, 6, 6);
      sp.generateTexture("shard", 6, 6);
      sp.destroy();

      const shards = this.add.particles(this.centerX, this.centerY, "shard", {
        speed: { min: 60, max: 180 },
        angle: { min: 200, max: 340 },
        scale: { start: 0.8, end: 0 },
        alpha: { start: 0.7, end: 0 },
        lifespan: 600,
        gravityY: 200,
        tint: [0x444444, 0x888888],
      }).setDepth(20);
      this.time.delayedCall(50, () => { shards.explode(16, this.centerX, this.centerY); });
      this.time.delayedCall(700, () => shards.destroy());

      this.time.delayedCall(1300, () => this.slideLeftAndShowResult());
    }

    private slideLeftAndShowResult() {
      // 즉시 콜백: React가 페이지 콘텐츠를 visibility:hidden 처리하여
      // bg 페이드 중 강화 페이지가 노출되는 깜빡임 방지
      this.onShowResultRef.current();

      this.tweens.add({
        targets: this.bg,
        alpha: 0,
        duration: 600,
        ease: "Sine.easeOut",
      });

      this.tweens.add({
        targets: this.cardContainer,
        x: this.leftTargetX,
        duration: 800,
        ease: "Cubic.easeInOut",
      });
    }
  }

  class BootScene extends Phaser.Scene {
    constructor() { super({ key: 'BootScene' }); }
    create(data: any) {
      this.scene.add("EnhanceScene", EnhanceScene, true, data);
    }
  }

  return [BootScene, EnhanceScene];
}

export function EnhanceAnimationOverlay({ card, isSuccess, onShowResult, onComplete }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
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
        cardData: card,
        isSuccess,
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
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card.cardId, card.imageUrl, isSuccess]);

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
      }}
    />
  );
}
