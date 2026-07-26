import Phaser from 'phaser';
import { HookSystem } from '../objects/HookSystem';

export default class GameScene extends Phaser.Scene {
  private hookSystem!: HookSystem;

  constructor() {
    super('GameScene');
  }

  create() {
    // Dark luxury background
    this.cameras.main.setBackgroundColor('#18181b');

    // Position fixed Reel at top center
    const topCenterX = this.scale.width / 2;
    const topCenterY = 50;

    // Instantiate modular Hook System (Reel, Rope, Hook)
    this.hookSystem = new HookSystem(this, topCenterX, topCenterY);

    // Title / UI Header
    this.add.text(16, 16, 'Golden Grab', {
      fontSize: '20px',
      color: '#f8fafc',
      fontFamily: 'sans-serif',
    });

    // Input listener to trigger hook extend
    this.input.on('pointerdown', () => {
      this.hookSystem.startExtend();
    });
  }

  update(time: number, delta: number) {
    const deltaSeconds = delta / 1000;
    if (this.hookSystem) {
      this.hookSystem.update(deltaSeconds);
    }
  }
}
