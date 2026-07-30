import Phaser from 'phaser';

export class Rope {
  private graphics: Phaser.GameObjects.Graphics;

  constructor(scene: Phaser.Scene) {
    this.graphics = scene.add.graphics();
  }

  public update(start: { x: number; y: number }, end: { x: number; y: number }) {
    this.graphics.clear();

    // Rope Drop Shadow (Premium Depth)
    this.graphics.lineStyle(5, 0x000000, 0.4);
    this.graphics.beginPath();
    this.graphics.moveTo(start.x + 3, start.y + 3);
    this.graphics.lineTo(end.x + 3, end.y + 3);
    this.graphics.strokePath();

    // Main Cable Body (Darker rim for 3D cylinder feel)
    this.graphics.lineStyle(4, 0xa67c00, 1);
    this.graphics.beginPath();
    this.graphics.moveTo(start.x, start.y);
    this.graphics.lineTo(end.x, end.y);
    this.graphics.strokePath();

    // Cable Inner Gold
    this.graphics.lineStyle(2, 0xd4af37, 1);
    this.graphics.beginPath();
    this.graphics.moveTo(start.x, start.y);
    this.graphics.lineTo(end.x, end.y);
    this.graphics.strokePath();

    // Cable Specular Highlight (Rim lighting)
    this.graphics.lineStyle(1, 0xffea8c, 0.9);
    this.graphics.beginPath();
    this.graphics.moveTo(start.x - 0.5, start.y - 0.5);
    this.graphics.lineTo(end.x - 0.5, end.y - 0.5);
    this.graphics.strokePath();
  }

  public destroy() {
    this.graphics.destroy();
  }
}
