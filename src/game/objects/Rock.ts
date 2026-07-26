import Phaser from 'phaser';

export interface IGameObject {
  id: string;
  type: 'rock' | 'giftbox';
  size: 'small' | 'medium' | 'large';
  weight: number;
  position: { x: number; y: number };
  radius: number;
  container: Phaser.GameObjects.Container;
}

export class Rock implements IGameObject {
  public id: string;
  public type: 'rock' | 'giftbox' = 'rock';
  public size: 'small' | 'medium' | 'large';
  public weight: number;
  public position: { x: number; y: number };
  public radius: number;
  public container: Phaser.GameObjects.Container;

  constructor(scene: Phaser.Scene, id: string, x: number, y: number, size: 'small' | 'medium' | 'large') {
    this.id = id;
    this.size = size;
    this.position = { x, y };

    this.container = scene.add.container(x, y);

    const graphics = scene.add.graphics();
    
    // Define properties based on size
    switch (size) {
      case 'small':
        this.radius = 20;
        this.weight = 10;
        break;
      case 'medium':
        this.radius = 35;
        this.weight = 30;
        break;
      case 'large':
        this.radius = 55;
        this.weight = 60;
        break;
    }

    // Draw simple placeholder rock (gray circle with some edges)
    graphics.fillStyle(0x6b7280, 1); // Tailwind gray-500
    graphics.lineStyle(3, 0x4b5563, 1); // Tailwind gray-600

    // To keep it simple but "rock-like", draw a jagged polygon or just a circle
    graphics.beginPath();
    const points = 8;
    for (let i = 0; i < points; i++) {
      const angle = (i / points) * Math.PI * 2;
      // random variance between 0.8 and 1.2 for jaggedness, but since it's a placeholder, 
      // deterministic is better for clean look, let's just make it an irregular octagon
      const variance = (i % 2 === 0) ? 1.1 : 0.9;
      const px = Math.cos(angle) * this.radius * variance;
      const py = Math.sin(angle) * this.radius * variance;
      if (i === 0) graphics.moveTo(px, py);
      else graphics.lineTo(px, py);
    }
    graphics.closePath();
    graphics.fillPath();
    graphics.strokePath();

    this.container.add(graphics);
  }
}
