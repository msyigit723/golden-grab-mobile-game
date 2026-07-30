import Phaser from 'phaser';

const ROCK_COLORS = {
  BASE: 0x716C63,
  DARK: 0x514E49,
  LIGHT: 0x938C7E,
  HIGHLIGHT: 0xB0A895,
  SHADOW: 0x403E3A,
  CRACK: 0x4A4640,
  TEXTURE: 0xC0B8A6,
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
        baseRadius = sw * 0.07;
        break;
      case 'medium':
        this.weight = 35;
        baseRadius = sw * 0.11;
        break;
      case 'large':
        this.weight = 60;
        baseRadius = sw * 0.16;
        break;
    }

    this.radius = baseRadius;
    const g = scene.add.graphics();
    this.drawNaturalRock(g, this.radius);

    // Existing transform variance is retained; it only varies the drawing.
    this.container.angle = Phaser.Math.Between(-15, 15);
    this.container.scaleX = Phaser.Math.FloatBetween(0.9, 1.1);
    this.container.scaleY = Phaser.Math.FloatBetween(0.9, 1.1);
    this.container.add(g);
  }

  private drawNaturalRock(g: Phaser.GameObjects.Graphics, r: number) {
    const outerPoints = this.generatePolygon(r, Phaser.Math.Between(8, 10));

    // Low, warm contact shadow rather than a hard black outline.
    this.fillPoly(g, this.offsetPolygon(outerPoints, r * 0.06, r * 0.1), ROCK_COLORS.DARK, 0.18);
    this.fillPoly(g, outerPoints, ROCK_COLORS.BASE, 1);

    // Broad, restrained planes make each boulder read as stone rather than a gem.
    this.fillPoly(g, [
      -r * 0.72, -r * 0.08,
      -r * 0.35, -r * 0.67,
      r * 0.2, -r * 0.7,
      r * 0.62, -r * 0.25,
      r * 0.18, r * 0.04,
      -r * 0.38, r * 0.12,
    ], ROCK_COLORS.HIGHLIGHT, 0.72);
    this.fillPoly(g, [
      -r * 0.72, -r * 0.08,
      -r * 0.38, r * 0.12,
      -r * 0.08, r * 0.58,
      r * 0.38, r * 0.48,
      r * 0.18, r * 0.04,
    ], ROCK_COLORS.LIGHT, 0.5);
    this.fillPoly(g, [
      r * 0.18, r * 0.04,
      r * 0.62, -r * 0.25,
      r * 0.76, r * 0.24,
      r * 0.38, r * 0.48,
      -r * 0.08, r * 0.58,
    ], ROCK_COLORS.DARK, 0.68);

    this.strokePoly(g, outerPoints, ROCK_COLORS.SHADOW, 0.48, Math.max(1, r * 0.022));

    // Soft facet seams and short, branching cracks give the rock its natural texture.
    g.lineStyle(Math.max(0.6, r * 0.014), ROCK_COLORS.SHADOW, 0.22);
    this.strokePath(g, [-r * 0.5, -r * 0.12, -r * 0.15, -r * 0.22, r * 0.18, r * 0.04]);
    this.strokePath(g, [-r * 0.08, r * 0.58, r * 0.12, r * 0.28, r * 0.38, r * 0.48]);

    const crackWidth = Math.max(0.65, r * 0.018);
    g.lineStyle(crackWidth, ROCK_COLORS.CRACK, 0.55);
    this.strokePath(g, [-r * 0.36, -r * 0.34, -r * 0.18, -r * 0.12, -r * 0.24, r * 0.08]);
    this.strokePath(g, [-r * 0.18, -r * 0.12, r * 0.02, -r * 0.05, r * 0.13, -r * 0.23]);

    if (r > 32) {
      this.strokePath(g, [r * 0.48, -r * 0.22, r * 0.28, -r * 0.02, r * 0.35, r * 0.18]);
    }
    if (r > 48) {
      this.strokePath(g, [-r * 0.5, r * 0.28, -r * 0.3, r * 0.18, -r * 0.15, r * 0.32]);
    }

    g.fillStyle(ROCK_COLORS.TEXTURE, 0.16);
    const flecks = [
      [-0.42, -0.18, 0.034],
      [-0.08, -0.43, 0.026],
      [0.28, -0.37, 0.032],
      [0.46, 0.12, 0.025],
      [0.04, 0.38, 0.03],
      [-0.34, 0.29, 0.024],
    ];
    const fleckCount = r > 48 ? flecks.length : r > 30 ? 4 : 2;
    for (let i = 0; i < fleckCount; i++) {
      const [x, y, size] = flecks[i];
      g.fillCircle(x * r, y * r, Math.max(0.7, size * r));
    }
  }

  private generatePolygon(r: number, segments: number): number[] {
    const points: number[] = [];
    for (let i = 0; i < segments; i++) {
      const angle = (Math.PI * 2 * i) / segments;
      const variance = Phaser.Math.FloatBetween(0.82, 1.0);
      points.push(Math.cos(angle) * r * variance);
      points.push(Math.sin(angle) * r * variance);
    }
    return points;
  }

  private offsetPolygon(points: number[], offsetX: number, offsetY: number): number[] {
    return points.map((point, index) => point + (index % 2 === 0 ? offsetX : offsetY));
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

  private strokePath(g: Phaser.GameObjects.Graphics, coords: number[]) {
    g.beginPath();
    for (let i = 0; i < coords.length; i += 2) {
      if (i === 0) g.moveTo(coords[i], coords[i + 1]);
      else g.lineTo(coords[i], coords[i + 1]);
    }
    g.strokePath();
  }
}
