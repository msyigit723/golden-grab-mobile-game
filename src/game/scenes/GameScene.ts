import Phaser from 'phaser';

export default class GameScene extends Phaser.Scene {
  private player!: Phaser.GameObjects.Rectangle;
  private pointer!: Phaser.Input.Pointer;
  private velocity = 180;

  constructor() {
    super('GameScene');
  }

  create() {
    this.cameras.main.setBackgroundColor('#18181b');

    this.player = this.add.rectangle(200, 200, 64, 64, 0x22c55e);
    this.player.setStrokeStyle(4, 0xffffff, 0.9);

    this.pointer = this.input.activePointer;

    this.add.text(16, 16, 'Golden Grab', {
      fontSize: '20px',
      color: '#f8fafc',
      fontFamily: 'sans-serif',
    });
  }

  update(time: number) {
    const delta = this.game.loop.delta / 1000;
    const directionX = (this.pointer.isDown ? 1 : 0) - (this.pointer.worldX < this.player.x ? 1 : 0);
    const directionY = (this.pointer.isDown ? 1 : 0) - (this.pointer.worldY < this.player.y ? 1 : 0);

    this.player.x += directionX * this.velocity * delta;
    this.player.y += directionY * this.velocity * delta;

    this.player.x = Phaser.Math.Clamp(this.player.x, 32, this.scale.width - 32);
    this.player.y = Phaser.Math.Clamp(this.player.y, 32, this.scale.height - 32);

    this.player.rotation = Math.sin(time / 180) * 0.15;
  }
}
