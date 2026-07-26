import Phaser from 'phaser';
import { Reel } from './Reel';
import { Rope } from './Rope';
import { Hook } from './Hook';

export enum HookState {
  SWINGING,
  EXTENDING,
  RETRACTING,
  CARRYING
}

export class HookSystem {
  private reel: Reel;
  private rope: Rope;
  private hook: Hook;

  private readonly BASE_ROPE_LENGTH: number = 150;
  private readonly MAX_ROPE_LENGTH: number = 600;
  private readonly EXTEND_SPEED: number = 400;
  private readonly RETRACT_SPEED: number = 460;

  private originX: number;
  private originY: number;
  private ropeLength: number = 150;

  private state: HookState = HookState.SWINGING;

  private swingAngleRad: number = 0;
  private maxSwingAngleRad: number = Phaser.Math.DegToRad(60); // Exact -60° to +60° range
  private swingSpeed: number = 1.26; // Oscillation frequency (reduced by ~30% from 1.8)
  private swingTime: number = 0;

  constructor(scene: Phaser.Scene, originX: number, originY: number) {
    this.originX = originX;
    this.originY = originY;

    // Initialize modular components
    this.reel = new Reel(scene, originX, originY);
    this.rope = new Rope(scene);
    this.hook = new Hook(scene);

    this.updatePositions();
  }

  public update(deltaSeconds: number) {
    if (this.state === HookState.SWINGING) {
      this.swingTime += deltaSeconds * this.swingSpeed;
      // Use sine of sine to increase the feeling of slowing down near the ends
      const ease = Math.sin(this.swingTime);
      this.swingAngleRad = Math.sin(ease * Math.PI / 2) * this.maxSwingAngleRad;
    } else if (this.state === HookState.EXTENDING) {
      this.ropeLength += this.EXTEND_SPEED * deltaSeconds;
      if (this.ropeLength >= this.MAX_ROPE_LENGTH) {
        this.ropeLength = this.MAX_ROPE_LENGTH;
        this.startRetract();
      }
    } else if (this.state === HookState.RETRACTING || this.state === HookState.CARRYING) {
      this.ropeLength -= this.RETRACT_SPEED * deltaSeconds;
      if (this.ropeLength <= this.BASE_ROPE_LENGTH) {
        this.ropeLength = this.BASE_ROPE_LENGTH;
        this.state = HookState.SWINGING;
      }
    }

    this.updatePositions();
  }

  public startExtend() {
    if (this.state === HookState.SWINGING) {
      this.state = HookState.EXTENDING;
    }
  }

  public startRetract() {
    this.state = HookState.RETRACTING;
  }

  public startCarry() {
    this.state = HookState.CARRYING;
  }

  private updatePositions() {
    // Compute hook coordinates along the pendulum arc
    const hookX = this.originX + Math.sin(this.swingAngleRad) * this.ropeLength;
    const hookY = this.originY + Math.cos(this.swingAngleRad) * this.ropeLength;

    // Position and rotate hook to align naturally with rope
    this.hook.setPosition(hookX, hookY);
    this.hook.setRotation(-this.swingAngleRad);

    // Update rope connection from fixed reel to swinging hook
    this.rope.update(
      { x: this.originX, y: this.originY },
      { x: hookX, y: hookY }
    );
  }

  public destroy() {
    this.reel.destroy();
    this.rope.destroy();
    this.hook.destroy();
  }
}
