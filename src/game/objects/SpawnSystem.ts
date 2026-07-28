import Phaser from 'phaser';
import { Rock, IGameObject } from './Rock';
import { GiftBox } from './GiftBox';

interface ObjectData {
  id: string;
  type: 'rock' | 'giftbox';
  x: number;
  y: number;
  size: 'small' | 'medium' | 'large';
  style?: 'white' | 'black' | 'pink'; // specific to gift boxes
}

export class SpawnSystem {
  private objects: IGameObject[] = [];

  // Data-driven predefined layout inside a 960x540 logical coordinate space.
  // Phaser.Scale.FIT handles scaling proportionally across target devices.
  private readonly layout: ObjectData[] = [
    // Gift Boxes (Lower half)
    { id: 'box_1', type: 'giftbox', x: 250, y: 460, size: 'large', style: 'pink' },
    { id: 'box_2', type: 'giftbox', x: 480, y: 440, size: 'small', style: 'white' },
    { id: 'box_3', type: 'giftbox', x: 720, y: 480, size: 'medium', style: 'black' },
    
    // Rocks blocking paths from top center (480, 50)
    { id: 'rock_1', type: 'rock', x: 280, y: 320, size: 'large' },
    { id: 'rock_2', type: 'rock', x: 480, y: 280, size: 'small' },
    { id: 'rock_3', type: 'rock', x: 700, y: 340, size: 'large' },
    { id: 'rock_4', type: 'rock', x: 400, y: 380, size: 'medium' },
    { id: 'rock_5', type: 'rock', x: 150, y: 240, size: 'medium' },
    { id: 'rock_6', type: 'rock', x: 820, y: 260, size: 'small' },
  ];

  public create(scene: Phaser.Scene) {
    for (const data of this.layout) {
      if (data.type === 'rock') {
        const rock = new Rock(scene, data.id, data.x, data.y, data.size);
        this.objects.push(rock);
      } else if (data.type === 'giftbox') {
        const box = new GiftBox(
          scene, 
          data.id, 
          data.x, 
          data.y, 
          data.size, 
          data.style || 'white'
        );
        this.objects.push(box);
      }
    }
  }

  public getObjects(): IGameObject[] {
    return this.objects;
  }

  public removeObject(objToRemove: IGameObject) {
    this.objects = this.objects.filter(obj => obj.id !== objToRemove.id);
  }
}
