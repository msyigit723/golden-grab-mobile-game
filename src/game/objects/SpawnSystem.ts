import Phaser from 'phaser';
import { Rock, IGameObject } from './Rock';
import { GiftBox } from './GiftBox';

interface ObjectData {
  id: string;
  type: 'rock' | 'giftbox';
  size: 'small' | 'medium' | 'large';
  style?: 'white' | 'black' | 'pink'; 
}

export class SpawnSystem {
  private objects: IGameObject[] = [];

  private readonly layoutConfig: ObjectData[] = [
    { id: 'box_1', type: 'giftbox', size: 'large', style: 'pink' },
    { id: 'box_2', type: 'giftbox', size: 'small', style: 'white' },
    { id: 'box_3', type: 'giftbox', size: 'medium', style: 'black' },
    { id: 'rock_1', type: 'rock', size: 'large' },
    { id: 'rock_2', type: 'rock', size: 'small' },
    { id: 'rock_3', type: 'rock', size: 'large' },
    { id: 'rock_4', type: 'rock', size: 'medium' },
    { id: 'rock_5', type: 'rock', size: 'medium' },
    { id: 'rock_6', type: 'rock', size: 'small' },
  ];

  public rebuild(scene: Phaser.Scene) {
    for (const obj of this.objects) {
      if (obj.container) obj.container.destroy();
    }
    this.objects = [];

    const w = scene.scale.width;
    const h = scene.scale.height;
    
    const minY = h * 0.45;
    const maxY = h * 0.90;
    const minX = w * 0.12;
    const maxX = w * 0.88;

    for (const data of this.layoutConfig) {
      let placed = false;
      let attempts = 0;
      let x = 0;
      let y = 0;
      
      // Approximate safe radius for spacing
      const testRadius = w * 0.12;

      while (!placed && attempts < 150) {
        x = Phaser.Math.Between(minX, maxX);
        y = Phaser.Math.Between(minY, maxY);
        
        let overlap = false;
        for (const existing of this.objects) {
          const dx = existing.position.x - x;
          const dy = existing.position.y - y;
          const dist = Math.sqrt(dx*dx + dy*dy);
          // Distance must be > sum of radii + some padding
          if (dist < existing.radius + testRadius) {
            overlap = true;
            break;
          }
        }

        if (!overlap) {
          placed = true;
        }
        attempts++;
      }

      if (data.type === 'rock') {
        const rock = new Rock(scene, data.id, x, y, data.size);
        this.objects.push(rock);
      } else if (data.type === 'giftbox') {
        const box = new GiftBox(scene, data.id, x, y, data.size, data.style || 'white');
        this.objects.push(box);
      }
    }
  }

  // Backwards compatibility for first initial spawn before rebuild was introduced
  public create(scene: Phaser.Scene) {
    this.rebuild(scene);
  }

  public getObjects(): IGameObject[] {
    return this.objects;
  }

  public removeObject(objToRemove: IGameObject) {
    this.objects = this.objects.filter(obj => obj.id !== objToRemove.id);
  }
}
