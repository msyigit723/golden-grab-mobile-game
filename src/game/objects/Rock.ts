import Phaser from 'phaser';

// ── Minimal Premium Rock Colors ──────────────────────────────
const ROCK_COLORS = {
  BASE_DARK:      0x615950,
  BASE_MID:       0x756C62,
  BASE_LIGHT:     0x8A8176,
  HIGHLIGHT:      0x9A9186,
  SHADOW:         0x524B43,
  CRACK:          0x453E37,
} as const;

export interface IGameObject {
  id: string;
  type: 'rock' | 'giftbox';
  size: 'small' | 'medium' | 'large';
  weight: number;
  position: { x: number; y: number };
  radius: number;
  container: Phaser.GameObjects.Container;
}

export class Rock implements IGameObject {
  public id: string;
  public type: 'rock' | 'giftbox' = 'rock';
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
    size: 'small' | 'medium' | 'large'
  ) {
    this.id = id;
    this.size = size;
    this.position = { x, y };
    
    this.container = scene.add.container(x, y);

    const sw = scene.scale.width;
    let baseRadius = 0;
    
    switch (size) {
      case 'small':
        this.weight = 20;
        baseRadius = sw * 0.09 / 2;
        break;
      case 'medium':
        this.weight = 35;
        baseRadius = sw * 0.14 / 2;
        break;
      case 'large':
        this.weight = 60;
        baseRadius = sw * 0.20 / 2;
        break;
    }
    
    this.radius = baseRadius;
    const g = scene.add.graphics();
    this.drawPremiumStone(g, this.radius);
    
    // Add random rotation for variety
    this.container.angle = Phaser.Math.Between(0, 360);
    this.container.add(g);
  }

  private drawPremiumStone(g: Phaser.GameObjects.Graphics, r: number) {
    // Generate organic irregular polygon points
    const points = this.generatePolygon(r, 7 + Math.floor(Math.random() * 3));
    
    // Draw Single Soft Shadow
    g.fillStyle(0x000000, 0.12);
    g.beginPath();
    for (let i = 0; i < points.length; i += 2) {
      const x = points[i];
      const y = points[i + 1] + 4; // Shift down slightly
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.closePath();
    g.fillPath();

    // Base Stone Background (Mid color)
    this.fillPoly(g, points, ROCK_COLORS.BASE_MID, 1);

    // Inner Highlight (top-left offset)
    const highlightPoints = this.scalePolygon(points, 0.85, -r*0.1, -r*0.1);
    this.fillPoly(g, highlightPoints, ROCK_COLORS.BASE_LIGHT, 1);
    
    // Darker Core (bottom-right offset)
    const shadowPoints = this.scalePolygon(points, 0.75, r*0.1, r*0.1);
    this.fillPoly(g, shadowPoints, ROCK_COLORS.BASE_DARK, 1);

    // Draw Subtle Cracks and Chips (Strictly inside radius)
    this.drawStoneDetails(g, r);

    // Edge outline for crispness
    this.strokePoly(g, points, ROCK_COLORS.SHADOW, 1, 1.5);
  }

  private drawStoneDetails(g: Phaser.GameObjects.Graphics, r: number) {
    const numChips = Math.floor(r / 6);
    
    for (let i = 0; i < numChips; i++) {
      const dist = Math.random() * (r * 0.7); // keep safely inside
      const angle = Math.random() * Math.PI * 2;
      const cx = Math.cos(angle) * dist;
      const cy = Math.sin(angle) * dist;
      
      const isCrack = Math.random() > 0.5;
      
      if (isCrack) {
        // Draw small jagged line
        g.lineStyle(1.5, ROCK_COLORS.CRACK, 0.7);
        g.beginPath();
        g.moveTo(cx, cy);
        g.lineTo(cx + (Math.random()-0.5)*r*0.4, cy + (Math.random()-0.5)*r*0.4);
        g.strokePath();
        
        // Very subtle highlight next to crack
        g.lineStyle(1, ROCK_COLORS.HIGHLIGHT, 0.5);
        g.beginPath();
        g.moveTo(cx + 1, cy + 1);
        g.lineTo(cx + (Math.random()-0.5)*r*0.4 + 1, cy + (Math.random()-0.5)*r*0.4 + 1);
        g.strokePath();
      } else {
        // Draw tiny darker polygon chip
        g.fillStyle(ROCK_COLORS.SHADOW, 0.6);
        const s = r * 0.15;
        g.fillTriangle(
          cx, cy - s,
          cx + s, cy + s,
          cx - s, cy + s
        );
      }
    }
  }

  // ── Helper Math Functions ─────────────────────────────────

  private generatePolygon(r: number, segments: number): number[] {
    const points: number[] = [];
    for (let i = 0; i < segments; i++) {
      const angle = (Math.PI * 2 * i) / segments;
      const variance = Phaser.Math.FloatBetween(0.8, 1.15);
      points.push(Math.cos(angle) * r * variance);
      points.push(Math.sin(angle) * r * variance);
    }
    return points;
  }

  private scalePolygon(points: number[], scale: number, offsetX: number = 0, offsetY: number = 0): number[] {
    const scaled: number[] = [];
    for (let i = 0; i < points.length; i += 2) {
      scaled.push(points[i] * scale + offsetX);
      scaled.push(points[i+1] * scale + offsetY);
    }
    return scaled;
  }

  private fillPoly(g: Phaser.GameObjects.Graphics, coords: number[], color: number, alpha: number) {
    g.fillStyle(color, alpha);
    g.beginPath();
    for (let i = 0; i < coords.length; i += 2) {
      if (i === 0) g.moveTo(coords[i], coords[i + 1]);
      else g.lineTo(coords[i], coords[i + 1]);
    }
    g.closePath();
    g.fillPath();
  }

  private strokePoly(g: Phaser.GameObjects.Graphics, coords: number[], color: number, alpha: number, width: number) {
    g.lineStyle(width, color, alpha);
    g.beginPath();
    for (let i = 0; i < coords.length; i += 2) {
      if (i === 0) g.moveTo(coords[i], coords[i + 1]);
      else g.lineTo(coords[i], coords[i + 1]);
    }
    g.closePath();
    g.strokePath();
  }
}
