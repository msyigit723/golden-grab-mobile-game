import Phaser from 'phaser';
import { HookSystem, HookState } from '../objects/HookSystem';
import { SpawnSystem } from '../objects/SpawnSystem';
import { CollisionSystem } from '../objects/CollisionSystem';
import { IGameObject } from '../objects/Rock';

// ── Luxury Premium Color Palette ───────────────────────────
const COLORS = {
  BG_TOP:        0xFBF8EE,
  BG_MID:        0xF5EEDC,
  BG_BOTTOM:     0xEBDDBA,
  GOLD_PRIMARY:  0xCFA867,
  GOLD_LIGHT:    0xEADDAC,
  DUST:          0xD4B872,
} as const;

interface GoldParticle {
  x: number;
  y: number;
  speed: number;
  alpha: number;
  size: number;
  drift: number;
  phase: number;
}

export default class GameScene extends Phaser.Scene {
  private hookSystem!: HookSystem;
  private spawnSystem!: SpawnSystem;
  private collisionSystem!: CollisionSystem;

  private bgGraphics!: Phaser.GameObjects.Graphics;
  private dustGraphics!: Phaser.GameObjects.Graphics;
  private overlayGraphics!: Phaser.GameObjects.Graphics;

  private readonly DUST_COUNT = 60;
  private dustParticles: GoldParticle[] = [];

  private isGameOver: boolean = false;
  
  private fadeOverlay!: Phaser.GameObjects.Graphics;
  private fadeAlpha: number = 1;
  private readonly FADE_SPEED = 0.6;

  constructor() {
    super('GameScene');
  }

  create() {
    const w = this.scale.width;
    const h = this.scale.height;

    this.cameras.main.setBackgroundColor('#FBF8EE');
    this.bgGraphics = this.add.graphics();
    this.drawPremiumBackground(w, h);

    this.dustGraphics = this.add.graphics();
    this.initDustParticles(w, h);
    
    // Draw Border on top
    this.overlayGraphics = this.add.graphics();
    this.overlayGraphics.setDepth(99);
    this.overlayGraphics.lineStyle(6, COLORS.GOLD_PRIMARY, 0.8);
    this.overlayGraphics.strokeRect(3, 3, w - 6, h - 6);

    this.spawnSystem = new SpawnSystem();
    this.spawnSystem.create(this); 

    const topCenterX = w / 2;
    const topCenterY = h * 0.08;
    this.hookSystem = new HookSystem(this, topCenterX, topCenterY);
    this.collisionSystem = new CollisionSystem();

    this.hookSystem.onResolved = (obj: IGameObject) => {
      if (obj.container) obj.container.destroy();
      this.spawnSystem.removeObject(obj);

      if (obj.type === 'giftbox') {
        this.isGameOver = true; 
        
        window.dispatchEvent(new CustomEvent('claim_prize'));
        
        const handleResult = (e: Event) => {
          const customEvent = e as CustomEvent;
          window.removeEventListener('prize_claimed_result', handleResult);
          const result = customEvent.detail;
          if (result.error) {
            alert(result.error);
            window.location.reload(); 
          } else {
            window.dispatchEvent(
              new CustomEvent('game_over_celebration', { detail: result })
            );
          }
        };
        
        window.addEventListener('prize_claimed_result', handleResult);
      }
    };

    this.fadeOverlay = this.add.graphics();
    this.fadeOverlay.fillStyle(0x1C1307, 1);
    this.fadeOverlay.fillRect(0, 0, w, h);
    this.fadeOverlay.setDepth(100);

    this.input.on('pointerdown', () => {
      if (this.isGameOver) return;
      this.hookSystem.startExtend();
    });

    this.scale.on('resize', this.handleResize, this);
  }

  private handleResize(gameSize: Phaser.Structs.Size) {
    const w = gameSize.width;
    const h = gameSize.height;
    
    this.bgGraphics.clear();
    this.drawPremiumBackground(w, h);

    this.spawnSystem.rebuild(this);
    this.hookSystem.rebuild(w, h);

    this.dustParticles = [];
    this.initDustParticles(w, h);
    
    if (this.overlayGraphics) {
      this.overlayGraphics.clear();
      this.overlayGraphics.lineStyle(6, COLORS.GOLD_PRIMARY, 0.8);
      this.overlayGraphics.strokeRect(3, 3, w - 6, h - 6);
    }
    
    if (this.fadeOverlay) {
      this.fadeOverlay.clear();
      this.fadeOverlay.fillStyle(0x1C1307, this.fadeAlpha);
      this.fadeOverlay.fillRect(0, 0, w, h);
    }
  }

