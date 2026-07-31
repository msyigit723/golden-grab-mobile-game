import Phaser from 'phaser';

// ── Natural Matte Rock Palette ──────────────────────────────
const ROCK_COLORS = {
  BASE_DARK:      0x5A5347, // Warm dark brown-gray (deeper)
  BASE_MID:       0x6D665A, // Warm mid gray (deeper)
  BASE_LIGHT:     0x817A6E, // Warm light gray (deeper)
  HIGHLIGHT:      0x908A7E, // Soft matte highlight (deeper)
  SHADOW:         0x474138, // Warm shadow (deeper)
  CRACK:          0x3B3530, // Natural crack color (deeper)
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

  constructor(scene: Phaser.Scene, id: string, x: number, y: number, size: 'small' | 'medium' | 'large') {
    this.id = id;
    this.size = size;
    this.position = { x, y };

    this.container = scene.add.container(x, y);
    const g = scene.add.graphics();

    const sw = scene.scale.width;
    
    switch (size) {
      case 'small':
        this.radius = (sw * 0.09) / 2;
        this.weight = 10;
        this.drawSmallRock(g);
        break;
      case 'medium':
        this.radius = (sw * 0.14) / 2;
        this.weight = 30;
        this.drawMediumRock(g);
        break;
      case 'large':
        this.radius = (sw * 0.20) / 2;
        this.weight = 60;
        this.drawLargeRock(g);
        break;
    }

    this.container.add(g);
  }

  // ── Small Rock: Compact, angular pebble ─────────────────
  private drawSmallRock(g: Phaser.GameObjects.Graphics) {
    const r = this.radius;

    // Drop shadow
    g.fillStyle(0x000000, 0.38);
    this.fillPoly(g, [
      -r * 0.7 + 3, r * 0.5 + 4,
      r * 0.8 + 3, r * 0.4 + 4,
      r * 0.9 + 3, -r * 0.2 + 4,
      r * 0.3 + 3, -r * 0.7 + 4,
      -r * 0.6 + 3, -r * 0.6 + 4,
      -r * 0.9 + 3, r * 0.1 + 4,
    ]);

    // Main body
    g.fillStyle(ROCK_COLORS.BASE_MID, 1);
    const body = [
      -r * 0.7, r * 0.5,
      r * 0.8, r * 0.4,
      r * 0.9, -r * 0.2,
      r * 0.3, -r * 0.7,
      -r * 0.6, -r * 0.6,
      -r * 0.9, r * 0.1,
    ];
    this.fillPoly(g, body);

    // Dark lower face
    g.fillStyle(ROCK_COLORS.BASE_DARK, 1);
    this.fillPoly(g, [
      -r * 0.7, r * 0.5,
      r * 0.8, r * 0.4,
      r * 0.5, r * 0.1,
      -r * 0.4, r * 0.15,
      -r * 0.9, r * 0.1,
    ]);

    // Top-left highlight face
    g.fillStyle(ROCK_COLORS.HIGHLIGHT, 1);
    this.fillPoly(g, [
      -r * 0.6, -r * 0.6,
      r * 0.3, -r * 0.7,
      r * 0.1, -r * 0.3,
      -r * 0.5, -r * 0.2,
    ]);

    // Edge outline (soft)
    g.lineStyle(1, ROCK_COLORS.SHADOW, 0.5);
    this.strokePoly(g, body);

    // Tiny crack
    g.lineStyle(0.8, ROCK_COLORS.CRACK, 0.3);
    g.beginPath();
    g.moveTo(-r * 0.4, r * 0.3);
    g.lineTo(-r * 0.1, 0);
    g.lineTo(r * 0.3, -r * 0.15);
    g.strokePath();
  }

  // ── Medium Rock: Rounded boulder with visible planes ────
  private drawMediumRock(g: Phaser.GameObjects.Graphics) {
    const r = this.radius;

    // Drop shadow
    g.fillStyle(0x000000, 0.38);
    this.fillPoly(g, [
      -r * 0.85 + 4, r * 0.55 + 5,
      -r * 0.3 + 4, r * 0.8 + 5,
      r * 0.5 + 4, r * 0.7 + 5,
      r * 0.95 + 4, r * 0.15 + 5,
      r * 0.8 + 4, -r * 0.5 + 5,
      r * 0.2 + 4, -r * 0.85 + 5,
      -r * 0.5 + 4, -r * 0.75 + 5,
      -r * 0.95 + 4, -r * 0.1 + 5,
    ]);

    // Main body
    g.fillStyle(ROCK_COLORS.BASE_MID, 1);
    const body = [
      -r * 0.85, r * 0.55,
      -r * 0.3, r * 0.8,
      r * 0.5, r * 0.7,
      r * 0.95, r * 0.15,
      r * 0.8, -r * 0.5,
      r * 0.2, -r * 0.85,
      -r * 0.5, -r * 0.75,
      -r * 0.95, -r * 0.1,
    ];
    this.fillPoly(g, body);

    // Bottom-right dark face (ambient occlusion)
    g.fillStyle(ROCK_COLORS.BASE_DARK, 1);
    this.fillPoly(g, [
      -r * 0.3, r * 0.8,
      r * 0.5, r * 0.7,
      r * 0.95, r * 0.15,
      r * 0.3, r * 0.25,
      -r * 0.1, r * 0.4,
    ]);

    // Top-left highlight face
    g.fillStyle(ROCK_COLORS.HIGHLIGHT, 1);
    this.fillPoly(g, [
      -r * 0.5, -r * 0.75,
      r * 0.2, -r * 0.85,
      r * 0.1, -r * 0.35,
      -r * 0.45, -r * 0.25,
      -r * 0.95, -r * 0.1,
    ]);

    // Mid-body light plane
    g.fillStyle(ROCK_COLORS.BASE_LIGHT, 0.6);
    this.fillPoly(g, [
      -r * 0.45, -r * 0.25,
      r * 0.1, -r * 0.35,
      r * 0.3, r * 0.25,
      -r * 0.1, r * 0.4,
      -r * 0.85, r * 0.55,
      -r * 0.95, -r * 0.1,
    ]);

    // Edge outline (soft)
    g.lineStyle(1, ROCK_COLORS.SHADOW, 0.45);
    this.strokePoly(g, body);

    // Cracks
    g.lineStyle(0.8, ROCK_COLORS.CRACK, 0.35);
    g.beginPath();
    g.moveTo(-r * 0.2, -r * 0.5);
    g.lineTo(0, -r * 0.1);
    g.lineTo(r * 0.15, r * 0.2);
    g.strokePath();

    g.beginPath();
    g.moveTo(r * 0.6, -r * 0.2);
    g.lineTo(r * 0.35, r * 0.05);
    g.strokePath();
  }

  // ── Large Rock: Massive, multi-face boulder ─────────────
  private drawLargeRock(g: Phaser.GameObjects.Graphics) {
    const r = this.radius;

    // Drop shadow
    g.fillStyle(0x000000, 0.42);
    this.fillPoly(g, [
      -r * 0.75 + 5, r * 0.65 + 6,
      -r * 0.15 + 5, r * 0.85 + 6,
      r * 0.55 + 5, r * 0.75 + 6,
      r * 0.9 + 5, r * 0.3 + 6,
      r * 0.85 + 5, -r * 0.35 + 6,
      r * 0.5 + 5, -r * 0.75 + 6,
      -r * 0.1 + 5, -r * 0.9 + 6,
      -r * 0.6 + 5, -r * 0.7 + 6,
      -r * 0.9 + 5, -r * 0.2 + 6,
      -r * 0.95 + 5, r * 0.25 + 6,
    ]);

    // Main body
    g.fillStyle(ROCK_COLORS.BASE_MID, 1);
    const body = [
      -r * 0.75, r * 0.65,
      -r * 0.15, r * 0.85,
      r * 0.55, r * 0.75,
      r * 0.9, r * 0.3,
      r * 0.85, -r * 0.35,
      r * 0.5, -r * 0.75,
      -r * 0.1, -r * 0.9,
      -r * 0.6, -r * 0.7,
      -r * 0.9, -r * 0.2,
      -r * 0.95, r * 0.25,
    ];
    this.fillPoly(g, body);

    // Bottom dark face (large ambient occlusion area)
    g.fillStyle(ROCK_COLORS.BASE_DARK, 1);
    this.fillPoly(g, [
      -r * 0.75, r * 0.65,
      -r * 0.15, r * 0.85,
      r * 0.55, r * 0.75,
      r * 0.9, r * 0.3,
      r * 0.4, r * 0.2,
      0, r * 0.35,
      -r * 0.5, r * 0.3,
      -r * 0.95, r * 0.25,
    ]);

    // Right dark face
    g.fillStyle(ROCK_COLORS.SHADOW, 0.4);
    this.fillPoly(g, [
      r * 0.9, r * 0.3,
      r * 0.85, -r * 0.35,
      r * 0.5, -r * 0.75,
      r * 0.3, -r * 0.3,
      r * 0.4, r * 0.2,
    ]);

    // Top-left highlight face
    g.fillStyle(ROCK_COLORS.HIGHLIGHT, 1);
    this.fillPoly(g, [
      -r * 0.6, -r * 0.7,
      -r * 0.1, -r * 0.9,
      r * 0.5, -r * 0.75,
      r * 0.3, -r * 0.3,
      -r * 0.3, -r * 0.25,
      -r * 0.9, -r * 0.2,
    ]);

    // Central mid-tone plane
    g.fillStyle(ROCK_COLORS.BASE_LIGHT, 0.5);
    this.fillPoly(g, [
      -r * 0.9, -r * 0.2,
      -r * 0.3, -r * 0.25,
      r * 0.3, -r * 0.3,
      r * 0.4, r * 0.2,
      0, r * 0.35,
      -r * 0.5, r * 0.3,
      -r * 0.95, r * 0.25,
    ]);

    // Edge outline (soft)
    g.lineStyle(1.5, ROCK_COLORS.SHADOW, 0.45);
    this.strokePoly(g, body);

    // Internal face edge lines (very subtle)
    g.lineStyle(0.8, ROCK_COLORS.SHADOW, 0.2);
    g.beginPath();
    g.moveTo(-r * 0.9, -r * 0.2);
    g.lineTo(-r * 0.3, -r * 0.25);
    g.lineTo(r * 0.3, -r * 0.3);
    g.lineTo(r * 0.4, r * 0.2);
    g.strokePath();
    g.beginPath();
    g.moveTo(-r * 0.95, r * 0.25);
    g.lineTo(-r * 0.5, r * 0.3);
    g.lineTo(0, r * 0.35);
    g.strokePath();

    // Cracks (natural, thinner)
    g.lineStyle(1, ROCK_COLORS.CRACK, 0.3);
    g.beginPath();
    g.moveTo(-r * 0.4, -r * 0.6);
    g.lineTo(-r * 0.15, -r * 0.15);
    g.lineTo(0, r * 0.1);
    g.lineTo(r * 0.1, r * 0.3);
    g.strokePath();

    g.lineStyle(0.8, ROCK_COLORS.CRACK, 0.25);
    g.beginPath();
    g.moveTo(r * 0.6, -r * 0.5);
    g.lineTo(r * 0.4, -r * 0.15);
    g.lineTo(r * 0.35, r * 0.1);
    g.strokePath();
  }

  // ── Helpers ─────────────────────────────────────────────
  private fillPoly(g: Phaser.GameObjects.Graphics, coords: number[]) {
    g.beginPath();
    for (let i = 0; i < coords.length; i += 2) {
      if (i === 0) g.moveTo(coords[i], coords[i + 1]);
      else g.lineTo(coords[i], coords[i + 1]);
    }
    g.closePath();
    g.fillPath();
  }

  private strokePoly(g: Phaser.GameObjects.Graphics, coords: number[]) {
    g.beginPath();
    for (let i = 0; i < coords.length; i += 2) {
      if (i === 0) g.moveTo(coords[i], coords[i + 1]);
      else g.lineTo(coords[i], coords[i + 1]);
    }
    g.closePath();
    g.strokePath();
  }
}
