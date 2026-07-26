import Phaser from 'phaser';

export class Rope {
  private graphics: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene) {
    this.graphics = scene.add.graphics();
  }

  public update(start: { x: number; y: number }, end: { x: number; y: number }) {
    this.graphics.clear();

    // Rope Shadow
    this.graphics.lineStyle(4, 0x000000, 0.4);
    this.graphics.beginPath();
    this.graphics.moveTo(start.x + 2, start.y + 2);
    this.graphics.lineTo(end.x + 2, end.y + 2);
    this.graphics.strokePath();

    // Main Cable Body
    this.graphics.lineStyle(3, 0xd4af37, 1);
    this.graphics.beginPath();
    this.graphics.moveTo(start.x, start.y);
    this.graphics.lineTo(end.x, end.y);
    this.graphics.strokePath();

    // Cable Specular Highlight
    this.graphics.lineStyle(1, 0xfff7d6, 0.7);
    this.graphics.beginPath();
    this.graphics.moveTo(start.x - 0.5, start.y - 0.5);
    this.graphics.lineTo(end.x - 0.5, end.y - 0.5);
    this.graphics.strokePath();
  }

  public destroy() {
    this.graphics.destroy();
  }
}