  update(time: number, delta: number) {
    const dt = delta / 1000;

    if (this.hookSystem) {
      this.hookSystem.update(dt);

      if (this.hookSystem.getState() === HookState.EXTENDING) {
        const traj = this.hookSystem.getTrajectory();
        const hit = this.collisionSystem.checkFirstContact(
          traj.start,
          traj.end,
          this.spawnSystem.getObjects(),
          this.hookSystem.hookRadius
        );

        if (hit) {
          this.hookSystem.startCarry(hit.object);
        }
      }
    }

    this.updateDustParticles(dt);

    if (this.fadeAlpha > 0) {
      this.fadeAlpha = Math.max(0, this.fadeAlpha - dt * this.FADE_SPEED);
      this.fadeOverlay.setAlpha(this.fadeAlpha);
      if (this.fadeAlpha <= 0) {
        this.fadeOverlay.destroy();
      }
    }
  }

  private drawPremiumBackground(w: number, h: number) {
    const g = this.bgGraphics;

    // Smooth gradient
    g.fillGradientStyle(COLORS.BG_TOP, COLORS.BG_TOP, COLORS.BG_MID, COLORS.BG_MID, 1, 1, 1, 1);
    g.fillRect(0, 0, w, h * 0.4);
    g.fillGradientStyle(COLORS.BG_MID, COLORS.BG_MID, COLORS.BG_BOTTOM, COLORS.BG_BOTTOM, 1, 1, 1, 1);
    g.fillRect(0, h * 0.4, w, h * 0.6);

    // Warm radial god rays from the top center
    const cx = w / 2;
    const cy = h * 0.08; // hook origin
    const numRays = 14;
    g.fillStyle(0xFFFFFF, 0.04);
    
    for (let i = 0; i < numRays; i++) {
      const angle = (Math.PI / numRays) * i; // Semi circle downwards
      g.beginPath();
      g.moveTo(cx, cy);
      // Ray spreads outwards
      const rayLength = h * 1.2;
      const spread = 0.15;
      g.lineTo(cx + Math.cos(angle - spread) * rayLength, cy + Math.sin(angle - spread) * rayLength);
      g.lineTo(cx + Math.cos(angle + spread) * rayLength, cy + Math.sin(angle + spread) * rayLength);
      g.closePath();
      g.fillPath();
    }

    // Subtle radial light behind hook
    for (let i = 10; i >= 0; i--) {
      const t = i / 10;
      const radius = w * 0.7 * t;
      const alpha = Math.pow(1 - t, 2) * 0.04; 
      g.fillStyle(0xFFFFFF, alpha);
      g.fillEllipse(cx, cy, radius, radius * 0.8);
    }

    // Extremely light paper texture (low-alpha noise dots)
    g.fillStyle(COLORS.GOLD_PRIMARY, 0.03);
    const dotCount = Math.floor((w * h) / 300);
    for (let i = 0; i < dotCount; i++) {
      g.fillRect(Math.random() * w, Math.random() * h, 1.5, 1.5);
    }

    // Very soft vignette
    const vignetteAlpha = 0.05;
    const vW = w * 0.15;
    g.fillGradientStyle(0x000000, 0x000000, 0x000000, 0x000000, vignetteAlpha, 0, vignetteAlpha, 0);
    g.fillRect(0, 0, vW, h);
    g.fillGradientStyle(0x000000, 0x000000, 0x000000, 0x000000, 0, vignetteAlpha, 0, vignetteAlpha);
    g.fillRect(w - vW, 0, vW, h);
    const vH = h * 0.15;
    g.fillGradientStyle(0x000000, 0x000000, 0x000000, 0x000000, 0, 0, vignetteAlpha, vignetteAlpha);
    g.fillRect(0, h - vH, w, vH);
  }

  private initDustParticles(w: number, h: number) {
    for (let i = 0; i < this.DUST_COUNT; i++) {
      this.dustParticles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        speed: 6 + Math.random() * 10,
        alpha: 0.1 + Math.random() * 0.4,
        size: 0.8 + Math.random() * 1.5,
        drift: (Math.random() - 0.5) * 8,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  private updateDustParticles(dt: number) {
    const g = this.dustGraphics;
    const w = this.scale.width;
    const h = this.scale.height;
    g.clear();

    for (const p of this.dustParticles) {
      p.y -= p.speed * dt; // Particles floating UPwards looks more magical
      p.x += Math.sin(p.phase) * p.drift * dt;
      p.phase += dt * 0.5;

      if (p.y < -10) {
        p.y = h + 10;
        p.x = Math.random() * w;
      }
      if (p.x < -10) p.x = w + 10;
      if (p.x > w + 10) p.x = -10;

      const flicker = 0.8 + 0.2 * Math.sin(p.phase * 4);
      const alpha = p.alpha * flicker;

      g.fillStyle(COLORS.DUST, alpha);
      g.fillCircle(p.x, p.y, p.size);
    }
  }
}
