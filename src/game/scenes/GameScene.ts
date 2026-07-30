import Phaser from 'phaser';
import { HookSystem, HookState } from '../objects/HookSystem';
import { SpawnSystem } from '../objects/SpawnSystem';
import { CollisionSystem } from '../objects/CollisionSystem';
import { IGameObject } from '../objects/Rock';

// ── Luxury Premium Color Palette ───────────────────────────
const COLORS = {
  BACKGROUND:    0xFFF8E8,
  PAPER_GRAIN:   0xE7D7B1,
  PAPER_SPECKLE: 0xD7B86F,
  FRAME_GOLD:    0xCBA24B,
  FRAME_LIGHT:   0xFFFDF6,
} as const;

export default class GameScene extends Phaser.Scene {
  private hookSystem!: HookSystem;
  private spawnSystem!: SpawnSystem;
  private collisionSystem!: CollisionSystem;

  private bgGraphics!: Phaser.GameObjects.Graphics;
  private overlayGraphics!: Phaser.GameObjects.Graphics;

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

    this.cameras.main.setBackgroundColor('#FFF8E8');
    this.bgGraphics = this.add.graphics();
    this.drawPremiumBackground(w, h);

    this.overlayGraphics = this.add.graphics();
    this.overlayGraphics.setDepth(99);
    this.drawFrame(w, h);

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
    this.fadeOverlay.fillStyle(COLORS.BACKGROUND, 1);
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

    if (this.overlayGraphics) {
      this.overlayGraphics.clear();
      this.drawFrame(w, h);
    }
    
    if (this.fadeOverlay) {
      this.fadeOverlay.clear();
      this.fadeOverlay.fillStyle(COLORS.BACKGROUND, this.fadeAlpha);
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

    g.fillStyle(COLORS.BACKGROUND, 1);
    g.fillRect(0, 0, w, h);

    // Static paper grain keeps the cream field tactile and the center clear.
    const grainCount = Math.max(44, Math.floor((w * h) / 8500));
    for (let i = 0; i < grainCount; i++) {
      const placeAtEdge = i % 3 !== 0;
      const edgeWidth = w * 0.17;
      const x = placeAtEdge
        ? (i % 2 === 0 ? Math.random() * edgeWidth : w - Math.random() * edgeWidth)
        : Math.random() * w;
      const y = Math.random() * h;
      const size = 0.45 + Math.random() * 0.8;
      g.fillStyle(COLORS.PAPER_GRAIN, 0.16 + Math.random() * 0.1);
      g.fillCircle(x, y, size);
    }

    // A handful of warm, static flecks echo printed paper texture.
    const fleckCount = Math.max(18, Math.floor((w * h) / 18000));
    for (let i = 0; i < fleckCount; i++) {
      const x = i % 2 === 0
        ? Math.random() * w * 0.24
        : w - Math.random() * w * 0.24;
      const y = h * (0.1 + Math.random() * 0.82);
      g.fillStyle(COLORS.PAPER_SPECKLE, 0.2 + Math.random() * 0.12);
      g.fillCircle(x, y, 0.8 + Math.random() * 1.1);
    }
  }

  private drawFrame(w: number, h: number) {
    const inset = Math.max(7, Math.min(w, h) * 0.018);
    const lineWidth = Math.max(1.5, Math.min(w, h) * 0.0035);
    const radius = inset * 1.2;

    this.overlayGraphics.lineStyle(lineWidth, COLORS.FRAME_GOLD, 0.82);
    this.overlayGraphics.strokeRoundedRect(inset, inset, w - inset * 2, h - inset * 2, radius);
    this.overlayGraphics.lineStyle(1, COLORS.FRAME_LIGHT, 0.7);
    this.overlayGraphics.strokeRoundedRect(inset + lineWidth + 1, inset + lineWidth + 1, w - (inset + lineWidth + 1) * 2, h - (inset + lineWidth + 1) * 2, radius * 0.8);
  }
}
