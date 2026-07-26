import Phaser from 'phaser';

export class Reel extends Phaser.GameObjects.Container {
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);

    const graphics = scene.add.graphics();

    // Outer shadow
    graphics.fillStyle(0x000000, 0.4);
    graphics.fillCircle(2, 2, 22);

    // Outer gold rim
    graphics.fillStyle(0xd4af37, 1);
    graphics.fillCircle(0, 0, 20);

    // Metallic highlight ring
    graphics.lineStyle(2, 0xffea8c, 0.8);
    graphics.strokeCircle(0, 0, 18);

    // Dark inner hub
    graphics.fillStyle(0x1a1a1a, 1);
    graphics.fillCircle(0, 0, 13);

    // Spoke details
    graphics.lineStyle(2, 0xd4af37, 0.9);
    graphics.lineBetween(-10, 0, 10, 0);
    graphics.lineBetween(0, -10, 0, 10);

    // Center pin
    graphics.fillStyle(0xfff7d6, 1);
    graphics.fillCircle(0, 0, 4);

    this.add(graphics);
    scene.add.existing(this);
  }
}
