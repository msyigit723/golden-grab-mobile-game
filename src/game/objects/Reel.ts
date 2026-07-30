import Phaser from 'phaser';

export class Reel extends Phaser.GameObjects.Container {
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);

    const graphics = scene.add.graphics();

    // Premium Drop shadow
    graphics.fillStyle(0x000000, 0.5);
    graphics.fillCircle(4, 5, 26);

    // Outer dark gold rim
    graphics.fillStyle(0xa67c00, 1);
    graphics.fillCircle(0, 0, 26);

    // Main gold body
    graphics.fillStyle(0xd4af37, 1);
    graphics.fillCircle(0, 0, 24);

    // Metallic highlight outer ring
    graphics.lineStyle(2, 0xffea8c, 0.8);
    graphics.strokeCircle(0, 0, 22);
    
    // Engraved pattern (concentric rings)
    graphics.lineStyle(1.5, 0x8b7324, 0.6);
    graphics.strokeCircle(0, 0, 18);
    graphics.strokeCircle(0, 0, 14);

    // Dark inner hub
    graphics.fillStyle(0x1C1307, 1);
    graphics.fillCircle(0, 0, 10);
    
    // Hub inner shadow
    graphics.lineStyle(2, 0x000000, 0.5);
    graphics.strokeCircle(0, 0, 10);

    // Premium Spoke details
    graphics.lineStyle(3, 0xd4af37, 1);
    graphics.beginPath();
    for (let i = 0; i < 4; i++) {
      const angle = (Math.PI / 2) * i;
      const innerRadius = 8;
      const outerRadius = 24;
      graphics.moveTo(Math.cos(angle) * innerRadius, Math.sin(angle) * innerRadius);
      graphics.lineTo(Math.cos(angle) * outerRadius, Math.sin(angle) * outerRadius);
    }
    graphics.strokePath();

    // Spoke highlights
    graphics.lineStyle(1, 0xffea8c, 0.7);
    graphics.beginPath();
    for (let i = 0; i < 4; i++) {
      const angle = (Math.PI / 2) * i;
      const innerRadius = 8;
      const outerRadius = 23;
      graphics.moveTo(Math.cos(angle) * innerRadius - 1, Math.sin(angle) * innerRadius - 1);
      graphics.lineTo(Math.cos(angle) * outerRadius - 1, Math.sin(angle) * outerRadius - 1);
    }
    graphics.strokePath();

    // Center pin base
    graphics.fillStyle(0xa67c00, 1);
    graphics.fillCircle(0, 0, 6);

    // Center pin highlight
    graphics.fillStyle(0xfff9e6, 1);
    graphics.fillCircle(-1, -1, 3);

    this.add(graphics);
    scene.add.existing(this);
  }
}
