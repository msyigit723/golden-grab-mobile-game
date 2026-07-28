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

// ── Premium Font Family (loaded at component level) ───────
const FONT_DISPLAY = '"Playfair Display", "Georgia", serif';
const FONT_BODY = '"Inter", "Helvetica Neue", sans-serif';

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
        
        const handleResult = (e: any) => {
          window.removeEventListener('prize_claimed_result', handleResult);
          const result = e.detail;
          if (result.error) {
            alert(result.error);
            window.location.reload(); // Reload to reflect blocked state
          } else {
            this.triggerPremiumWin(result.prizeTitle);
          }
        };
        
        window.addEventListener('prize_claimed_result', handleResult);
      }
    };

    // ── 5. Vignette (above gameplay, below UI) ──────────
    this.vignetteGraphics = this.add.graphics();
    this.drawVignette(w, h);

    // ── 6. Premium Header (topmost layer) ───────────────
    this.createPremiumHeader(w);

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

  // ── Vignette (sides only — no bottom band) ──────────────
  private drawVignette(w: number, h: number) {
    const g = this.vignetteGraphics;
    const edgeSteps = 8;

    // Left edge
    for (let i = 0; i < edgeSteps; i++) {
      const t = i / edgeSteps;
      const alpha = (1 - t) * 0.25;
      const stripW = w * 0.1 * (1 - t);
      g.fillStyle(0x000000, alpha);
      g.fillRect(0, 0, stripW, h);
    }

    // Right edge
    for (let i = 0; i < edgeSteps; i++) {
      const t = i / edgeSteps;
      const alpha = (1 - t) * 0.25;
      const stripW = w * 0.1 * (1 - t);
      g.fillStyle(0x000000, alpha);
      g.fillRect(w - stripW, 0, stripW, h);
    }

    // Top edge only (very subtle, blends with radial glow)
    for (let i = 0; i < edgeSteps; i++) {
      const t = i / edgeSteps;
      const alpha = (1 - t) * 0.15;
      const stripH = h * 0.06 * (1 - t);
      g.fillStyle(0x000000, alpha);
      g.fillRect(0, 0, w, stripH);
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

  // ── Premium Header (static, no animation) ──────────────
  private createPremiumHeader(canvasWidth: number) {
    this.headerContainer = this.add.container(canvasWidth / 2, 4);
    this.headerContainer.setDepth(50);

    // Glass card dimensions
    const cardW = Math.min(280, canvasWidth * 0.62);
    const cardH = 50;
    const cardX = -cardW / 2;
    const cardY = 0;
    const cornerRadius = 10;

    const cardGfx = this.add.graphics();

    // Very subtle gold glow behind card
    cardGfx.fillStyle(0xc99b2b, 0.035);
    cardGfx.fillRoundedRect(cardX - 6, cardY - 3, cardW + 12, cardH + 6, cornerRadius + 3);

    // Card shadow
    cardGfx.fillStyle(0x000000, 0.25);
    cardGfx.fillRoundedRect(cardX + 1, cardY + 2, cardW, cardH, cornerRadius);

    // Card background (clean dark glass)
    cardGfx.fillStyle(0x151515, 0.85);
    cardGfx.fillRoundedRect(cardX, cardY, cardW, cardH, cornerRadius);

    // Gold border (refined single stroke)
    cardGfx.lineStyle(1, 0xc99b2b, 0.35);
    cardGfx.strokeRoundedRect(cardX, cardY, cardW, cardH, cornerRadius);

    // Inner top highlight (very subtle glass edge)
    cardGfx.lineStyle(0.5, 0xfff4d0, 0.08);
    cardGfx.strokeRoundedRect(cardX + 1, cardY + 1, cardW - 2, cardH - 2, cornerRadius - 1);

    this.headerContainer.add(cardGfx);

    // Title text
    const title = this.add.text(0, cardY + 9, 'Golden Güzellik', {
      fontSize: '19px',
      color: '#e6c25a',
      fontFamily: FONT_DISPLAY,
      fontStyle: 'bold',
      align: 'center',
    });
    title.setOrigin(0.5, 0);
    this.headerContainer.add(title);

    // Decorative thin gold line separator
    const sepGfx = this.add.graphics();
    sepGfx.lineStyle(0.5, 0xc99b2b, 0.25);
    sepGfx.beginPath();
    sepGfx.moveTo(-cardW * 0.25, cardY + 31);
    sepGfx.lineTo(cardW * 0.25, cardY + 31);
    sepGfx.strokePath();
    this.headerContainer.add(sepGfx);

    // Subtitle (more spacing from title)
    const subtitle = this.add.text(0, cardY + 34, 'Altın Hediye Oyunu', {
      fontSize: '9px',
      color: '#a68520',
      fontFamily: FONT_BODY,
      letterSpacing: 4,
      align: 'center',
    });
    subtitle.setOrigin(0.5, 0);
    this.headerContainer.add(subtitle);
  }

  // ── Premium Celebration ─────────────────────────────────
  private triggerPremiumWin(prizeTitle: string) {
    this.isGameOver = true;
    const w = this.scale.width;
    const h = this.scale.height;

    // Dark glass overlay
    const overlay = this.add.graphics();
    overlay.fillStyle(0x111111, 0.85);
    overlay.fillRect(0, 0, w, h);
    overlay.setDepth(100);

    // Celebration Text
    const title = this.add.text(w / 2, h / 2 - 50, 'TEBRİKLER!', {
      fontSize: '43px', // 20% larger than 36px
      color: '#e6c25a',
      fontFamily: FONT_DISPLAY,
      fontStyle: 'bold',
      align: 'center',
    });
    title.setOrigin(0.5);
    title.setDepth(101);

    const subTitle = this.add.text(w / 2, h / 2 + 5, 'Kazandığınız ödül:', {
      fontSize: '16px',
      color: '#fff4d0',
      fontFamily: FONT_BODY,
      align: 'center',
    });
    subTitle.setOrigin(0.5);
    subTitle.setDepth(101);
    subTitle.setAlpha(0.9);

    const prize = this.add.text(w / 2, h / 2 + 40, prizeTitle, {
      fontSize: '24px', // Significantly larger
      color: '#e6c25a',
      fontFamily: FONT_BODY,
      fontStyle: 'bold',
      align: 'center',
    });
    prize.setOrigin(0.5);
    prize.setDepth(101);

    const supportText = this.add.text(w / 2, h / 2 + 85, 'Ekibimiz en kısa sürede sizinle iletişime geçecektir.', {
      fontSize: '13px', // ~15% larger than before
      color: '#fff4d0',
      fontFamily: FONT_BODY,
      align: 'center',
    });
    supportText.setOrigin(0.5);
    supportText.setDepth(101);
    supportText.setAlpha(0.8);

    // Create a simple confetti texture on the fly
    const g = this.add.graphics();
    g.setVisible(false);
    g.fillStyle(0xffffff, 1);
    g.fillRect(0, 0, 8, 8);
    g.generateTexture('confetti-rect', 8, 8);
    g.destroy();

    // Confetti Emitter
    const emitter = this.add.particles(w / 2, h / 2 + 20, 'confetti-rect', {
      speed: { min: 200, max: 600 },
      angle: { min: 220, max: 320 }, // Explode upwards and outwards
      gravityY: 600,
      lifespan: 3000,
      quantity: 4,
      frequency: 60,
      tint: [0xe6c25a, 0xfff4d0, 0xc99b2b, 0xffffff, 0xefc0c4], // Gold, white, and pink shades
      scale: { start: 1, end: 0 },
      rotate: { start: 0, end: 360 },
    });
    emitter.setDepth(102);

    // Stop emitting new confetti after 2 seconds
    this.time.delayedCall(2000, () => {
      emitter.stop();
    });
  }
}
