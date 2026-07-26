import Phaser from 'phaser';
import { HookSystem } from '../objects/HookSystem';
import { SpawnSystem } from '../objects/SpawnSystem';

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

  // Background layers
  private bgGraphics!: Phaser.GameObjects.Graphics;
  private vignetteGraphics!: Phaser.GameObjects.Graphics;
  private dustGraphics!: Phaser.GameObjects.Graphics;

  // Gold dust particles
  private readonly DUST_COUNT = 30;
  private dustParticles: GoldParticle[] = [];

  // Header elements for floating animation
  private headerContainer!: Phaser.GameObjects.Container;
  private headerTime: number = 0;
  private readonly HEADER_FLOAT_AMPLITUDE = 2.5;
  private readonly HEADER_FLOAT_SPEED = 0.8;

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

    // ── 4. Hook System ──────────────────────────────────
    const topCenterX = w / 2;
    const topCenterY = 50;
    this.hookSystem = new HookSystem(this, topCenterX, topCenterY);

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
      this.hookSystem.startExtend();
    });
  }

  update(time: number, delta: number) {
    const dt = delta / 1000;

    // Hook system
    if (this.hookSystem) {
      this.hookSystem.update(dt);
    }

    // Gold dust animation
    this.updateDustParticles(dt);

    // Header floating animation
    this.headerTime += dt * this.HEADER_FLOAT_SPEED;
    if (this.headerContainer) {
      this.headerContainer.y = 8 + Math.sin(this.headerTime) * this.HEADER_FLOAT_AMPLITUDE;
    }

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

    // Radial gold light from top center
    const cx = w / 2;
    const cy = 0;
    const maxRadius = w * 0.7;
    const lightSteps = 15;
    for (let i = lightSteps; i >= 0; i--) {
      const t = i / lightSteps;
      const radius = maxRadius * t;
      const alpha = (1 - t) * 0.04; // Very soft gold glow
      g.fillStyle(COLORS.GOLD_DARK, alpha);
      g.fillCircle(cx, cy, radius);
    }
  }

  // ── Vignette ────────────────────────────────────────────
  private drawVignette(w: number, h: number) {
    const g = this.vignetteGraphics;
    const edgeSteps = 8;

    // Left edge
    for (let i = 0; i < edgeSteps; i++) {
      const t = i / edgeSteps;
      const alpha = (1 - t) * 0.35;
      const stripW = w * 0.12 * (1 - t);
      g.fillStyle(0x000000, alpha);
      g.fillRect(0, 0, stripW, h);
    }

    // Right edge
    for (let i = 0; i < edgeSteps; i++) {
      const t = i / edgeSteps;
      const alpha = (1 - t) * 0.35;
      const stripW = w * 0.12 * (1 - t);
      g.fillStyle(0x000000, alpha);
      g.fillRect(w - stripW, 0, stripW, h);
    }

    // Bottom edge
    for (let i = 0; i < edgeSteps; i++) {
      const t = i / edgeSteps;
      const alpha = (1 - t) * 0.5;
      const stripH = h * 0.15 * (1 - t);
      g.fillStyle(0x000000, alpha);
      g.fillRect(0, h - stripH, w, stripH);
    }

    // Top edge (lighter, above the radial glow)
    for (let i = 0; i < edgeSteps; i++) {
      const t = i / edgeSteps;
      const alpha = (1 - t) * 0.2;
      const stripH = h * 0.08 * (1 - t);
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

  // ── Premium Header ──────────────────────────────────────
  private createPremiumHeader(canvasWidth: number) {
    this.headerContainer = this.add.container(canvasWidth / 2, 8);
    this.headerContainer.setDepth(50);

    // Glass card dimensions
    const cardW = Math.min(340, canvasWidth * 0.75);
    const cardH = 62;
    const cardX = -cardW / 2;
    const cardY = 0;
    const cornerRadius = 14;

    const cardGfx = this.add.graphics();

    // Card shadow
    cardGfx.fillStyle(0x000000, 0.25);
    cardGfx.fillRoundedRect(cardX + 2, cardY + 3, cardW, cardH, cornerRadius);

    // Card background (dark glass)
    cardGfx.fillStyle(0x1b1b1b, 0.75);
    cardGfx.fillRoundedRect(cardX, cardY, cardW, cardH, cornerRadius);

    // Thin gold border
    cardGfx.lineStyle(1, COLORS.GOLD_PRIMARY, 0.5);
    cardGfx.strokeRoundedRect(cardX, cardY, cardW, cardH, cornerRadius);

    // Inner highlight line (top edge glow)
    cardGfx.lineStyle(1, COLORS.GOLD_CREAM, 0.12);
    cardGfx.strokeRoundedRect(cardX + 1, cardY + 1, cardW - 2, cardH - 2, cornerRadius - 1);

    this.headerContainer.add(cardGfx);

    // Title text
    const title = this.add.text(0, cardY + 14, 'Golden Güzellik', {
      fontSize: '22px',
      color: '#f3d36b',
      fontFamily: FONT_DISPLAY,
      fontStyle: 'bold',
      align: 'center',
    });
    title.setOrigin(0.5, 0);
    this.headerContainer.add(title);

    // Subtitle
    const subtitle = this.add.text(0, cardY + 39, 'Altın Hediye Oyunu', {
      fontSize: '11px',
      color: '#d6af36',
      fontFamily: FONT_BODY,
      letterSpacing: 3,
      align: 'center',
    });
    subtitle.setOrigin(0.5, 0);
    this.headerContainer.add(subtitle);
  }
}
