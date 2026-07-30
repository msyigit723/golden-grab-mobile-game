import Phaser from 'phaser';

export class Reel extends Phaser.GameObjects.Container {
  constructor(scene: Phaser.Scene, x: number, y: number) {
    super(scene, x, y);

    const graphics = scene.add.graphics();

    const reelRadius = 24;

    // Drop shadow
    graphics.fillStyle(0x000000, 0.12);
    graphics.fillCircle(0, 5, reelRadius + 1);

    // Outer thick rim
    graphics.lineStyle(6, 0xD7AB30, 1);
    graphics.strokeCircle(0, 0, reelRadius - 3);
    
    // Outer rim highlight
    graphics.lineStyle(2, 0xF5DC6F, 0.8);
    graphics.strokeCircle(0, 0, reelRadius - 1);

    // Inner rim shadow
    graphics.lineStyle(2, 0xA17D23, 1);
    graphics.strokeCircle(0, 0, reelRadius - 5);

    // The 4 spokes (Cross)
    graphics.lineStyle(6, 0xD7AB30, 1);
    
    // Vertical spoke
    graphics.beginPath();
    graphics.moveTo(0, -reelRadius + 4);
    graphics.lineTo(0, reelRadius - 4);
    graphics.strokePath();

    // Horizontal spoke
    graphics.beginPath();
    graphics.moveTo(-reelRadius + 4, 0);
    graphics.lineTo(reelRadius - 4, 0);
    graphics.strokePath();
    
    // Spoke highlights
    graphics.lineStyle(2, 0xF5DC6F, 0.7);
    graphics.beginPath();
    graphics.moveTo(-1, -reelRadius + 4);
    graphics.lineTo(-1, reelRadius - 4);
    graphics.strokePath();
    graphics.beginPath();
    graphics.moveTo(-reelRadius + 4, -1);
    graphics.lineTo(reelRadius - 4, -1);
    graphics.strokePath();

    // Center Hub Base
    graphics.fillStyle(0xD7AB30, 1);
    graphics.fillCircle(0, 0, 8);
    
    // Center Hub shadow
    graphics.lineStyle(2, 0xA17D23, 1);
    graphics.strokeCircle(0, 0, 8);

    // Center pin hole
    graphics.fillStyle(0xA17D23, 1);
    graphics.fillCircle(0, 0, 4);

    // Center pin highlight (the tiny dot)
    graphics.fillStyle(0xF5DC6F, 1);
    graphics.fillCircle(1, -1, 1.5);

    this.add(graphics);
    scene.add.existing(this);
  }
}
