import Phaser from 'phaser';

// ── Hook Color Palette ────────────────────────────────────
const HOOK_COLORS = {
  GOLD_BASE:     0xD4AF37, // Rich Gold
  GOLD_LIGHT:    0xFFEA8C, // Bright Gold
  GOLD_CREAM:    0xFFF9E6, // Specular Highlight
  GOLD_DARK:     0xA67C00, // Deep Gold
  GOLD_SHADOW:   0x3E2A14, // Warm dark shadow
  RING_DARK:     0x2E1E0F, // Very dark ring
  BLACK:         0x1C1307,
} as const;

export class Hook extends Phaser.GameObjects.Container {
  constructor(scene: Phaser.Scene) {
    super(scene, 0, 0);

    const g = scene.add.graphics();

    // ── Connection Ring ──────────────────────────────────
    // Ring shadow
    g.lineStyle(5, HOOK_COLORS.RING_DARK, 0.6);
    g.strokeCircle(0, -20, 8);

    // Ring body
    g.lineStyle(3.5, HOOK_COLORS.GOLD_BASE, 1);
    g.strokeCircle(0, -20, 8);

    // Ring specular highlight (top-left arc)
    g.lineStyle(1.5, HOOK_COLORS.GOLD_LIGHT, 0.8);
    g.beginPath();
    g.arc(0, -20, 8, -Math.PI * 0.8, -Math.PI * 0.2, false);
    g.strokePath();

    // ── Stem ────────────────────────────────────────────
    // Stem layered shadow
    const stemLayers = [
      { alpha: 0.1, dx: -1, dy: -9 },
      { alpha: 0.2, dx: -2, dy: -10 },
      { alpha: 0.4, dx: -3, dy: -11 },
    ];
    for (const sh of stemLayers) {
      g.fillStyle(0x000000, sh.alpha);
      g.fillRoundedRect(sh.dx, sh.dy, 12, 24, 2);
    }

    // Stem base
    g.fillStyle(HOOK_COLORS.GOLD_BASE, 1);
    g.fillRoundedRect(-6, -14, 12, 24, 2);

    // Stem left highlight
    g.fillStyle(HOOK_COLORS.GOLD_LIGHT, 0.6);
    g.fillRect(-6, -13, 3, 20);

    // Stem right shadow
    g.fillStyle(HOOK_COLORS.GOLD_DARK, 0.5);
    g.fillRect(3, -13, 3, 20);

    // Stem center specular
    g.fillStyle(HOOK_COLORS.GOLD_CREAM, 0.2);
    g.fillRect(-2, -12, 2, 16);

    // Stem outline
    g.lineStyle(0.8, HOOK_COLORS.GOLD_DARK, 0.35);
    g.strokeRoundedRect(-6, -14, 12, 24, 2);

    // ── Left Claw ───────────────────────────────────────
    // Claw layered shadow
    const clawLayersL = [
      { alpha: 0.1, offset: 4 },
      { alpha: 0.2, offset: 3 },
      { alpha: 0.4, offset: 2 },
    ];
    for (const sh of clawLayersL) {
      g.fillStyle(0x000000, sh.alpha);
      this.drawClaw(g, sh.offset, true);
    }

    // Claw body
    g.fillStyle(HOOK_COLORS.GOLD_BASE, 1);
    this.drawClaw(g, 0, true);

    // Claw inner dark face
    g.fillStyle(HOOK_COLORS.GOLD_DARK, 0.5);
    g.beginPath();
    g.moveTo(-4, 6);
    g.lineTo(-14, 14);
    g.lineTo(-16, 24);
    g.lineTo(-12, 26);
    g.lineTo(-8, 18);
    g.lineTo(-4, 10);
    g.closePath();
    g.fillPath();

    // Claw outer highlight
    g.lineStyle(1, HOOK_COLORS.GOLD_LIGHT, 0.6);
    g.beginPath();
    g.moveTo(-24, 12);
    g.lineTo(-28, 26);
    g.lineTo(-18, 34);
    g.strokePath();

    // Claw edge outline
    g.lineStyle(1, HOOK_COLORS.GOLD_DARK, 0.4);
    this.strokeClaw(g, true);

    // ── Right Claw ──────────────────────────────────────
    // Claw layered shadow
    const clawLayersR = [
      { alpha: 0.1, offset: 6 },
      { alpha: 0.2, offset: 5 },
      { alpha: 0.4, offset: 4 },
    ];
    for (const sh of clawLayersR) {
      g.fillStyle(0x000000, sh.alpha);
      this.drawClaw(g, sh.offset, false);
    }

    // Claw body
    g.fillStyle(HOOK_COLORS.GOLD_BASE, 1);
    this.drawClaw(g, 0, false);

    // Claw inner dark face
    g.fillStyle(HOOK_COLORS.GOLD_DARK, 0.5);
    g.beginPath();
    g.moveTo(4, 6);
    g.lineTo(14, 14);
    g.lineTo(16, 24);
    g.lineTo(12, 26);
    g.lineTo(8, 18);
    g.lineTo(4, 10);
    g.closePath();
    g.fillPath();

    // Claw outer highlight
    g.lineStyle(1, HOOK_COLORS.GOLD_LIGHT, 0.6);
    g.beginPath();
    g.moveTo(24, 12);
    g.lineTo(28, 26);
    g.lineTo(18, 34);
    g.strokePath();

    // Claw edge outline
    g.lineStyle(1, HOOK_COLORS.GOLD_DARK, 0.4);
    this.strokeClaw(g, false);

    // ── Claw Tips (premium metallic highlight) ──────────
    // Left tip
    g.fillStyle(HOOK_COLORS.GOLD_CREAM, 0.8);
    g.fillTriangle(-27, 27, -20, 35, -17, 27);
    g.fillStyle(HOOK_COLORS.GOLD_LIGHT, 0.5);
    g.fillTriangle(-26, 28, -21, 33, -19, 28);

    // Right tip
    g.fillStyle(HOOK_COLORS.GOLD_CREAM, 0.8);
    g.fillTriangle(27, 27, 20, 35, 17, 27);
    g.fillStyle(HOOK_COLORS.GOLD_LIGHT, 0.5);
    g.fillTriangle(26, 28, 21, 33, 19, 28);

    this.add(g);
    scene.add.existing(this);
  }

  private drawClaw(g: Phaser.GameObjects.Graphics, offset: number, isLeft: boolean) {
    const sign = isLeft ? -1 : 1;
    g.beginPath();
    g.moveTo(sign * 4 + offset, 2 + Math.abs(offset));
    g.lineTo(sign * 24 + offset, 12 + Math.abs(offset));
    g.lineTo(sign * 28 + offset, 26 + Math.abs(offset));
    g.lineTo(sign * 18 + offset, 34 + Math.abs(offset));
    g.lineTo(sign * 12 + offset, 26 + Math.abs(offset));
    g.lineTo(sign * 4 + offset, 12 + Math.abs(offset));
    g.closePath();
    g.fillPath();
  }

  private strokeClaw(g: Phaser.GameObjects.Graphics, isLeft: boolean) {
    const sign = isLeft ? -1 : 1;
    g.beginPath();
    g.moveTo(sign * 4, 2);
    g.lineTo(sign * 24, 12);
    g.lineTo(sign * 28, 26);
    g.lineTo(sign * 18, 34);
    g.lineTo(sign * 12, 26);
    g.lineTo(sign * 4, 12);
    g.closePath();
    g.strokePath();
  }
}
