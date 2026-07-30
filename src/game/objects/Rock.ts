import Phaser from 'phaser';

const ROCK_COLORS = {
  BASE_DARK:      0x575556,
  BASE_MID:       0x6F6D6F,
  BASE_LIGHT:     0x8B898C,
  HIGHLIGHT:      0xA5A3A7,
  SHADOW:         0x3D3C3E,
  VEIN_GLOW:      0xE0B84D,
  VEIN_CORE:      0xFFE07C,
} as const;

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

  constructor(
    scene: Phaser.Scene,
    id: string,
    x: number,
    y: number,
    size: 'small' | 'medium' | 'large'
  ) {
    this.id = id;
    this.size = size;
    this.position = { x, y };
    
    this.container = scene.add.container(x, y);

    const sw = scene.scale.width;
    let baseRadius = 0;
    
    switch (size) {
      case 'small':
        this.weight = 20;
        baseRadius = sw * 0.07;
        break;
      case 'medium':
        this.weight = 35;
        baseRadius = sw * 0.11;
        break;
      case 'large':
        this.weight = 60;
        baseRadius = sw * 0.16;
        break;
    }
    
    this.radius = baseRadius;
    const g = scene.add.graphics();
    this.drawFacetedRock(g, this.radius);
    
    // Add random rotation and subtle scale variance for organic feel
    this.container.angle = Phaser.Math.Between(-15, 15);
    this.container.scaleX = Phaser.Math.FloatBetween(0.9, 1.1);
    this.container.scaleY = Phaser.Math.FloatBetween(0.9, 1.1);
    
    this.container.add(g);
  }

  private drawFacetedRock(g: Phaser.GameObjects.Graphics, r: number) {
    // 1. Generate outer boundary polygon
    const numPoints = Phaser.Math.Between(7, 9);
    const outerPoints = this.generatePolygon(r, numPoints);
    
    // Draw Drop Shadow
    g.fillStyle(0x000000, 0.12);
    g.beginPath();
    for (let i = 0; i < outerPoints.length; i += 2) {
      const x = outerPoints[i];
      const y = outerPoints[i + 1] + 6; // Shadow offset
      if (i === 0) g.moveTo(x, y);
      else g.lineTo(x, y);
    }
    g.closePath();
    g.fillPath();

    // 2. Base dark silhouette
    this.fillPoly(g, outerPoints, ROCK_COLORS.BASE_DARK, 1);
    this.strokePoly(g, outerPoints, ROCK_COLORS.SHADOW, 1, 2);

    // 3. Generate inner center points (vertices for facets)
    const centerPoints = [
      { x: Phaser.Math.FloatBetween(-r*0.3, r*0.3), y: Phaser.Math.FloatBetween(-r*0.3, r*0.3) },
      { x: Phaser.Math.FloatBetween(-r*0.4, 0), y: Phaser.Math.FloatBetween(0, r*0.4) },
      { x: Phaser.Math.FloatBetween(0, r*0.4), y: Phaser.Math.FloatBetween(-r*0.4, 0) }
    ];
    
    // Choose one primary center vertex for the main facets
    const cx = centerPoints[0].x;
    const cy = centerPoints[0].y;

    // 4. Draw Facets connecting outer edge to center
    // We will loop through the outer points and build triangles (facets)
    for (let i = 0; i < numPoints; i++) {
      const x1 = outerPoints[i * 2];
      const y1 = outerPoints[i * 2 + 1];
      
      const nextIdx = (i + 1) % numPoints;
      const x2 = outerPoints[nextIdx * 2];
      const y2 = outerPoints[nextIdx * 2 + 1];
      
      // Determine facet color based on angle to simulate top-down lighting
      const midY = (y1 + y2 + cy) / 3;
      
      let color: number = ROCK_COLORS.BASE_MID;
      if (midY < -r * 0.2) color = ROCK_COLORS.HIGHLIGHT;
      else if (midY < 0) color = ROCK_COLORS.BASE_LIGHT;
      else if (midY > r * 0.3) color = ROCK_COLORS.SHADOW;

      const facetCoords = [x1, y1, x2, y2, cx, cy];
      
      // Draw the facet
      this.fillPoly(g, facetCoords, color, 1);
      // Subtle inner edge outline for 3D crispness
      this.strokePoly(g, facetCoords, ROCK_COLORS.SHADOW, 0.4, 1);
    }

    // 5. Draw Gold Veins (strictly along the inner facet edges)
    // We trace lines from the outer vertices to the center vertex
    for (let i = 0; i < numPoints; i++) {
      // Only add veins to roughly 40% of the edges
      if (Math.random() > 0.4) {
        const vx = outerPoints[i * 2];
        const vy = outerPoints[i * 2 + 1];
        
        // Add slight wobble to the vein
        const midVx = (vx + cx) / 2 + Phaser.Math.FloatBetween(-r*0.1, r*0.1);
        const midVy = (vy + cy) / 2 + Phaser.Math.FloatBetween(-r*0.1, r*0.1);
        
        // Vein Glow
        g.lineStyle(3, ROCK_COLORS.VEIN_GLOW, 0.6);
        g.beginPath();
        g.moveTo(cx, cy);
        g.lineTo(midVx, midVy);
        g.lineTo(vx, vy);
        g.strokePath();

        // Vein Core
        g.lineStyle(1.5, ROCK_COLORS.VEIN_CORE, 0.9);
        g.beginPath();
        g.moveTo(cx, cy);
        g.lineTo(midVx, midVy);
        g.lineTo(vx, vy);
        g.strokePath();
      }
    }
  }

  // ── Helper Math Functions ─────────────────────────────────

  private generatePolygon(r: number, segments: number): number[] {
    const points: number[] = [];
    for (let i = 0; i < segments; i++) {
      const angle = (Math.PI * 2 * i) / segments;
      const variance = Phaser.Math.FloatBetween(0.75, 1.0); // More irregular
      points.push(Math.cos(angle) * r * variance);
      points.push(Math.sin(angle) * r * variance);
    }
    return points;
  }

  private fillPoly(g: Phaser.GameObjects.Graphics, coords: number[], color: number, alpha: number) {
    g.fillStyle(color, alpha);
    g.beginPath();
    for (let i = 0; i < coords.length; i += 2) {
      if (i === 0) g.moveTo(coords[i], coords[i + 1]);
      else g.lineTo(coords[i], coords[i + 1]);
    }
    g.closePath();
    g.fillPath();
  }

  private strokePoly(g: Phaser.GameObjects.Graphics, coords: number[], color: number, alpha: number, width: number) {
    g.lineStyle(width, color, alpha);
    g.beginPath();
    for (let i = 0; i < coords.length; i += 2) {
      if (i === 0) g.moveTo(coords[i], coords[i + 1]);
      else g.lineTo(coords[i], coords[i + 1]);
    }
    g.closePath();
    g.strokePath();
  }
}
