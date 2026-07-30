import Phaser from 'phaser';
import { IGameObject } from './Rock';

// ── Luxury Box Color Schemes ──────────────────────────────
const BOX_STYLES = {
  gold: {
    body:        0xd4af37,
    bodyDark:    0xa67c00,
    bodyLight:   0xffea8c,
    lid:         0xebd27c,
    lidLight:    0xfff9e6,
    ribbon:      0x1c1307,
    ribbonLight: 0x3e2a14,
    ribbonDark:  0x000000,
    bow:         0x1c1307,
    bowLight:    0x3e2a14,
    shadow:      0x8b7324,
  },
  burgundy: {
    body:        0x800020,
    bodyDark:    0x4d0013,
    bodyLight:   0xb3002d,
    lid:         0x990026,
    lidLight:    0xcc0033,
    ribbon:      0xd4af37,
    ribbonLight: 0xffea8c,
    ribbonDark:  0xa67c00,
    bow:         0xd4af37,
    bowLight:    0xffea8c,
    shadow:      0x33000d,
  },
  emerald: {
    body:        0x0F6B4F,
    bodyDark:    0x063b2a,
    bodyLight:   0x159c73,
    lid:         0x118561,
    lidLight:    0x19b889,
    ribbon:      0xd4af37,
    ribbonLight: 0xffea8c,
    ribbonDark:  0xa67c00,
    bow:         0xd4af37,
    bowLight:    0xffea8c,
    shadow:      0x05261c,
  },
  navy: {
    body:        0x001830,
    bodyDark:    0x000a14,
    bodyLight:   0x002c59,
    lid:         0x002142,
    lidLight:    0x00376e,
    ribbon:      0xc0c0c0,
    ribbonLight: 0xffffff,
    ribbonDark:  0x808080,
    bow:         0xc0c0c0,
    bowLight:    0xffffff,
    shadow:      0x00050a,
  },
  champagne: {
    body:        0xf7e7ce,
    bodyDark:    0xd1bc9b,
    bodyLight:   0xfff8ed,
    lid:         0xfaf1e3,
    lidLight:    0xffffff,
    ribbon:      0xd4af37,
    ribbonLight: 0xffea8c,
    ribbonDark:  0xa67c00,
    bow:         0xd4af37,
    bowLight:    0xffea8c,
    shadow:      0x8b7c63,
  },
  black: {
    body:        0x1a1a1a,
    bodyDark:    0x0a0a0a,
    bodyLight:   0x2a2a2a,
    lid:         0x222222,
    lidLight:    0x333333,
    ribbon:      0xd4af37,
    ribbonLight: 0xffea8c,
    ribbonDark:  0xa67c00,
    bow:         0xd4af37,
    bowLight:    0xffea8c,
    shadow:      0x050505,
  }
} as const;

export class GiftBox implements IGameObject {
  public id: string;
  public type: 'rock' | 'giftbox' = 'giftbox';
  public size: 'small' | 'medium' | 'large';
  public weight: number;
  public position: { x: number; y: number };
  public radius: number;
  public container: Phaser.GameObjects.Container;

