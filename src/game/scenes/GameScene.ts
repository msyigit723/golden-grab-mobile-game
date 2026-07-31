import Phaser from 'phaser';
import { HookSystem, HookState } from '../objects/HookSystem';
import { SpawnSystem } from '../objects/SpawnSystem';
import { CollisionSystem } from '../objects/CollisionSystem';
import { IGameObject } from '../objects/Rock';

// ── Warm Cream Palette (Premium Matte) ───────────────────────────
const COLORS = {
  BG_TOP:        0xF4EBCE, // Warm cream top (slightly richer)
  BG_MID:        0xEBDDBF, // Warmer mid
  BG_BOTTOM:     0xDFCFA3, // Deepest warm cream (more contrast)
  FRAME:         0xC9B896, // Clean cream frame border
  GOLD_PRIMARY:  0xd6af36,
  GOLD_LIGHT:    0xf3d36b,
  GOLD_CREAM:    0xfff6d5,
  GOLD_DARK:     0xa67c00,
  DUST:          0xd6af36, // Dust color against cream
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
  private frameGraphics!: Phaser.GameObjects.Graphics;
  private dustGraphics!: Phaser.GameObjects.Graphics;

  private readonly DUST_COUNT = 30;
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

    this.cameras.main.setBackgroundColor('#F4EBCE');
    this.bgGraphics = this.add.graphics();
    this.drawPremiumBackground(w, h);

    this.frameGraphics = this.add.graphics();
    this.drawDecorativeFrame(w, h);

    this.dustGraphics = this.add.graphics();
    this.initDustParticles(w, h);

    this.spawnSystem = new SpawnSystem();
    this.spawnSystem.create(this); // Calls rebuild internally

    const topCenterX = w / 2;
    const topCenterY = h * 0.08;
    this.hookSystem = new HookSystem(this, topCenterX, topCenterY);
    this.collisionSystem = new CollisionSystem();

    this.hookSystem.onResolved = (obj: IGameObject) => {
      obj.container.destroy();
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
    this.fadeOverlay.fillStyle(0xF4EBCE, 1);
    this.fadeOverlay.fillRect(0, 0, w, h);
    this.fadeOverlay.setDepth(100);

    this.input.on('pointerdown', () => {
      if (this.isGameOver) return;
      this.hookSystem.startExtend();
    });

    // Handle Resize events to rebuild layout dynamically
    this.scale.on('resize', this.handleResize, this);
  }

  private handleResize(gameSize: Phaser.Structs.Size) {
    const w = gameSize.width;
    const h = gameSize.height;
    
    this.bgGraphics.clear();
    this.drawPremiumBackground(w, h);

    this.frameGraphics.clear();
    this.drawDecorativeFrame(w, h);

    this.spawnSystem.rebuild(this);
    this.hookSystem.rebuild(w, h);

    this.dustParticles = [];
    this.initDustParticles(w, h);
    
    if (this.fadeOverlay) {
      this.fadeOverlay.clear();
      this.fadeOverlay.fillStyle(0xF4EBCE, this.fadeAlpha);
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

    // Base: warm cream top
    g.fillStyle(COLORS.BG_TOP, 1);
    g.fillRect(0, 0, w, h);

    // Clean vertical gradient: top → mid → bottom (3 stops)
    const gradientSteps = 24;
    for (let i = 0; i < gradientSteps; i++) {
      const t = i / gradientSteps;
      const y = t * h;
      const stepH = h / gradientSteps + 1;
      const alpha = t * 0.5;
      g.fillStyle(COLORS.BG_BOTTOM, alpha);
      g.fillRect(0, y, w, stepH);
    }
  }

  private drawDecorativeFrame(w: number, h: number) {
    const g = this.frameGraphics;
    const inset = 6;

    // Single clean cream border — no metallic, no glow, no corners
    g.lineStyle(2.5, COLORS.FRAME, 0.55);
    g.strokeRect(inset, inset, w - inset * 2, h - inset * 2);
  }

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

      if (p.y > h + 5) {
        p.y = -5;
        p.x = Math.random() * w;
      }
      if (p.x < -5) p.x = w + 5;
      if (p.x > w + 5) p.x = -5;

      const flicker = 0.85 + 0.15 * Math.sin(p.phase * 3);
      const alpha = p.alpha * flicker;

      g.fillStyle(COLORS.DUST, alpha);
      g.fillCircle(p.x, p.y, p.size);
    }
  }
}
