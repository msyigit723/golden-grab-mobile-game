import Phaser from 'phaser';
import { Rock, IGameObject } from './Rock';
import { GiftBox } from './GiftBox';

interface ObjectData {
  id: string;
  type: 'rock' | 'giftbox';
  size: 'small' | 'medium' | 'large';
  style?: 'pink' | 'white' | 'black'; 
}

export class SpawnSystem {
  private objects: IGameObject[] = [];

  private readonly boxConfig: ObjectData[] = [
    { id: 'box_1', type: 'giftbox', size: 'medium', style: 'pink' }, // Mid-left
    { id: 'box_2', type: 'giftbox', size: 'medium', style: 'white' }, // Mid-center
    { id: 'box_3', type: 'giftbox', size: 'large', style: 'black' }, // Bottom-left
    { id: 'box_4', type: 'giftbox', size: 'small', style: 'pink' },  // Bottom-right
  ];

  private readonly rockConfig: ObjectData[] = [
    { id: 'rock_1', type: 'rock', size: 'large' },
    { id: 'rock_2', type: 'rock', size: 'large' },
    { id: 'rock_3', type: 'rock', size: 'large' },
    { id: 'rock_4', type: 'rock', size: 'large' },
    { id: 'rock_5', type: 'rock', size: 'medium' },
    { id: 'rock_6', type: 'rock', size: 'medium' },
    { id: 'rock_7', type: 'rock', size: 'medium' },
    { id: 'rock_8', type: 'rock', size: 'small' },
    { id: 'rock_9', type: 'rock', size: 'small' },
    { id: 'rock_10', type: 'rock', size: 'small' },
    { id: 'rock_11', type: 'rock', size: 'small' },
  ];

  public rebuild(scene: Phaser.Scene) {
    for (const obj of this.objects) {
      if (obj.container) obj.container.destroy();
    }
    this.objects = [];

    const w = scene.scale.width;
    const h = scene.scale.height;
    
    // Y-ranges to strictly match the reference image composition
    const midYMin = h * 0.55;
    const midYMax = h * 0.70;
    
    const botYMin = h * 0.75;
    const botYMax = h * 0.95;

    // 1. Spawn Boxes 
    // Pink (mid-left)
    const b1 = this.spawnItem(scene, this.boxConfig[0], w * 0.2, w * 0.35, midYMin, midYMax, w * 0.15);
    if (b1) this.objects.push(b1);
    
    // White (mid-center)
    const b2 = this.spawnItem(scene, this.boxConfig[1], w * 0.45, w * 0.55, midYMin, midYMax, w * 0.15);
    if (b2) this.objects.push(b2);
    
    // Black (bottom-left)
    const b3 = this.spawnItem(scene, this.boxConfig[2], w * 0.15, w * 0.3, botYMin, botYMax, w * 0.15);
    if (b3) this.objects.push(b3);

    // Pink (bottom-right)
    const b4 = this.spawnItem(scene, this.boxConfig[3], w * 0.7, w * 0.85, botYMin, botYMax, w * 0.15);
    if (b4) this.objects.push(b4);

    // 2. Spawn Rocks Strategically around them
    
    // We want rocks to scatter organically but mostly in the lower half
    let rockIndex = 0;
    
    while (rockIndex < this.rockConfig.length) {
      const rockData = this.rockConfig[rockIndex++];
      let minY = h * 0.45; // No rocks above 45% (hook territory)
      let maxY = h * 0.95;
      
      // Push large rocks generally lower
      if (rockData.size === 'large') {
        minY = h * 0.65;
        maxY = h * 0.95;
      }

      const rock = this.spawnItem(scene, rockData, w * 0.10, w * 0.90, minY, maxY, w * 0.10);
      if (rock) this.objects.push(rock);
    }
  }

  private spawnItem(
    scene: Phaser.Scene, 
    data: ObjectData, 
    minX: number, maxX: number, 
    minY: number, maxY: number, 
    testRadius: number
  ): IGameObject | null {
    let placed = false;
    let attempts = 0;
    let x = 0;
    let y = 0;
    
    while (!placed && attempts < 150) {
      x = Phaser.Math.Between(minX, maxX);
      y = Phaser.Math.Between(minY, maxY);
      
      // Avoid center if it's a box (but white box is allowed in center)
      if (data.type === 'giftbox' && data.style !== 'white') {
        const centerDist = Math.abs(x - scene.scale.width / 2);
        if (centerDist < scene.scale.width * 0.15) {
          attempts++;
          continue;
        }
      }

      let overlap = false;
      for (const existing of this.objects) {
        const dx = existing.position.x - x;
        const dy = existing.position.y - y;
        const dist = Math.sqrt(dx*dx + dy*dy);
        
        // We can allow slight visual overlap for 3D depth, but keep centers apart
        if (dist < existing.radius * 0.85 + testRadius * 0.85) {
          overlap = true;
          break;
        }
      }

      if (!overlap) placed = true;
      attempts++;
    }

    if (!placed) return null;

    if (data.type === 'rock') {
      return new Rock(scene, data.id, x, y, data.size);
    } else {
      return new GiftBox(scene, data.id, x, y, data.size, data.style || 'pink');
    }
  }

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
