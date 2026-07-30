import Phaser from 'phaser';
import { Rock, IGameObject } from './Rock';
import { GiftBox } from './GiftBox';

interface ObjectData {
  id: string;
  type: 'rock' | 'giftbox';
  size: 'small' | 'medium' | 'large';
  style?: 'pink' | 'champagne' | 'ivory' | 'navy' | 'black'; 
}

export class SpawnSystem {
  private objects: IGameObject[] = [];

  private readonly boxConfig: ObjectData[] = [
    { id: 'box_1', type: 'giftbox', size: 'large', style: 'navy' },
    { id: 'box_2', type: 'giftbox', size: 'medium', style: 'champagne' },
    { id: 'box_3', type: 'giftbox', size: 'small', style: 'ivory' },
    { id: 'box_4', type: 'giftbox', size: 'medium', style: 'pink' },
  ];

  private readonly rockConfig: ObjectData[] = [
    { id: 'rock_1', type: 'rock', size: 'large' },
    { id: 'rock_2', type: 'rock', size: 'large' },
    { id: 'rock_3', type: 'rock', size: 'large' },
    { id: 'rock_4', type: 'rock', size: 'medium' },
    { id: 'rock_5', type: 'rock', size: 'medium' },
    { id: 'rock_6', type: 'rock', size: 'medium' },
    { id: 'rock_7', type: 'rock', size: 'small' },
    { id: 'rock_8', type: 'rock', size: 'small' },
    { id: 'rock_9', type: 'rock', size: 'small' },
    { id: 'rock_10', type: 'rock', size: 'small' },
  ];

  public rebuild(scene: Phaser.Scene) {
    for (const obj of this.objects) {
      if (obj.container) obj.container.destroy();
    }
    this.objects = [];

    const w = scene.scale.width;
    const h = scene.scale.height;
    
    // Boxes should be mostly in the lower half
    const boxMinY = h * 0.55;
    const boxMaxY = h * 0.90;
    const boxMinX = w * 0.15;
    const boxMaxX = w * 0.85;

    // 1. Spawn Boxes First
    for (const data of this.boxConfig) {
      const box = this.spawnItem(scene, data, boxMinX, boxMaxX, boxMinY, boxMaxY, w * 0.15);
      if (box) this.objects.push(box);
    }

    // 2. Spawn specific blocking rocks for some boxes (not all, to leave natural paths)
    const hookX = w / 2;
    const hookY = h * 0.08;
    let rockIndex = 0;
    
    let boxesToCover = 2; // Only intentionally cover 2 boxes to leave others open/natural
    
    for (const box of this.objects) {
      if (box.type !== 'giftbox' || boxesToCover <= 0) continue;
      
      if (rockIndex < this.rockConfig.length) {
        // Find a medium or large rock to block
        let rIdx = rockIndex;
        while (rIdx < this.rockConfig.length && this.rockConfig[rIdx].size === 'small') rIdx++;
        if (rIdx >= this.rockConfig.length) rIdx = rockIndex; // Fallback
        
        const rockData = this.rockConfig[rIdx];
        // Swap to keep array contiguous
        const temp = this.rockConfig[rockIndex];
        this.rockConfig[rockIndex] = this.rockConfig[rIdx];
        this.rockConfig[rIdx] = temp;
        rockIndex++;
        
        const dx = box.position.x - hookX;
        const dy = box.position.y - hookY;
        const dist = Math.sqrt(dx*dx + dy*dy);
        const nx = dx / dist;
        const ny = dy / dist;

        const rSize = w * (rockData.size === 'large' ? 0.20 : rockData.size === 'medium' ? 0.14 : 0.09) / 2;
        const bSize = box.radius;
        
        // 25-35% covered -> Pull back further so they overlap less
        const pullBack = (rSize + bSize) * 0.80; 
        
        const jitterX = Phaser.Math.Between(-w * 0.05, w * 0.05);

        const rockX = box.position.x - (nx * pullBack) + jitterX;
        const rockY = box.position.y - (ny * pullBack);

        const rock = new Rock(scene, rockData.id, rockX, rockY, rockData.size);
        this.objects.push(rock);
        boxesToCover--;
      }
    }

    // 3. Spawn remaining rocks strategically
    // Upper 25%: No rocks (Starts at 0.25)
    // Upper middle (0.25 - 0.45): Few small rocks
    // Middle (0.45 - 0.70): Medium rocks
    // Bottom (0.70 - 0.95): Largest rocks
    
    while (rockIndex < this.rockConfig.length) {
      const rockData = this.rockConfig[rockIndex++];
      let minY = h * 0.25;
      let maxY = h * 0.95;
      
      if (rockData.size === 'small') {
        minY = h * 0.25;
        maxY = h * 0.45;
      } else if (rockData.size === 'medium') {
        minY = h * 0.45;
        maxY = h * 0.70;
      } else if (rockData.size === 'large') {
        minY = h * 0.70;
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
      
      // Avoid center if it's a box
      if (data.type === 'giftbox') {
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
        if (dist < existing.radius + testRadius) {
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
