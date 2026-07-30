import Phaser from 'phaser';
import { HookSystem, HookState } from '../objects/HookSystem';
import { SpawnSystem } from '../objects/SpawnSystem';
import { CollisionSystem } from '../objects/CollisionSystem';
import { IGameObject } from '../objects/Rock';

// ── Luxury Color Palette ──────────────────────────────────
const COLORS = {
  BG_DEEP:       0x111111,
  BG_DARK:       0x1b1b1b,
  GOLD_PRIMARY:  0xd6af36,
  GOLD_LIGHT:    0xf3d36b,
  GOLD_CREAM:    0xfff6d5,
  GOLD_DARK:     0xa67c00,
  WHITE_SOFT:    0xf8f4e8,
} as const;

// ── Gold Dust Particle ────────────────────────────────────
interface GoldParticle {
  x: number;
  y: number;
  speed: number;
  alpha: number;
  size: number;
  drift: number;
  phase: number;
}

// Fonts are loaded at component level and used there

export default class GameScene extends Phaser.Scene {
  private hookSystem!: HookSystem;
  private spawnSystem!: SpawnSystem;
  private collisionSystem!: CollisionSystem;

  // Background layers
  private bgGraphics!: Phaser.GameObjects.Graphics;
  private vignetteGraphics!: Phaser.GameObjects.Graphics;
  private dustGraphics!: Phaser.GameObjects.Graphics;

  // Gold dust particles
  private readonly DUST_COUNT = 30;
  private dustParticles: GoldParticle[] = [];

  private isGameOver: boolean = false;

  // Header
  private headerContainer!: Phaser.GameObjects.Container;

  // Fade-in
  private fadeOverlay!: Phaser.GameObjects.Graphics;
  private fadeAlpha: number = 1;
  private readonly FADE_SPEED = 0.6;

  constructor() {
    super('GameScene');
  }

  create() {
    const w = this.scale.width;
    const h = this.scale.height;

    // ── 1. Premium Background ───────────────────────────
    this.cameras.main.setBackgroundColor('#111111');
    this.bgGraphics = this.add.graphics();
    this.drawPremiumBackground(w, h);

    // ── 2. Gold Dust Particles (behind gameplay) ────────
    this.dustGraphics = this.add.graphics();
    this.initDustParticles(w, h);

    // ── 3. Spawn gameplay objects ───────────────────────
    this.spawnSystem = new SpawnSystem();
    this.spawnSystem.create(this);

    // ── 4. Hook & Collision Systems ─────────────────────
    const topCenterX = w / 2;
    const topCenterY = 50;
    this.hookSystem = new HookSystem(this, topCenterX, topCenterY);
    this.collisionSystem = new CollisionSystem();

    // ── 4.1 Resolution Logic ────────────────────────────
    this.hookSystem.onResolved = (obj: IGameObject) => {
      // Remove graphic and physics presence
      obj.container.destroy();
      this.spawnSystem.removeObject(obj);

      if (obj.type === 'giftbox') {
        this.isGameOver = true; // Lock immediately
        
        // Ask Server Action to persist claim
        window.dispatchEvent(new CustomEvent('claim_prize'));
        
        const handleResult = (e: Event) => {
          const customEvent = e as CustomEvent;
          window.removeEventListener('prize_claimed_result', handleResult);
          const result = customEvent.detail;
          if (result.error) {
            alert(result.error);
            window.location.reload(); // Reload to reflect blocked state
          } else {
            // Dispatch event to React UI
            window.dispatchEvent(
              new CustomEvent('game_over_celebration', { detail: result })
            );
          }
        };
        
        window.addEventListener('prize_claimed_result', handleResult);
      }
    };

    // ── 5. UI is now handled by React (GameUI.tsx) ──────────

    // ── 7. Fade-in Overlay ──────────────────────────────
    this.fadeOverlay = this.add.graphics();
    this.fadeOverlay.fillStyle(0x111111, 1);
    this.fadeOverlay.fillRect(0, 0, w, h);
    this.fadeOverlay.setDepth(100);

    // ── 8. Input ────────────────────────────────────────
    this.input.on('pointerdown', () => {
      if (this.isGameOver) return;
      this.hookSystem.startExtend();
    });
  }

  update(time: number, delta: number) {
    const dt = delta / 1000;

    // Hook & Collision
    if (this.hookSystem) {
      this.hookSystem.update(dt);

      if (this.hookSystem.getState() === HookState.EXTENDING) {
        const traj = this.hookSystem.getTrajectory();
        const hit = this.collisionSystem.checkFirstContact(
          traj.start,
          traj.end,
          this.spawnSystem.getObjects()
        );

        if (hit) {
          // Captures the object exactly at the moment of first physical contact
          this.hookSystem.startCarry(hit.object);
        }
      }
    }

    // Gold dust animation
    this.updateDustParticles(dt);

    // Fade-in
    if (this.fadeAlpha > 0) {
      this.fadeAlpha = Math.max(0, this.fadeAlpha - dt * this.FADE_SPEED);
      this.fadeOverlay.setAlpha(this.fadeAlpha);
      if (this.fadeAlpha <= 0) {
        this.fadeOverlay.destroy();
      }
    }
  }

  // ── Premium Background ──────────────────────────────────
  private drawPremiumBackground(w: number, h: number) {
    const g = this.bgGraphics;

    // Base fill
    g.fillStyle(COLORS.BG_DEEP, 1);
    g.fillRect(0, 0, w, h);

    // Vertical gradient overlay (dark → slightly lighter at bottom)
    const gradientSteps = 20;
    for (let i = 0; i < gradientSteps; i++) {
      const t = i / gradientSteps;
      const y = t * h;
      const stepH = h / gradientSteps + 1;
      const alpha = t * 0.08; // Very subtle
      g.fillStyle(COLORS.BG_DARK, alpha);
      g.fillRect(0, y, w, stepH);
    }

    // Radial gold light from top center (very subtle)
    const cx = w / 2;
    const cy = 0;
    const maxRadius = w * 0.6;
    const lightSteps = 12;
    for (let i = lightSteps; i >= 0; i--) {
      const t = i / lightSteps;
      const radius = maxRadius * t;
      const alpha = (1 - t) * 0.025; // Reduced glow intensity
      g.fillStyle(COLORS.GOLD_DARK, alpha);
      g.fillCircle(cx, cy, radius);
    }
  }

  // ── Gold Dust Particles ─────────────────────────────────
  private initDustParticles(w: number, h: number) {
    for (let i = 0; i < this.DUST_COUNT; i++) {
      this.dustParticles.push({
        x: Math.random() * w,
        y: Math.random() * h,
        speed: 8 + Math.random() * 15,
        alpha: 0.15 + Math.random() * 0.35,
        size: 0.8 + Math.random() * 1.5,
        drift: (Math.random() - 0.5) * 12,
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
      p.y += p.speed * dt;
      p.x += Math.sin(p.phase) * p.drift * dt;
      p.phase += dt * 0.5;

      // Wrap around
      if (p.y > h + 5) {
        p.y = -5;
        p.x = Math.random() * w;
      }
      if (p.x < -5) p.x = w + 5;
      if (p.x > w + 5) p.x = -5;

      // Flicker alpha slightly
      const flicker = 0.85 + 0.15 * Math.sin(p.phase * 3);
      const alpha = p.alpha * flicker;

      g.fillStyle(COLORS.GOLD_LIGHT, alpha);
      g.fillCircle(p.x, p.y, p.size);
    }
  }
}
