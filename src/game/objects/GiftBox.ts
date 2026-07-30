import Phaser from 'phaser';
import { IGameObject } from './Rock';

// ── Boutique Gift Box Palettes ────────────────────────
const BOX_STYLES = {
  pink: {
    body:        0xF5E6E8, // Soft Pink
    bodyDark:    0xEADDDF,
    lid:         0xFAF0F1,
    ribbon:      0xD4AF37, // Gold
    ribbonDark:  0xB5952F,
    shadow:      0xE0CFD2,
  },
  champagne: {
    body:        0xF2EAD3, // Champagne
    bodyDark:    0xE6DEC5,
    lid:         0xF7F1DF,
    ribbon:      0xFFFFFF, // White
    ribbonDark:  0xEAEAEA,
    shadow:      0xDFD6BD,
  },
  ivory: {
    body:        0xFDFBF7, // Ivory
    bodyDark:    0xF0EFEA,
    lid:         0xFFFFFF,
    ribbon:      0xD4AF37, // Gold
    ribbonDark:  0xB5952F,
    shadow:      0xE6E3DD,
  },
  navy: {
    body:        0x1C2841, // Deep Navy
    bodyDark:    0x151E32,
    lid:         0x212E4A,
    ribbon:      0xF2EAD3, // Champagne
    ribbonDark:  0xDECFA8,
    shadow:      0x111928,
  },
  black: {
    body:        0x222222, // Matte Black
    bodyDark:    0x191919,
    lid:         0x2A2A2A,
    ribbon:      0xD4AF37, // Gold
    ribbonDark:  0xB5952F,
    shadow:      0x111111,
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
    style: 'pink' | 'champagne' | 'ivory' | 'navy' | 'black'
  ) {
    this.id = id;
    this.size = size;
    this.position = { x, y };

    this.container = scene.add.container(x, y);
    const g = scene.add.graphics();
    
    // Fallback if style is missing (TypeScript protects this, but just in case)
    const colors = BOX_STYLES[style] || BOX_STYLES.pink;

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
        scaleRatio = 1.25;
        break;
    }
    
    // Better proportions: slightly wider and shorter for a boutique look
    const boxW = sw * 0.16 * scaleRatio;
    const boxH = boxW * 0.75; 
    const lidH = boxH * 0.25;
    this.radius = Math.max(boxW, boxH) / 2;

    const halfW = boxW / 2;
    const halfH = boxH / 2;
    
    // Thinner, elegant ribbon
    const ribbonW = Math.max(4, boxW * 0.08); 
    const halfRibbon = ribbonW / 2;

    // ── Drop Shadow ─────────────────────────────────────────
    g.fillStyle(0x000000, 0.12);
    g.fillRoundedRect(-halfW + 2, -halfH + 4, boxW, boxH, 2);

    // ── Box Body ────────────────────────────────────────────
    const bodyTop = -halfH + lidH;
    const bodyH = boxH - lidH;
    const cornerRadius = 3;

    // Base Fill
    g.fillStyle(colors.body, 1);
    g.fillRoundedRect(-halfW, bodyTop, boxW, bodyH, { tl: 0, tr: 0, bl: cornerRadius, br: cornerRadius });

    // Very subtle gradient/darker bottom edge (max 10% variance)
    g.fillGradientStyle(colors.body, colors.body, colors.bodyDark, colors.bodyDark, 1, 1, 1, 1);
    g.fillRoundedRect(-halfW, bodyTop, boxW, bodyH, { tl: 0, tr: 0, bl: cornerRadius, br: cornerRadius });

    // ── Lid ───────────────────────────────────────────────
    const lidOverhang = 2; // Subtle overhang
    const lidW = boxW + lidOverhang * 2;
    const lidLeft = -halfW - lidOverhang;

    g.fillStyle(colors.lid, 1);
    g.fillRoundedRect(lidLeft, -halfH, lidW, lidH, { tl: cornerRadius, tr: cornerRadius, bl: 0, br: 0 });

    // Lid bottom shadow line
    g.lineStyle(1, colors.shadow, 0.5);
    g.beginPath();
    g.moveTo(lidLeft, -halfH + lidH);
    g.lineTo(lidLeft + lidW, -halfH + lidH);
    g.strokePath();

    // ── Vertical Ribbon ───────────────────────────────────
    g.fillStyle(colors.ribbon, 1);
    g.fillRect(-halfRibbon, -halfH, ribbonW, boxH);
    
    // Subtle shadow on ribbon left edge
    g.fillStyle(colors.ribbonDark, 0.3);
    g.fillRect(-halfRibbon, -halfH, 1, boxH);

    // ── Horizontal Ribbon ─────────────────────────────────
    const hRibbonY = bodyTop - halfRibbon;
    g.fillStyle(colors.ribbon, 1);
    g.fillRect(-halfW, hRibbonY, boxW, ribbonW);

    g.fillStyle(colors.ribbonDark, 0.3);
    g.fillRect(-halfW, hRibbonY + ribbonW - 1, boxW, 1);

    // ── Bow (Elegant, thin, minimal) ──────────────────────
    const bowCenterY = -halfH - 1;
    const bowLoopW = Math.max(10, boxW * 0.18);
    const bowLoopH = Math.max(6, boxH * 0.12);

    // Left bow loop
    g.lineStyle(1.5, colors.ribbon, 1);
    g.strokeEllipse(-bowLoopW * 0.5, bowCenterY, bowLoopW, bowLoopH);

    // Right bow loop
    g.strokeEllipse(bowLoopW * 0.5, bowCenterY, bowLoopW, bowLoopH);

    // Bow center knot
    g.fillStyle(colors.ribbon, 1);
    g.fillEllipse(0, bowCenterY, ribbonW * 0.8, ribbonW * 0.6);

    // Subtle edge outline to separate from background
    g.lineStyle(0.5, colors.shadow, 0.2);
    g.strokeRoundedRect(-halfW, -halfH, boxW, boxH, cornerRadius);

    this.container.add(g);
  }
}
