import Phaser from 'phaser';
import { IGameObject } from './Rock';

// ── Luxury Box Color Schemes ──────────────────────────────
const BOX_STYLES = {
  white: {
    body:        0xf0ece4,
    bodyDark:    0xd8d2c6,
    bodyLight:   0xfaf8f4,
    lid:         0xf5f2ec,
    lidLight:    0xffffff,
    ribbon:      0xc99b2b,
    ribbonLight: 0xe6c25a,
    ribbonDark:  0x8f6a14,
    bow:         0xc99b2b,
    bowLight:    0xe6c25a,
    shadow:      0x9e9688,
  },
  pink: {
    body:        0xe8b4b8,
    bodyDark:    0xd49a9e,
    bodyLight:   0xf2d0d3,
    lid:         0xefc0c4,
    lidLight:    0xf8dfe1,
    ribbon:      0xc9917a,
    ribbonLight: 0xe0b5a2,
    ribbonDark:  0x9e6b56,
    bow:         0xc9917a,
    bowLight:    0xe0b5a2,
    shadow:      0xa88a8c,
  },
  black: {
    body:        0x1a1a1a,
    bodyDark:    0x111111,
    bodyLight:   0x2a2a2a,
    lid:         0x222222,
    lidLight:    0x333333,
    ribbon:      0xc99b2b,
    ribbonLight: 0xe6c25a,
    ribbonDark:  0x8f6a14,
    bow:         0xc99b2b,
    bowLight:    0xe6c25a,
    shadow:      0x0a0a0a,
  },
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
    style: 'white' | 'black' | 'pink'
  ) {
    this.id = id;
    this.size = size;
    this.position = { x, y };

    this.container = scene.add.container(x, y);
    const g = scene.add.graphics();
    const colors = BOX_STYLES[style];

    // Determine box dimensions based on size
    let boxW: number, boxH: number, lidH: number;
    switch (size) {
      case 'small':
        this.radius = 25;
        this.weight = 15;
        boxW = 44;
        boxH = 36;
        lidH = 10;
        break;
      case 'medium':
        this.radius = 35;
        this.weight = 25;
        boxW = 60;
        boxH = 48;
        lidH = 13;
        break;
      case 'large':
        this.radius = 45;
        this.weight = 40;
        boxW = 78;
        boxH = 62;
        lidH = 16;
        break;
    }

    const halfW = boxW / 2;
    const halfH = boxH / 2;
    const ribbonW = Math.max(8, boxW * 0.14);
    const halfRibbon = ribbonW / 2;

    // ── Drop Shadow ─────────────────────────────────────
    g.fillStyle(0x000000, 0.3);
    g.fillRoundedRect(-halfW + 3, -halfH + 5, boxW, boxH, 3);

    // ── Box Body (bottom portion) ───────────────────────
    const bodyTop = -halfH + lidH;
    const bodyH = boxH - lidH;

    // Body base
    g.fillStyle(colors.body, 1);
    g.fillRoundedRect(-halfW, bodyTop, boxW, bodyH, { tl: 0, tr: 0, bl: 3, br: 3 });

    // Body dark right face (3D depth)
    g.fillStyle(colors.bodyDark, 1);
    g.fillRect(halfW - 6, bodyTop, 6, bodyH - 3);

    // Body bottom dark edge
    g.fillStyle(colors.bodyDark, 0.7);
    g.fillRect(-halfW, halfH - 5, boxW, 5);

    // Body light left edge (top-left highlight)
    g.fillStyle(colors.bodyLight, 0.7);
    g.fillRect(-halfW, bodyTop, 4, bodyH * 0.7);

    // ── Lid ─────────────────────────────────────────────
    // Lid extends slightly beyond body for 3D effect
    const lidOverhang = 3;
    const lidW = boxW + lidOverhang * 2;
    const lidLeft = -halfW - lidOverhang;

    g.fillStyle(colors.lid, 1);
    g.fillRoundedRect(lidLeft, -halfH, lidW, lidH, { tl: 3, tr: 3, bl: 0, br: 0 });

    // Lid highlight (top edge glow)
    g.fillStyle(colors.lidLight, 0.6);
    g.fillRect(lidLeft + 2, -halfH + 1, lidW - 4, 3);

    // Lid bottom shadow line
    g.lineStyle(1, colors.shadow, 0.5);
    g.beginPath();
    g.moveTo(lidLeft, -halfH + lidH);
    g.lineTo(lidLeft + lidW, -halfH + lidH);
    g.strokePath();

    // ── Vertical Ribbon ─────────────────────────────────
    g.fillStyle(colors.ribbon, 1);
    g.fillRect(-halfRibbon, -halfH, ribbonW, boxH);

    // Ribbon highlight (left edge)
    g.fillStyle(colors.ribbonLight, 0.5);
    g.fillRect(-halfRibbon, -halfH, 2, boxH);

    // Ribbon shadow (right edge)
    g.fillStyle(colors.ribbonDark, 0.4);
    g.fillRect(halfRibbon - 2, -halfH, 2, boxH);

    // ── Horizontal Ribbon (on lid/body junction) ────────
    const hRibbonY = bodyTop - halfRibbon;
    g.fillStyle(colors.ribbon, 1);
    g.fillRect(-halfW, hRibbonY, boxW, ribbonW);

    g.fillStyle(colors.ribbonLight, 0.4);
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
    g.fillStyle(colors.bowLight, 0.4);
    g.fillEllipse(-bowLoopW * 0.7, bowCenterY - bowLoopH * 0.15, bowLoopW * 0.5, bowLoopH * 0.5);

    // Right bow loop
    g.fillStyle(colors.bow, 1);
    g.fillEllipse(bowLoopW * 0.6, bowCenterY, bowLoopW, bowLoopH);
    g.fillStyle(colors.bowLight, 0.4);
    g.fillEllipse(bowLoopW * 0.5, bowCenterY - bowLoopH * 0.15, bowLoopW * 0.5, bowLoopH * 0.5);

    // Bow center knot
    g.fillStyle(colors.ribbonDark, 1);
    g.fillEllipse(0, bowCenterY, bowLoopW * 0.35, bowLoopH * 0.55);
    g.fillStyle(colors.bow, 1);
    g.fillEllipse(0, bowCenterY, bowLoopW * 0.25, bowLoopH * 0.4);

    // ── Subtle Edge Outline ─────────────────────────────
    g.lineStyle(0.8, colors.shadow, 0.25);
    g.strokeRoundedRect(-halfW, -halfH, boxW, boxH, 3);

    // ── Specular corner highlight ───────────────────────
    g.fillStyle(0xffffff, 0.12);
    g.fillRoundedRect(-halfW + 2, -halfH + 2, 12, 8, 2);

    this.container.add(g);
  }
}
