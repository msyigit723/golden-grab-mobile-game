import Phaser from 'phaser';
import { Reel } from './Reel';
import { Rope } from './Rope';
import { Hook } from './Hook';
import { IGameObject } from './Rock';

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

  private BASE_ROPE_LENGTH: number = 150;
  private MAX_ROPE_LENGTH: number = 600;
  private EXTEND_SPEED: number = 400;
  private RETRACT_SPEED: number = 460;

  private originX: number;
  private originY: number;
  private ropeLength: number = 150;
  public hookRadius: number = 15;

  private hookX: number = 0;
  private hookY: number = 0;
  private prevHookX: number = 0;
  private prevHookY: number = 0;

  private carriedObject: IGameObject | null = null;
  public onResolved?: (obj: IGameObject) => void;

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

    this.rebuild(scene.scale.width, scene.scale.height);
  }

  public rebuild(w: number, h: number) {
    this.originX = w / 2;
    // Visually centered in upper gameplay area
    this.originY = h * 0.08; 
    
    this.BASE_ROPE_LENGTH = h * 0.20;
    this.MAX_ROPE_LENGTH = h * 1.05;
    this.EXTEND_SPEED = h * 0.75;
    this.RETRACT_SPEED = h * 0.85;

    // Original hook width is ~56px. Target is 13% of screen width.
    const hookScale = (w * 0.13) / 56;
    this.hook.setScale(hookScale);
    this.reel.setScale(hookScale);
    this.hookRadius = 15 * hookScale;

    if (this.state === HookState.SWINGING) {
      this.ropeLength = this.BASE_ROPE_LENGTH;
    }
    
    this.updatePositions();
  }

  public update(deltaSeconds: number) {
    this.prevHookX = this.hookX;
    this.prevHookY = this.hookY;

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
        const wasCarrying = this.state === HookState.CARRYING;
        this.state = HookState.SWINGING;

        if (wasCarrying && this.carriedObject) {
          const resolvedObj = this.carriedObject;
          this.carriedObject = null;
          if (this.onResolved) {
            this.onResolved(resolvedObj);
          }
        }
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

  public startCarry(obj: IGameObject) {
    this.state = HookState.CARRYING;
    this.carriedObject = obj;
  }

  public getState(): HookState {
    return this.state;
  }

  public getTrajectory(): { start: { x: number, y: number }, end: { x: number, y: number } } {
    return {
      start: { x: this.prevHookX, y: this.prevHookY },
      end: { x: this.hookX, y: this.hookY }
    };
  }

  private updatePositions() {
    // Compute hook coordinates along the pendulum arc
    this.hookX = this.originX + Math.sin(this.swingAngleRad) * this.ropeLength;
    this.hookY = this.originY + Math.cos(this.swingAngleRad) * this.ropeLength;

    // Position and rotate hook to align naturally with rope
    this.hook.setPosition(this.hookX, this.hookY);
    this.hook.setRotation(-this.swingAngleRad);

    // Update rope connection from fixed reel to swinging hook
    this.rope.update(
      { x: this.originX, y: this.originY },
      { x: this.hookX, y: this.hookY }
    );

    // Update carried object position if captured
    if (this.carriedObject) {
      this.carriedObject.container.setPosition(this.hookX, this.hookY);
    }
  }

  public destroy() {
    this.reel.destroy();
    this.rope.destroy();
    this.hook.destroy();
  }
}
