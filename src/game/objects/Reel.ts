import Phaser from 'phaser';

export class Reel extends Phaser.GameObjects.Container {
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);

    const graphics = scene.add.graphics();

    // Drop shadow
    graphics.fillStyle(0x000000, 0.15);
    graphics.fillCircle(2, 2, 22);

    // Outer rim
    graphics.fillStyle(0xa67c00, 1);
    graphics.fillCircle(0, 0, 22);

    // Main body
    graphics.fillStyle(0xd4af37, 1);
    graphics.fillCircle(0, 0, 20);

    // Inner rim
    graphics.lineStyle(1.5, 0x8b7324, 0.5);
    graphics.strokeCircle(0, 0, 16);

    // Vintage Star/Flower Pattern
    graphics.fillStyle(0xffea8c, 0.9);
    const starSpikes = 6;
    const outerR = 12;
    const innerR = 4;
    graphics.beginPath();
    for (let i = 0; i < starSpikes * 2; i++) {
      const radius = i % 2 === 0 ? outerR : innerR;
      const angle = (Math.PI / starSpikes) * i;
      const vx = Math.cos(angle) * radius;
      const vy = Math.sin(angle) * radius;
      if (i === 0) graphics.moveTo(vx, vy);
      else graphics.lineTo(vx, vy);
    }
    graphics.closePath();
    graphics.fillPath();
    
    // Pattern shadow/outline
    graphics.lineStyle(1, 0xa67c00, 0.6);
    graphics.strokePath();

    // Center pin base
    graphics.fillStyle(0xa67c00, 1);
    graphics.fillCircle(0, 0, 5);

    // Center pin highlight
    graphics.fillStyle(0xffea8c, 1);
    graphics.fillCircle(0, 0, 3);

    this.add(graphics);
    scene.add.existing(this);
  }
}
