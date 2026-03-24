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

// --- Phaser 씬 정의 (컴포넌트 외부) ---
let EnhanceSceneClass: any = null;
let BootSceneClass: any = null;

function getScenes(Phaser: any) {
  if (EnhanceSceneClass && BootSceneClass) return [BootSceneClass, EnhanceSceneClass];

  EnhanceSceneClass = class extends Phaser.Scene {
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
    private leftTargetX: number = 350;

    private bg!: Phaser.GameObjects.Rectangle;
    private cardSprite!: Phaser.GameObjects.Sprite;
    private cardContainer!: Phaser.GameObjects.Container;
    private statTexts: Phaser.GameObjects.Text[] = [];

    constructor() {
      super({ key: 'EnhanceScene' });
    }

    init(data: any = {}) {
      this.cardData = data.cardData;
      this.isSuccess = data.isSuccess;
      this.onShowResultRef = data.onShowResultRef;
      this.onCompleteRef = data.onCompleteRef;
      this.statTexts = [];
    }

    preload() {
      if (this.cardData?.imageUrl) {
        this.load.image("enhance_card", this.cardData.imageUrl);
      }
    }

    create() {
      if (!this.cardData) return;

      this.bg = this.add.rectangle(this.centerX, this.centerY, this.W, this.H, 0x000000, 0); 
      this.bg.setDepth(0);

      this.time.delayedCall(800, () => {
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
          this.tweens.add({ targets: titleText, alpha: 0, duration: 300, onComplete: () => { if (titleText.scene) titleText.destroy(); } });
          if (this.isSuccess) this.playSuccessAnimation();
          else this.playFailureAnimation();
        });
      });
    }

    private startPulseAndEnergy() {
      if (!this.textures.exists("energy_dot")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(0xffffff, 1);
        g.fillCircle(4, 4, 4);
        g.generateTexture("energy_dot", 8, 8);
        g.destroy();
      }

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

      this.cardContainer.setScale(0.97);
      this.tweens.add({
        targets: this.cardContainer,
        scale: 1.04,
        duration: 550,
        yoyo: true,
        repeat: 2,
        ease: "Sine.easeInOut",
        onComplete: () => { if (this.cardContainer && this.cardContainer.scene) this.cardContainer.setScale(1); },
      });

      this.time.delayedCall(1500, () => { if (emitter && emitter.scene) emitter.stop(); });
    }

    private showStatTexts() {
      const skills = this.cardData.skills;
      if (!skills || skills.length === 0 || !this.cardContainer) return;

      const statYPositions = [
        this.CARD_H / 2 - this.CARD_H * 0.27,
        this.CARD_H / 2 - this.CARD_H * 0.16,
        this.CARD_H / 2 - this.CARD_H * 0.06,
      ];

      skills.forEach((skill, i) => {
        const label = skill.type.toUpperCase() === 'DEVOPS' ? 'DEV' : skill.type.toUpperCase();
        const txt = this.add.text(
          0,
          statYPositions[i],
          `${label}  ${skill.before}`,
            {
              fontFamily: "StardustS, Stardust, Arial",
              fontSize: "30px",
              color: "#ffffff",
              stroke: "#000000",
              strokeThickness: 3,
            }
        ).setOrigin(0.5, 1).setAlpha(0).setDepth(12);

        this.cardContainer.add(txt);
        this.tweens.add({ targets: txt, alpha: 1, duration: 300, delay: 200 + i * 100 });
        this.statTexts.push(txt);
      });
    }

    private updateStatTextsForSuccess() {
      const skills = this.cardData.skills;
      this.statTexts.forEach((txt, i) => {
        const skill = skills[i];
        if (!skill || !txt.scene) return;
        const label = skill.type.toUpperCase() === 'DEVOPS' ? 'DEV' : skill.type.toUpperCase();
        const diff = skill.after - skill.before;
        if (diff > 0) {
          txt.setText(`${label}  ${skill.before} → ${skill.after}  (+${diff})`);
          txt.setColor('#ffe566');
          txt.setStroke('#5a3800', 5);
        }
      });
    }

    private playSuccessAnimation() {
      const grade = this.cardData.grade;
      const flashColor =
        grade === 'S' ? 0x00e5ff :
        grade === 'A' ? 0xffea00 :
        grade === 'B' ? 0xc0c0c0 :
        0x00ffaa;

      const flash = this.add.rectangle(this.centerX, this.centerY, this.W, this.H, flashColor, 0.9).setDepth(100);
      this.tweens.add({ targets: flash, alpha: 0, duration: 900, ease: "Expo.easeOut", onComplete: () => { if (flash.scene) flash.destroy(); } });

      this.time.delayedCall(150, () => this.updateStatTextsForSuccess());
      this.cameras.main.shake(400, 0.022);

      this.tweens.add({
        targets: this.cardContainer, scale: 1.18, duration: 280, ease: "Back.easeOut",
        onComplete: () => { if (this.cardContainer && this.cardContainer.scene) this.tweens.add({ targets: this.cardContainer, scale: 1.0, duration: 250, ease: "Sine.easeIn" }); },
      });

      const txt = this.add.text(this.centerX, this.centerY - 80, "SUCCESS!", {
        fontFamily: "'StardustS', 'Stardust', Arial, sans-serif",
        fontSize: "90px", fontStyle: "bold",
        color: "#ffffff", stroke: "#000000", strokeThickness: 10,
      }).setOrigin(0.5, 0.5).setDepth(11).setScale(0).setAlpha(0);

      this.tweens.add({ targets: txt, scale: 1.1, alpha: 1, duration: 350, ease: "Back.easeOut",
        onComplete: () => {
          this.time.delayedCall(500, () => {
            if (txt.scene) this.tweens.add({ targets: txt, alpha: 0, duration: 300, onComplete: () => { if (txt.scene) txt.destroy(); } });
          });
        }
      });

      if (!this.textures.exists("star_dot")) {
        const gp = this.make.graphics({ x: 0, y: 0 });
        gp.fillStyle(0xffd700, 1);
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
      }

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

      this.time.delayedCall(100, () => { if (burst.scene) burst.explode(28, this.centerX, this.centerY); });
      this.time.delayedCall(900, () => { if (burst.scene) burst.destroy(); });

      if (grade === 'S' || grade === 'A') {
        const glowColor = grade === 'S' ? 0x00e5ff : 0xffd700;
        const glow = this.add.rectangle(this.centerX, this.centerY, this.CARD_W + 20, this.CARD_H + 20, glowColor, 0.25).setDepth(4);
        this.tweens.add({ targets: glow, alpha: 0.5, duration: 400, yoyo: true, repeat: 2, onComplete: () => { if (glow.scene) glow.destroy(); } });
      }

      this.time.delayedCall(1300, () => this.slideLeftAndShowResult());
    }

    private playFailureAnimation() {
      this.time.delayedCall(200, () => {
        this.statTexts.forEach(txt => { if (txt.scene) { txt.setColor('#888888'); txt.setStroke('#000000', 4); } });
      });

      const flash = this.add.rectangle(this.centerX, this.centerY, this.W, this.H, 0xcc0000, 0.55).setDepth(100);
      this.tweens.add({ targets: flash, alpha: 0, duration: 700, ease: "Quad.easeOut", onComplete: () => { if (flash.scene) flash.destroy(); } });

      this.cameras.main.shake(500, 0.028);

      if (this.cardSprite) this.cardSprite.setTint(0x777777);
      this.tweens.add({ targets: this.cardContainer, scale: 0.92, duration: 250, ease: "Quad.easeOut",
        onComplete: () => {
          if (this.cardContainer && this.cardContainer.scene) this.tweens.add({ targets: this.cardContainer, scale: 1.0, duration: 300, ease: "Bounce.easeOut" });
        }
      });

      const txt = this.add.text(this.centerX, this.centerY - 200, "FAILED", {
        fontFamily: "'StardustS', 'Stardust', Arial, sans-serif",
        fontSize: "90px", fontStyle: "bold",
        color: "#666666", stroke: "#000000", strokeThickness: 12,
      }).setOrigin(0.5, 0.5).setDepth(11).setAlpha(0);

      this.tweens.add({ targets: txt, y: this.centerY - 60, alpha: 1, duration: 400, ease: "Bounce.easeOut",
        onComplete: () => {
          this.time.delayedCall(450, () => {
            if (txt.scene) this.tweens.add({ targets: txt, alpha: 0, duration: 300, onComplete: () => { if (txt.scene) txt.destroy(); } });
          });
        }
      });

      const vignette = this.add.rectangle(this.centerX, this.centerY, this.W, this.H, 0x000000, 0).setDepth(3);
      this.tweens.add({ targets: vignette, alpha: 0.3, duration: 400, yoyo: true, hold: 200 });

      if (!this.textures.exists("shard")) {
        const sp = this.make.graphics({ x: 0, y: 0 });
        sp.fillStyle(0x333333, 1);
        sp.fillRect(0, 0, 6, 6);
        sp.generateTexture("shard", 6, 6);
        sp.destroy();
      }

      const shards = this.add.particles(this.centerX, this.centerY, "shard", {
        speed: { min: 60, max: 180 },
        angle: { min: 200, max: 340 },
        scale: { start: 0.8, end: 0 },
        alpha: { start: 0.7, end: 0 },
        lifespan: 600,
        gravityY: 200,
        tint: [0x444444, 0x888888],
      }).setDepth(20);
      this.time.delayedCall(50, () => { if (shards.scene) shards.explode(16, this.centerX, this.centerY); });
      this.time.delayedCall(700, () => { if (shards.scene) shards.destroy(); });

      this.time.delayedCall(1300, () => this.slideLeftAndShowResult());
    }

    private slideLeftAndShowResult() {
      if (this.onShowResultRef.current) {
        this.onShowResultRef.current();
      }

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
  };

  BootSceneClass = class extends Phaser.Scene {
    constructor() { super({ key: 'BootScene' }); }
    create(data: any) {
      if (!this.scene.get('EnhanceScene')) {
        this.scene.add("EnhanceScene", EnhanceSceneClass, true, data);
      } else {
        this.scene.start('EnhanceScene', data);
      }
    }
  };

  return [BootSceneClass, EnhanceSceneClass];
}

