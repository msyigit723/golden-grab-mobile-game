import Phaser from 'phaser';

export class Hook extends Phaser.GameObjects.Container {
  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);

    const graphics = scene.add.graphics();

    // Connection Ring Shadow & Body
    graphics.lineStyle(4, 0x8a6715, 1);
    graphics.strokeCircle(0, -20, 7);
    graphics.lineStyle(2, 0xffea8c, 1);
    graphics.strokeCircle(0, -20, 7);

    // Golden Stem
    graphics.fillStyle(0xd4af37, 1);
    graphics.fillRoundedRect(-6, -14, 12, 22, 2);
    graphics.lineStyle(1.5, 0xffea8c, 0.9);
    graphics.strokeRoundedRect(-6, -14, 12, 22, 2);

    // Left Claw
    graphics.beginPath();
    graphics.moveTo(-4, 2);
    graphics.lineTo(-24, 12);
    graphics.lineTo(-28, 26);
    graphics.lineTo(-18, 34);
    graphics.lineTo(-12, 26);
    graphics.lineTo(-4, 12);
    graphics.closePath();
    graphics.fillStyle(0xd4af37, 1);
    graphics.fillPath();
    graphics.lineStyle(1.5, 0xffea8c, 0.9);
    graphics.strokePath();

    // Right Claw
    graphics.beginPath();
    graphics.moveTo(4, 2);
    graphics.lineTo(24, 12);
    graphics.lineTo(28, 26);
    graphics.lineTo(18, 34);
    graphics.lineTo(12, 26);
    graphics.lineTo(4, 12);
    graphics.closePath();
    graphics.fillStyle(0xd4af37, 1);
    graphics.fillPath();
    graphics.lineStyle(1.5, 0xffea8c, 0.9);
    graphics.strokePath();

    // Specular Highlight Tips
    graphics.fillStyle(0xfff7d6, 1);
    graphics.fillTriangle(-28, 26, -20, 36, -16, 26);
    graphics.fillTriangle(28, 26, 20, 36, 16, 26);

    this.add(graphics);
    scene.add.existing(this);
  }
}
