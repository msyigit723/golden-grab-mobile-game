import Phaser from 'phaser';
import { IGameObject } from './Rock';

// ── Minimal Luxury Box Color Schemes ────────────────────────
const BOX_STYLES = {
  pink: {
    body:        0xf4dce0,
    bodyDark:    0xe4c5cb,
    bodyLight:   0xffe8ec,
    lid:         0xf9e3e7,
    lidLight:    0xfff3f5,
    ribbon:      0xd4af37,
    ribbonLight: 0xe8cc71,
    ribbonDark:  0xa67c00,
    bow:         0xd4af37,
    bowLight:    0xe8cc71,
    shadow:      0xdcb3bc,
  },
  white: {
    body:        0xfdfcf8,
    bodyDark:    0xe8e4dc,
    bodyLight:   0xffffff,
    lid:         0xfdfcf8,
    lidLight:    0xffffff,
    ribbon:      0xd4af37,
    ribbonLight: 0xe8cc71,
    ribbonDark:  0xa67c00,
    bow:         0xd4af37,
    bowLight:    0xe8cc71,
    shadow:      0xd5d0c8,
  },
  black: {
    body:        0x2c2c2c,
    bodyDark:    0x1f1f1f,
    bodyLight:   0x3a3a3a,
    lid:         0x2a2a2a,
    lidLight:    0x383838,
    ribbon:      0xd4af37,
    ribbonLight: 0xe8cc71,
    ribbonDark:  0xa67c00,
    bow:         0xd4af37,
    bowLight:    0xe8cc71,
    shadow:      0x151515,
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
    style: 'pink' | 'white' | 'black'
  ) {
    this.id = id;
    this.size = size;
    this.position = { x, y };

    this.container = scene.add.container(x, y);
    const g = scene.add.graphics();
    const colors = BOX_STYLES[style];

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

    // ── Drop Shadow (Clean, single layer) ───────────────────
    g.fillStyle(0x000000, 0.15);
    g.fillRoundedRect(-halfW + 3, -halfH + 5, boxW, boxH, 3);

    // ── Box Body ──────────────────────────────────────────
    const bodyTop = -halfH + lidH;
    const bodyH = boxH - lidH;

    // Base
    g.fillStyle(colors.body, 1);
    g.fillRoundedRect(-halfW, bodyTop, boxW, bodyH, { tl: 0, tr: 0, bl: 3, br: 3 });

    // Right dark face
    g.fillStyle(colors.bodyDark, 0.7);
    g.fillRect(halfW - 6, bodyTop, 6, bodyH - 3);

    // Bottom dark edge
    g.fillStyle(colors.bodyDark, 0.5);
    g.fillRect(-halfW, halfH - 5, boxW, 5);

    // Left light edge
    g.fillStyle(colors.bodyLight, 0.7);
    g.fillRect(-halfW, bodyTop, 4, bodyH * 0.7);

    // ── Lid ─────────────────────────────────────────────
    const lidOverhang = 3;
    const lidW = boxW + lidOverhang * 2;
    const lidLeft = -halfW - lidOverhang;

    g.fillStyle(colors.lid, 1);
    g.fillRoundedRect(lidLeft, -halfH, lidW, lidH, { tl: 3, tr: 3, bl: 0, br: 0 });

    // Lid highlight
    g.fillStyle(colors.lidLight, 0.7);
    g.fillRect(lidLeft + 2, -halfH + 1, lidW - 4, 2);

    // Lid bottom shadow line
    g.lineStyle(1, colors.shadow, 0.4);
    g.beginPath();
    g.moveTo(lidLeft, -halfH + lidH);
    g.lineTo(lidLeft + lidW, -halfH + lidH);
    g.strokePath();

    // ── Vertical Ribbon ─────────────────────────────────
    g.fillStyle(colors.ribbon, 1);
    g.fillRect(-halfRibbon, -halfH, ribbonW, boxH);
    
    // Ribbon highlight
    g.fillStyle(colors.ribbonLight, 0.6);
    g.fillRect(-halfRibbon, -halfH, 2, boxH);

    // Ribbon shadow
    g.fillStyle(colors.ribbonDark, 0.4);
    g.fillRect(halfRibbon - 2, -halfH, 2, boxH);

    // ── Horizontal Ribbon ───────────────────────────────
    const hRibbonY = bodyTop - halfRibbon;
    g.fillStyle(colors.ribbon, 1);
    g.fillRect(-halfW, hRibbonY, boxW, ribbonW);

    g.fillStyle(colors.ribbonLight, 0.5);
    g.fillRect(-halfW, hRibbonY, boxW, 2);

    // ── Bow ─────────────────────────────────────────────
    const bowCenterY = -halfH - 2;
    const bowLoopW = Math.max(12, boxW * 0.22);
    const bowLoopH = Math.max(8, boxH * 0.16);

    // Bow shadow
    g.fillStyle(0x000000, 0.15);
    g.fillEllipse(1, bowCenterY + 2, bowLoopW * 2.2, bowLoopH * 1.6);

    // Left bow loop
    g.fillStyle(colors.bow, 1);
    g.fillEllipse(-bowLoopW * 0.6, bowCenterY, bowLoopW, bowLoopH);
    g.fillStyle(colors.bowLight, 0.5);
    g.fillEllipse(-bowLoopW * 0.7, bowCenterY - bowLoopH * 0.15, bowLoopW * 0.5, bowLoopH * 0.5);

    // Right bow loop
    g.fillStyle(colors.bow, 1);
    g.fillEllipse(bowLoopW * 0.6, bowCenterY, bowLoopW, bowLoopH);
    g.fillStyle(colors.bowLight, 0.5);
    g.fillEllipse(bowLoopW * 0.5, bowCenterY - bowLoopH * 0.15, bowLoopW * 0.5, bowLoopH * 0.5);

    // Bow center knot
    g.fillStyle(colors.ribbonDark, 1);
    g.fillEllipse(0, bowCenterY, bowLoopW * 0.35, bowLoopH * 0.55);
    g.fillStyle(colors.bow, 1);
    g.fillEllipse(0, bowCenterY, bowLoopW * 0.25, bowLoopH * 0.4);

    // ── Subtle Edge Outline ─────────────────────────────
    g.lineStyle(0.8, colors.shadow, 0.2);
    g.strokeRoundedRect(-halfW, -halfH, boxW, boxH, 3);

    this.container.add(g);
  }
}
