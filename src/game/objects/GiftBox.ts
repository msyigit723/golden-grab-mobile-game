import Phaser from 'phaser';
import { IGameObject } from './Rock';

const BOX_STYLES = {
  pink: {
    front:       0xF8AFB7,
    side:        0xE697A1,
    top:         0xFFCDD3,
    ribbonFront: 0xE8A98E, 
    ribbonSide:  0xCD9078,
    ribbonTop:   0xFFC1A8,
    bow:         0xE8A98E,
    shadow:      0xE0CFD2,
  },
  white: {
    front:       0xF4F5F0,
    side:        0xE2E3DF,
    top:         0xFFFFFF,
    ribbonFront: 0xD6A32F,
    ribbonSide:  0xB3841D,
    ribbonTop:   0xF0C04F,
    bow:         0xD6A32F,
    shadow:      0xDFD6BD,
  },
  black: {
    front:       0x2E302F,
    side:        0x202120,
    top:         0x3F4140,
    ribbonFront: 0xD6A32F,
    ribbonSide:  0xB3841D,
    ribbonTop:   0xF0C04F,
    bow:         0xD6A32F,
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
    style: 'pink' | 'white' | 'black' | 'champagne' | 'ivory' | 'navy'
  ) {
    this.id = id;
    this.size = size;
    this.position = { x, y };

    this.container = scene.add.container(x, y);
    const g = scene.add.graphics();
    
    // Map previous style names to the core 3 requested by the image
    let mappedStyle: 'pink' | 'white' | 'black' = 'pink';
    if (style === 'black') mappedStyle = 'black';
    if (style === 'white' || style === 'champagne' || style === 'ivory') mappedStyle = 'white';
    if (style === 'navy') mappedStyle = 'black'; // Fallback
    
    const colors = BOX_STYLES[mappedStyle];

    const sw = scene.scale.width;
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
    
    // 3D Box Dimensions (Isometric-ish projection)
    const bw = sw * 0.16 * scaleRatio;
    this.radius = bw * 0.7; // Collision radius roughly matches bounding box
    
    const sideW = bw * 0.45; // Width of the right side face
    const topH = bw * 0.4; // Height of the top face
    const boxH = bw * 0.75; // Height of the front face
    
    // Anchor center is the middle of the front face
    
    // ── Drop Shadow ─────────────────────────────────────────
    g.fillStyle(0x000000, 0.15);
    g.beginPath();
    g.moveTo(-bw/2 - 5, boxH/2 + 5);
    g.lineTo(bw/2 - 5, boxH/2 + 5);
    g.lineTo(bw/2 + sideW - 5, boxH/2 - topH + 5);
    g.lineTo(-bw/2 + sideW - 5, boxH/2 - topH + 5);
    g.closePath();
    g.fillPath();

    // ── Box Body ────────────────────────────────────────────
    
    // Front Face
    g.fillStyle(colors.front, 1);
    g.fillRect(-bw/2, -boxH/2, bw, boxH);
    
    // Side Face (Right)
    g.fillStyle(colors.side, 1);
    g.beginPath();
    g.moveTo(bw/2, -boxH/2);
    g.lineTo(bw/2 + sideW, -boxH/2 - topH);
    g.lineTo(bw/2 + sideW, boxH/2 - topH);
    g.lineTo(bw/2, boxH/2);
    g.closePath();
    g.fillPath();
    
    // Top Face (Lid Base)
    g.fillStyle(colors.top, 1);
    g.beginPath();
    g.moveTo(-bw/2, -boxH/2);
    g.lineTo(bw/2, -boxH/2);
    g.lineTo(bw/2 + sideW, -boxH/2 - topH);
    g.lineTo(-bw/2 + sideW, -boxH/2 - topH);
    g.closePath();
    g.fillPath();
    
    // ── Ribbons ─────────────────────────────────────────────
    const rW = bw * 0.15; // Ribbon width
    const rHW = rW / 2;
    
    // Front Vertical Ribbon
    g.fillStyle(colors.ribbonFront, 1);
    g.fillRect(-rHW, -boxH/2, rW, boxH);
    
    // Front Horizontal Ribbon
    g.fillRect(-bw/2, -rHW, bw, rW);
    
    // Top Vertical Ribbon (Perspective)
    g.fillStyle(colors.ribbonTop, 1);
    g.beginPath();
    g.moveTo(-rHW, -boxH/2);
    g.lineTo(rHW, -boxH/2);
    g.lineTo(rHW + sideW, -boxH/2 - topH);
    g.lineTo(-rHW + sideW, -boxH/2 - topH);
    g.closePath();
    g.fillPath();

    // Top Horizontal Ribbon (Perspective)
    g.beginPath();
    g.moveTo(-bw/2 + sideW/2 - rHW, -boxH/2 - topH/2);
    g.lineTo(bw/2 + sideW/2 - rHW, -boxH/2 - topH/2);
    g.lineTo(bw/2 + sideW/2 + rHW, -boxH/2 - topH/2);
    g.lineTo(-bw/2 + sideW/2 + rHW, -boxH/2 - topH/2);
    g.closePath();
    g.fillPath();
    
    // Side Horizontal Ribbon
    g.fillStyle(colors.ribbonSide, 1);
    g.beginPath();
    g.moveTo(bw/2, -rHW);
    g.lineTo(bw/2 + sideW, -topH - rHW);
    g.lineTo(bw/2 + sideW, -topH + rHW);
    g.lineTo(bw/2, rHW);
    g.closePath();
    g.fillPath();

    // ── Outline / Definition Lines ──────────────────────────
    g.lineStyle(1, 0x000000, 0.08);
    // Left edge
    g.beginPath(); g.moveTo(-bw/2, -boxH/2); g.lineTo(-bw/2, boxH/2); g.strokePath();
    // Bottom edge
    g.beginPath(); g.moveTo(-bw/2, boxH/2); g.lineTo(bw/2, boxH/2); g.strokePath();
    // Right edge
    g.beginPath(); g.moveTo(bw/2, boxH/2); g.lineTo(bw/2, -boxH/2); g.strokePath();
    // Inner vertical corner
    g.beginPath(); g.moveTo(bw/2, -boxH/2); g.lineTo(bw/2 + sideW, -boxH/2 - topH); g.strokePath();
    // Inner horizontal corner
    g.beginPath(); g.moveTo(bw/2, -boxH/2); g.lineTo(-bw/2, -boxH/2); g.strokePath();
    
    // ── Bow (Looped 3D style) ───────────────────────────────
    // Bow is placed slightly above the center of the top face
    const bowX = sideW/2;
    const bowY = -boxH/2 - topH/2;
    
    // Bow Shadow
    g.fillStyle(0x000000, 0.1);
    g.fillEllipse(bowX, bowY + 2, rW * 2.5, rW * 1.5);
    
    // Back loop (Left)
    g.fillStyle(colors.ribbonSide, 1);
    g.fillEllipse(bowX - rW, bowY - 2, rW * 1.8, rW * 1.2);
    // Back loop (Right)
    g.fillEllipse(bowX + rW, bowY - 4, rW * 1.8, rW * 1.2);

    // Front loop (Left)
    g.fillStyle(colors.bow, 1);
    g.fillEllipse(bowX - rW*0.8, bowY, rW * 1.6, rW * 1.4);
    // Front loop (Right)
    g.fillEllipse(bowX + rW*0.8, bowY - 2, rW * 1.6, rW * 1.4);
    
    // Bow Knot
    g.fillStyle(colors.ribbonTop, 1);
    g.fillCircle(bowX, bowY, rW * 0.7);

    // Inner details on loops (to make it look hollow/folded)
    g.lineStyle(1.5, colors.ribbonSide, 0.8);
    g.strokeEllipse(bowX - rW*0.8, bowY, rW * 0.8, rW * 0.4);
    g.strokeEllipse(bowX + rW*0.8, bowY - 2, rW * 0.8, rW * 0.4);

    this.container.add(g);
  }
}