  constructor(
    scene: Phaser.Scene,
    id: string,
    x: number,
    y: number,
    size: 'small' | 'medium' | 'large',
    style: 'gold' | 'burgundy' | 'emerald' | 'navy' | 'champagne' | 'black'
  ) {
    this.id = id;
    this.size = size;
    this.position = { x, y };

    this.container = scene.add.container(x, y);
    const g = scene.add.graphics();
    const colors = BOX_STYLES[style];

    // Determine box dimensions based on size
    const sw = scene.scale.width;
    let scaleRatio = 1;
    switch (size) {
      case 'small':
        this.weight = 15;
        scaleRatio = 0.8;
        break;
      case 'medium':
        this.weight = 25;
        scaleRatio = 1.0;
        break;
      case 'large':
        this.weight = 40;
        scaleRatio = 1.3;
        break;
    }
    
    const boxW = sw * 0.15 * scaleRatio;
    const boxH = boxW * 0.8;
    const lidH = boxH * 0.22;
    this.radius = Math.max(boxW, boxH) / 2;

    const halfW = boxW / 2;
    const halfH = boxH / 2;
    const ribbonW = Math.max(8, boxW * 0.14);
    const halfRibbon = ribbonW / 2;

    // ── Layered Drop Shadow (Premium) ───────────────────
    const shadowLayers = [
      { alpha: 0.1, inflate: 1.15, dy: 10 },
      { alpha: 0.2, inflate: 1.05, dy: 5 },
      { alpha: 0.4, inflate: 1.0, dy: 0 },
    ];
    for (const sh of shadowLayers) {
      g.fillStyle(0x000000, sh.alpha);
      const w = boxW * sh.inflate;
      const h = boxH * sh.inflate;
      g.fillRoundedRect((-w / 2) + 2, (-h / 2) + sh.dy + 4, w, h, 3);
    }

    // ── Box Body (Gradient) ──────────────────────────────
    const bodyTop = -halfH + lidH;
    const bodyH = boxH - lidH;

    // Body base with luxury gradient
    g.fillGradientStyle(colors.bodyLight, colors.bodyLight, colors.bodyDark, colors.bodyDark, 1, 1, 1, 1);
    g.fillRoundedRect(-halfW, bodyTop, boxW, bodyH, { tl: 0, tr: 0, bl: 3, br: 3 });

    // Body dark right face (3D depth)
    g.fillStyle(colors.bodyDark, 0.8);
    g.fillRect(halfW - 6, bodyTop, 6, bodyH - 3);

    // Body bottom dark edge
    g.fillStyle(colors.bodyDark, 0.7);
    g.fillRect(-halfW, halfH - 5, boxW, 5);

    // Body light left edge (top-left highlight)
    g.fillStyle(colors.bodyLight, 0.7);
    g.fillRect(-halfW, bodyTop, 4, bodyH * 0.7);

    // ── Lid (Gradient) ───────────────────────────────────
    const lidOverhang = 3;
    const lidW = boxW + lidOverhang * 2;
    const lidLeft = -halfW - lidOverhang;

    g.fillGradientStyle(colors.lidLight, colors.lidLight, colors.lid, colors.lid, 1, 1, 1, 1);
    g.fillRoundedRect(lidLeft, -halfH, lidW, lidH, { tl: 3, tr: 3, bl: 0, br: 0 });

    // Lid highlight (top edge glow)
    g.fillStyle(0xffffff, 0.5);
    g.fillRect(lidLeft + 2, -halfH + 1, lidW - 4, 2);

    // Lid bottom shadow line
    g.lineStyle(1, colors.shadow, 0.6);
    g.beginPath();
    g.moveTo(lidLeft, -halfH + lidH);
    g.lineTo(lidLeft + lidW, -halfH + lidH);
    g.strokePath();

    // ── Vertical Metallic Ribbon ────────────────────────
    // Dark edges
    g.fillStyle(colors.ribbonDark, 1);
    g.fillRect(-halfRibbon, -halfH, ribbonW, boxH);
    
    // Main ribbon body
    g.fillStyle(colors.ribbon, 1);
    g.fillRect(-halfRibbon + 1, -halfH, ribbonW - 2, boxH);

    // Bright center highlight
    g.fillStyle(colors.ribbonLight, 0.9);
    g.fillRect(-1, -halfH, 2, boxH);

    // Thin reflected specular edge
    g.fillStyle(0xffffff, 0.7);
    g.fillRect(-halfRibbon + 1, -halfH, 1, boxH);

    // ── Horizontal Metallic Ribbon ──────────────────────
    const hRibbonY = bodyTop - halfRibbon;
    // Dark edges
    g.fillStyle(colors.ribbonDark, 1);
    g.fillRect(-halfW, hRibbonY, boxW, ribbonW);

    // Main ribbon body
    g.fillStyle(colors.ribbon, 1);
    g.fillRect(-halfW, hRibbonY + 1, boxW, ribbonW - 2);

    // Bright center highlight
    g.fillStyle(colors.ribbonLight, 0.9);
    g.fillRect(-halfW, hRibbonY + (ribbonW/2) - 1, boxW, 2);

    // Thin reflected specular edge
    g.fillStyle(0xffffff, 0.7);
    g.fillRect(-halfW, hRibbonY + 1, boxW, 1);

    // ── Bow (Metallic rendering) ────────────────────────
    const bowCenterY = -halfH - 2;
    const bowLoopW = Math.max(12, boxW * 0.22);
    const bowLoopH = Math.max(8, boxH * 0.16);

    // Bow shadow
    g.fillStyle(0x000000, 0.25);
    g.fillEllipse(1, bowCenterY + 2, bowLoopW * 2.2, bowLoopH * 1.6);

    // Left bow loop
    g.fillStyle(colors.ribbonDark, 1);
    g.fillEllipse(-bowLoopW * 0.6, bowCenterY, bowLoopW, bowLoopH); // Base dark
    g.fillStyle(colors.bow, 1);
    g.fillEllipse(-bowLoopW * 0.6, bowCenterY, bowLoopW - 2, bowLoopH - 2); // Base core
    g.fillStyle(colors.bowLight, 0.9);
    g.fillEllipse(-bowLoopW * 0.7, bowCenterY - bowLoopH * 0.15, bowLoopW * 0.5, bowLoopH * 0.5); // Highlight
    g.fillStyle(0xffffff, 0.6);
    g.fillEllipse(-bowLoopW * 0.8, bowCenterY - bowLoopH * 0.2, bowLoopW * 0.2, bowLoopH * 0.2); // Specular

    // Right bow loop
    g.fillStyle(colors.ribbonDark, 1);
    g.fillEllipse(bowLoopW * 0.6, bowCenterY, bowLoopW, bowLoopH);
    g.fillStyle(colors.bow, 1);
    g.fillEllipse(bowLoopW * 0.6, bowCenterY, bowLoopW - 2, bowLoopH - 2);
    g.fillStyle(colors.bowLight, 0.9);
    g.fillEllipse(bowLoopW * 0.5, bowCenterY - bowLoopH * 0.15, bowLoopW * 0.5, bowLoopH * 0.5);
    g.fillStyle(0xffffff, 0.6);
    g.fillEllipse(bowLoopW * 0.8, bowCenterY - bowLoopH * 0.2, bowLoopW * 0.2, bowLoopH * 0.2);

    // Bow center knot
    g.fillStyle(colors.ribbonDark, 1);
    g.fillEllipse(0, bowCenterY, bowLoopW * 0.35, bowLoopH * 0.55);
    g.fillStyle(colors.bow, 1);
    g.fillEllipse(0, bowCenterY, bowLoopW * 0.25, bowLoopH * 0.4);
    g.fillStyle(colors.bowLight, 0.8);
    g.fillEllipse(-1, bowCenterY - 1, bowLoopW * 0.1, bowLoopH * 0.2);

    // ── Subtle Edge Outline ─────────────────────────────
    g.lineStyle(0.8, colors.shadow, 0.4);
    g.strokeRoundedRect(-halfW, -halfH, boxW, boxH, 3);

    // ── Specular corner highlight ───────────────────────
    g.fillStyle(0xffffff, 0.2);
    g.fillRoundedRect(-halfW + 2, -halfH + 2, 12, 8, 2);

    this.container.add(g);

    // ── Pulse Animation (Idle) ──────────────────────────
    scene.tweens.add({
      targets: this.container,
      scale: 1.03,
      duration: Phaser.Math.Between(2200, 2800),
      ease: 'Sine.easeInOut',
      yoyo: true,
      repeat: -1,
      delay: Phaser.Math.Between(0, 1000)
    });

    // ── Luxury Sparkles ─────────────────────────────────
    for (let i = 0; i < 3; i++) {
      const sparkle = scene.add.graphics();
      // Draw tiny cross sparkle
      sparkle.fillStyle(0xffffff, 1);
      sparkle.fillRect(-0.5, -2, 1, 4);
      sparkle.fillRect(-2, -0.5, 4, 1);
      
      const spX = Phaser.Math.Between(-boxW/2, boxW/2);
      const spY = Phaser.Math.Between(-boxH/2, boxH/2);
      sparkle.setPosition(spX, spY);
      
      this.container.add(sparkle);

      scene.tweens.add({
        targets: sparkle,
        alpha: { start: 0, to: 0.7 },
        scale: { start: 0.3, to: 1.2 },
        angle: 180,
        duration: Phaser.Math.Between(1500, 2500),
        ease: 'Sine.easeInOut',
        yoyo: true,
        repeat: -1,
        delay: Phaser.Math.Between(0, 2000)
      });
    }
  }
}
