import Phaser from 'phaser';

const HOOK_COLORS = {
  GOLD_BASE:      0xD4A936, // Base mid-tone gold
  GOLD_HIGHLIGHT: 0xEECD69, // Bright highlight for left/top facets
  GOLD_SHADOW:    0xAB8221, // Shadow for right/bottom facets
  GOLD_OUTLINE:   0x8A6615, // Thin crisp outline
} as const;

export class Hook extends Phaser.GameObjects.Container {
  constructor(scene: Phaser.Scene, x: number = 0, y: number = 0) {
    super(scene, x, y);

    const g = scene.add.graphics();

    // ── Center Stem (Geometric) ────────────────────────────────────────────
    
    // Stem shadow
    g.fillStyle(0x000000, 0.12);
    g.fillRoundedRect(-3, -13, 14, 28, 2);

    // Stem Left Facet (Highlight)
    g.fillStyle(HOOK_COLORS.GOLD_HIGHLIGHT, 1);
    g.beginPath();
    g.moveTo(-6, -14);
    g.lineTo(0, -14);
    g.lineTo(0, 10);
    g.lineTo(-6, 10);
    g.closePath();
    g.fillPath();

    // Stem Right Facet (Shadow)
    g.fillStyle(HOOK_COLORS.GOLD_SHADOW, 1);
    g.beginPath();
    g.moveTo(0, -14);
    g.lineTo(6, -14);
    g.lineTo(6, 10);
    g.lineTo(0, 10);
    g.closePath();
    g.fillPath();
    
    // Stem Outer Line
    g.lineStyle(1.5, HOOK_COLORS.GOLD_OUTLINE, 1);
    g.strokeRoundedRect(-6, -14, 12, 24, 2);

    // ── Top Loop (Ring) ────────────────────────────────────────────
    
    // Loop Base
    g.lineStyle(4, HOOK_COLORS.GOLD_BASE, 1);
    g.beginPath();
    g.arc(0, -18, 6, 0, Math.PI * 2);
    g.strokePath();

    // Loop Highlight (inner top left)
    g.lineStyle(1.5, HOOK_COLORS.GOLD_HIGHLIGHT, 1);
    g.beginPath();
    g.arc(0, -18, 5, Math.PI, Math.PI * 1.5);
    g.strokePath();

    // Loop Outline
    g.lineStyle(1, HOOK_COLORS.GOLD_OUTLINE, 1);
    g.beginPath();
    g.arc(0, -18, 8, 0, Math.PI * 2);
    g.strokePath();
    g.beginPath();
    g.arc(0, -18, 4, 0, Math.PI * 2);
    g.strokePath();

    // ── Left Claw (Geometric Facets) ───────────────────────────────────────
    
    // Left Claw Shadow
    g.fillStyle(0x000000, 0.12);
    this.drawGeometricClaw(g, 2, true, 0x000000);

    // Left Claw Base Drawing
    this.drawGeometricClaw(g, 0, true, HOOK_COLORS.GOLD_BASE);
    
    // Left Claw Highlights & Shadows (Facet Overlays)
    this.drawGeometricClawFacets(g, true);

    // Left Claw Outline
    g.lineStyle(1.5, HOOK_COLORS.GOLD_OUTLINE, 1);
    this.drawGeometricClaw(g, 0, true, null);

    // ── Right Claw (Geometric Facets) ──────────────────────────────────────
    
    // Right Claw Shadow
    g.fillStyle(0x000000, 0.12);
    this.drawGeometricClaw(g, 2, false, 0x000000);

    // Right Claw Base Drawing
    this.drawGeometricClaw(g, 0, false, HOOK_COLORS.GOLD_BASE);
    
    // Right Claw Highlights & Shadows (Facet Overlays)
    this.drawGeometricClawFacets(g, false);

    // Right Claw Outline
    g.lineStyle(1.5, HOOK_COLORS.GOLD_OUTLINE, 1);
    this.drawGeometricClaw(g, 0, false, null);

    this.add(g);
  }

  // Draw the base shape of the geometric claw
  private drawGeometricClaw(g: Phaser.GameObjects.Graphics, offsetY: number, isLeft: boolean, fillColor: number | null) {
    const m = isLeft ? -1 : 1;
    g.beginPath();
    // Start at top center joint
    g.moveTo(0 * m, 6 + offsetY);
    
    // Move out horizontally
    g.lineTo(12 * m, 6 + offsetY);
    
    // Angle down to outer point
    g.lineTo(24 * m, 22 + offsetY);
    
    // Angle down and in to tip
    g.lineTo(20 * m, 32 + offsetY);
    
    // Inner angle back up
    g.lineTo(10 * m, 22 + offsetY);
    
    // Inner horizontal back to center
    g.lineTo(4 * m, 22 + offsetY);
    
    // Connect back to start
    g.lineTo(0 * m, 10 + offsetY);
    
    g.closePath();
    
    if (fillColor !== null) {
      g.fillPath();
    } else {
      g.strokePath();
    }
  }

  // Draw the 3D facets (Highlight / Shadow polygons)
  private drawGeometricClawFacets(g: Phaser.GameObjects.Graphics, isLeft: boolean) {
    const m = isLeft ? -1 : 1;
    
    // Top-left facet (Highlight)
    g.fillStyle(HOOK_COLORS.GOLD_HIGHLIGHT, 1);
    g.beginPath();
    g.moveTo(0 * m, 6);
    g.lineTo(12 * m, 6);
    g.lineTo(12 * m, 14); // center ridge point
    g.lineTo(0 * m, 10);
    g.closePath();
    g.fillPath();

    // Bottom-right facet (Shadow)
    g.fillStyle(HOOK_COLORS.GOLD_SHADOW, 1);
    g.beginPath();
    g.moveTo(12 * m, 14); // center ridge point
    g.lineTo(24 * m, 22);
    g.lineTo(20 * m, 32);
    g.lineTo(10 * m, 22);
    g.closePath();
    g.fillPath();
    
    // Inner bevel (Shadow/Highlight depending on side)
    g.fillStyle(isLeft ? HOOK_COLORS.GOLD_BASE : HOOK_COLORS.GOLD_HIGHLIGHT, 1);
    g.beginPath();
    g.moveTo(0 * m, 10);
    g.lineTo(12 * m, 14);
    g.lineTo(10 * m, 22);
    g.lineTo(4 * m, 22);
    g.closePath();
    g.fillPath();
    
    // Draw ridge lines inside the claw
    g.lineStyle(1, HOOK_COLORS.GOLD_OUTLINE, 0.6);
    g.beginPath();
    g.moveTo(0 * m, 10);
    g.lineTo(12 * m, 14);
    g.lineTo(10 * m, 22);
    g.strokePath();
    g.beginPath();
    g.moveTo(12 * m, 6);
    g.lineTo(12 * m, 14);
    g.lineTo(24 * m, 22);
    g.strokePath();
  }
}
