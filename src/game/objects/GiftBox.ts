import Phaser from 'phaser';
import { IGameObject } from './Rock';

const BOX_STYLES = {
  pink: {
    front: 0xF7B7C0,
    side: 0xDE929E,
    top: 0xFFD7DC,
    lid: 0xFBC5CB,
    ribbon: 0xE89FA0,
    ribbonShadow: 0xC77F87,
    bow: 0xF3B3B6,
    outline: 0xC9818B,
    shadow: 0xD7B4AD,
  },
  white: {
    front: 0xFFFCF5,
    side: 0xE9E1D4,
    top: 0xFFFFFF,
    lid: 0xF7F0E5,
    ribbon: 0xCEA033,
    ribbonShadow: 0xA8791F,
    bow: 0xDEB343,
    outline: 0xD9C8AD,
    shadow: 0xD8C8AB,
  },
  black: {
    front: 0x4B4740,
    side: 0x302E2A,
    top: 0x615A51,
    lid: 0x565048,
    ribbon: 0xD0A23A,
    ribbonShadow: 0xA67921,
    bow: 0xE0B849,
    outline: 0x2A2825,
    shadow: 0xB8A58A,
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
    style: 'pink' | 'white' | 'black' | 'champagne' | 'ivory' | 'navy'
  ) {
    this.id = id;
    this.size = size;
    this.position = { x, y };
    this.container = scene.add.container(x, y);

    let mappedStyle: keyof typeof BOX_STYLES = 'pink';
    if (style === 'black' || style === 'navy') mappedStyle = 'black';
    if (style === 'white' || style === 'champagne' || style === 'ivory') mappedStyle = 'white';
    const colors = BOX_STYLES[mappedStyle];

    let scaleRatio = 1;
    switch (size) {
      case 'small':
        this.weight = 15;
        scaleRatio = 0.85;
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

    // Dimensions and collision radius intentionally match the existing system.
    const bw = scene.scale.width * 0.16 * scaleRatio;
    this.radius = bw * 0.7;
    const sideW = bw * 0.24;
    const topH = bw * 0.18;
    const boxH = bw * 0.75;
    const cornerRadius = Math.max(2, bw * 0.06);
    const ribbonWidth = bw * 0.14;
    const halfRibbon = ribbonWidth / 2;
    const lidHeight = Math.max(3, boxH * 0.18);
    const g = scene.add.graphics();

    // Soft colored contact shadow keeps the package grounded.
    g.fillStyle(colors.shadow, 0.3);
    g.fillEllipse(sideW * 0.18, boxH * 0.48 + 3, bw * 1.04, boxH * 0.28);

    // Compact boutique-box body with just enough perspective for depth.
    g.fillStyle(colors.front, 1);
    g.fillRoundedRect(-bw / 2, -boxH / 2, bw, boxH, cornerRadius);

    g.fillStyle(colors.side, 1);
    g.beginPath();
    g.moveTo(bw / 2, -boxH / 2);
    g.lineTo(bw / 2 + sideW, -boxH / 2 - topH);
    g.lineTo(bw / 2 + sideW, boxH / 2 - topH);
    g.lineTo(bw / 2, boxH / 2);
    g.closePath();
    g.fillPath();

    g.fillStyle(colors.top, 1);
    g.beginPath();
    g.moveTo(-bw / 2, -boxH / 2);
    g.lineTo(bw / 2, -boxH / 2);
    g.lineTo(bw / 2 + sideW, -boxH / 2 - topH);
    g.lineTo(-bw / 2 + sideW, -boxH / 2 - topH);
    g.closePath();
    g.fillPath();

    // A fine lid line makes the package feel finished without adding busy detail.
    g.fillStyle(colors.lid, 0.86);
    g.fillRoundedRect(-bw / 2, -boxH / 2, bw, lidHeight, cornerRadius);
    g.lineStyle(Math.max(0.7, bw * 0.012), colors.outline, 0.38);
    g.beginPath();
    g.moveTo(-bw / 2 + cornerRadius, -boxH / 2 + lidHeight);
    g.lineTo(bw / 2 - cornerRadius, -boxH / 2 + lidHeight);
    g.strokePath();

    // One clean vertical ribbon wraps the front, lid, top, and side.
    g.fillStyle(colors.ribbon, 1);
    g.fillRect(-halfRibbon, -boxH / 2, ribbonWidth, boxH);

    g.beginPath();
    g.moveTo(-halfRibbon, -boxH / 2);
    g.lineTo(halfRibbon, -boxH / 2);
    g.lineTo(halfRibbon + sideW, -boxH / 2 - topH);
    g.lineTo(-halfRibbon + sideW, -boxH / 2 - topH);
    g.closePath();
    g.fillPath();

    g.fillStyle(colors.ribbonShadow, 0.9);
    g.beginPath();
    g.moveTo(bw / 2, -halfRibbon);
    g.lineTo(bw / 2 + sideW, -topH - halfRibbon);
    g.lineTo(bw / 2 + sideW, -topH + halfRibbon);
    g.lineTo(bw / 2, halfRibbon);
    g.closePath();
    g.fillPath();

    g.lineStyle(Math.max(0.7, bw * 0.011), colors.outline, 0.45);
    g.strokeRoundedRect(-bw / 2, -boxH / 2, bw, boxH, cornerRadius);
    g.beginPath();
    g.moveTo(bw / 2, -boxH / 2);
    g.lineTo(bw / 2 + sideW, -boxH / 2 - topH);
    g.lineTo(bw / 2 + sideW, boxH / 2 - topH);
    g.strokePath();

    // Small, symmetrical bow centered on the lid.
    const bowX = sideW / 2;
    const bowY = -boxH / 2 - topH * 0.56;
    const loopW = ribbonWidth * 1.5;
    const loopH = ribbonWidth * 0.88;
    g.fillStyle(colors.ribbonShadow, 0.28);
    g.fillEllipse(bowX, bowY + loopH * 0.42, loopW * 2.15, loopH * 1.05);
    g.fillStyle(colors.bow, 1);
    g.fillEllipse(bowX - loopW * 0.48, bowY, loopW, loopH);
    g.fillEllipse(bowX + loopW * 0.48, bowY, loopW, loopH);
    g.fillStyle(colors.ribbon, 1);
    g.fillCircle(bowX, bowY, ribbonWidth * 0.48);
    g.lineStyle(Math.max(0.6, bw * 0.009), colors.ribbonShadow, 0.56);
    g.strokeEllipse(bowX - loopW * 0.48, bowY, loopW * 0.55, loopH * 0.42);
    g.strokeEllipse(bowX + loopW * 0.48, bowY, loopW * 0.55, loopH * 0.42);

    this.container.add(g);
  }
}
