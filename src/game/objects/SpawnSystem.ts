import Phaser from 'phaser';
import { Rock, IGameObject } from './Rock';
import { GiftBox } from './GiftBox';

interface ObjectData {
  id: string;
  type: 'rock' | 'giftbox';
  size: 'small' | 'medium' | 'large';
  style?: 'gold' | 'burgundy' | 'emerald' | 'navy'; 
}

export class SpawnSystem {
  private objects: IGameObject[] = [];

  private readonly boxConfig: ObjectData[] = [
    { id: 'box_1', type: 'giftbox', size: 'large', style: 'burgundy' },
    { id: 'box_2', type: 'giftbox', size: 'medium', style: 'gold' },
    { id: 'box_3', type: 'giftbox', size: 'small', style: 'emerald' },
  ];

  private readonly rockConfig: ObjectData[] = [
    { id: 'rock_1', type: 'rock', size: 'large' },
    { id: 'rock_2', type: 'rock', size: 'large' },
    { id: 'rock_3', type: 'rock', size: 'medium' },
    { id: 'rock_4', type: 'rock', size: 'medium' },
    { id: 'rock_5', type: 'rock', size: 'small' },
    { id: 'rock_6', type: 'rock', size: 'small' },
  ];

  public rebuild(scene: Phaser.Scene) {
    for (const obj of this.objects) {
      if (obj.container) obj.container.destroy();
    }
    this.objects = [];

    const w = scene.scale.width;
    const h = scene.scale.height;
    
    // Boxes should be in the lower part of the screen
    const boxMinY = h * 0.65;
    const boxMaxY = h * 0.90;
    const boxMinX = w * 0.15;
    const boxMaxX = w * 0.85;

    // 1. Spawn Boxes First (so they render behind rocks)
    for (const data of this.boxConfig) {
      const box = this.spawnItem(scene, data, boxMinX, boxMaxX, boxMinY, boxMaxY, w * 0.15);
      if (box) this.objects.push(box);
    }

    // 2. Spawn specific blocking rocks for each box
    const hookX = w / 2;
    const hookY = h * 0.08;
    let rockIndex = 0;
    
    for (const box of this.objects) {
      if (box.type !== 'giftbox') continue;
      
      if (rockIndex < this.rockConfig.length) {
        const rockData = this.rockConfig[rockIndex++];
        
        // Calculate direction from hook to box
        const dx = box.position.x - hookX;
        const dy = box.position.y - hookY;
        const dist = Math.sqrt(dx*dx + dy*dy);
        const nx = dx / dist;
        const ny = dy / dist;

        // Radius of the rock to place
        const rSize = w * (rockData.size === 'large' ? 0.20 : rockData.size === 'medium' ? 0.14 : 0.09) / 2;
        const bSize = box.radius;
        
        // Pull back along the path by roughly 60% of combined radii to create overlapping effect
        const pullBack = (rSize + bSize) * 0.65; 
        
        // Add random jitter to x to make it look organic
        const jitterX = Phaser.Math.Between(-w * 0.05, w * 0.05);

        const rockX = box.position.x - (nx * pullBack) + jitterX;
        const rockY = box.position.y - (ny * pullBack);

        const rock = new Rock(scene, rockData.id, rockX, rockY, rockData.size);
        this.objects.push(rock);
      }
    }

    // 3. Spawn remaining rocks randomly
    const rockMinY = h * 0.40;
    const rockMaxY = h * 0.80;
    
    while (rockIndex < this.rockConfig.length) {
      const rockData = this.rockConfig[rockIndex++];
      const rock = this.spawnItem(scene, rockData, boxMinX, boxMaxX, rockMinY, rockMaxY, w * 0.12);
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
      return new GiftBox(scene, data.id, x, y, data.size, data.style || 'gold');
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
