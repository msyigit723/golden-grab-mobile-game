import Phaser from 'phaser';
import { IGameObject } from './Rock';

export class GiftBox implements IGameObject {
  public id: string;
  public type: 'rock' | 'giftbox' = 'giftbox';
  public size: 'small' | 'medium' | 'large';
  public weight: number;
  public position: { x: number; y: number };
  public radius: number;
  public container: Phaser.GameObjects.Container;

  constructor(
    scene: Phaser.Scene, 
    id: string, 
    x: number, 
    y: number, 
    size: 'small' | 'medium' | 'large', 
    style: 'white' | 'black' | 'pink'
  ) {
    this.id = id;
    this.size = size;
    this.position = { x, y };

    this.container = scene.add.container(x, y);

    const graphics = scene.add.graphics();

    let color = 0xffffff;
    switch (style) {
      case 'white': color = 0xf8fafc; break; // slate-50
      case 'black': color = 0x18181b; break; // zinc-900
      case 'pink': color = 0xfbcfe8; break; // pink-200
    }

    switch (size) {
      case 'small':
        this.radius = 25;
        this.weight = 15;
        break;
      case 'medium':
        this.radius = 35;
        this.weight = 25;
        break;
      case 'large':
        this.radius = 45;
        this.weight = 40;
        break;
    }

    // Draw box (square)
    const sizePx = this.radius * 2;
    const halfSize = this.radius;

    graphics.fillStyle(color, 1);
    graphics.lineStyle(3, 0xd4af37, 1); // Gold border

    graphics.fillRect(-halfSize, -halfSize, sizePx, sizePx);
    graphics.strokeRect(-halfSize, -halfSize, sizePx, sizePx);

    // Gold ribbon
    graphics.fillStyle(0xd4af37, 1);
    graphics.fillRect(-halfSize, -5, sizePx, 10);
    graphics.fillRect(-5, -halfSize, 10, sizePx);

    this.container.add(graphics);
  }
}