export function EnhanceAnimationOverlay({ card, isSuccess, onShowResult, onComplete }: Props) {
  const containerRef = useRef<HTMLDivElement>(null);
  const gameRef = useRef<any>(null);
  const initializingRef = useRef<boolean>(false);
  
  const onShowResultRef = useRef(onShowResult);
  onShowResultRef.current = onShowResult;
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  useEffect(() => {
    if (!containerRef.current) return;
    const el = containerRef.current;
    let isMounted = true;

    // --- 동기식 사전 클린업 ---
    // 비동기 블록에 진입하기 전에 즉시 기존 내용을 비웁니다.
    if (gameRef.current) {
      try {
        gameRef.current.destroy(true);
      } catch (e) {
        console.warn("Pre-cleanup destroy error:", e);
      }
      gameRef.current = null;
    }
    while (el.firstChild) {
      el.removeChild(el.firstChild);
    }

    // 이미 초기화 중이라면 중복 실행 방지
    if (initializingRef.current) return;
    initializingRef.current = true;

    (async () => {
      try {
        const PhaserModule = await import("phaser");
        const Phaser = PhaserModule.default;
        
        // 비동기 작업 후 상태 재확인
        if (!isMounted || !el) {
          initializingRef.current = false;
          return;
        }

        const [BootScene] = getScenes(Phaser);

        const game = new Phaser.Game({
          type: Phaser.AUTO,
          width: 1280,
          height: 720,
          transparent: true,
          parent: el,
          backgroundColor: '#00000000',
          banner: false,
          audio: { noAudio: true },
          scene: [],
          render: { pixelArt: true, antialias: false },
        });
        
        gameRef.current = game;

        const startScene = () => {
          if (!isMounted || !game.scene) return;
          // 안전을 위해 기존 씬이 있다면 먼저 제거 시도
          if (game.scene.getScene('BootScene')) {
            game.scene.remove('BootScene');
          }
          game.scene.add('BootScene', BootScene, true, {
            cardData: card,
            isSuccess,
            onShowResultRef,
            onCompleteRef,
          });
        };

        if (game.isBooted) {
          startScene();
        } else {
          game.events.once('ready', startScene);
        }
      } catch (err) {
        console.error("Phaser initialization failed:", err);
      } finally {
        initializingRef.current = false;
      }
    })();

    return () => {
      isMounted = false;
      initializingRef.current = false;
      if (gameRef.current) {
        try {
          gameRef.current.destroy(true);
          gameRef.current = null;
        } catch (e) {
          console.error("Phaser destroy error:", e);
        }
      }
    };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [card.cardId, card.imageUrl]);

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
