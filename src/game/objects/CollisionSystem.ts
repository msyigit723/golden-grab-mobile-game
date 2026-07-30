import { IGameObject } from './Rock';

export interface CollisionResult {
  object: IGameObject;
}

export class CollisionSystem {
  // Hook radius is now passed dynamically based on screen scale

  /**
   * Performs a swept-circle continuous collision detection (CCD) against all objects.
   * This ensures that fast movement doesn't skip over objects, and strictly identifies 
   * the *very first* object physically touched along the trajectory, ignoring distance 
   * to center if a closer edge is hit first.
   */
  public checkFirstContact(
    prevPos: { x: number; y: number },
    currentPos: { x: number; y: number },
    objects: IGameObject[],
    hookRadius: number
  ): CollisionResult | null {
    let firstHit: IGameObject | null = null;
    let minT = Infinity;

    const dx = currentPos.x - prevPos.x;
    const dy = currentPos.y - prevPos.y;
    
    // Squared length of the movement vector
    const a = dx * dx + dy * dy;

    if (a === 0) {
      // Hook didn't move this frame, fallback to static circle-circle overlap
      return this.checkStaticOverlap(currentPos, objects, hookRadius);
    }

    for (const obj of objects) {
      const combinedRadius = hookRadius + obj.radius;
      const fx = prevPos.x - obj.position.x;
      const fy = prevPos.y - obj.position.y;

      // Quadratic equation coefficients for ray-circle intersection
      const b = 2 * (fx * dx + fy * dy);
      const c = (fx * fx + fy * fy) - combinedRadius * combinedRadius;

      const discriminant = b * b - 4 * a * c;

      if (discriminant >= 0) {
        const sqrtDisc = Math.sqrt(discriminant);
        // t1 is the first entry point of intersection
        const t1 = (-b - sqrtDisc) / (2 * a);

        // If t1 is between 0 and 1, the hook hit the object during THIS frame's movement.
        // We use a tiny negative epsilon to tolerate floating point inaccuracies if it was kissing the edge.
        if (t1 >= -0.01 && t1 <= 1) {
          if (t1 < minT) {
            minT = t1;
            firstHit = obj;
          }
        }
      }
    }

    if (firstHit) {
      return { object: firstHit };
    }

    return null;
  }

  private checkStaticOverlap(pos: { x: number; y: number }, objects: IGameObject[], hookRadius: number): CollisionResult | null {
    for (const obj of objects) {
      const dx = pos.x - obj.position.x;
      const dy = pos.y - obj.position.y;
      const distSq = dx * dx + dy * dy;
      const r = hookRadius + obj.radius;
      if (distSq <= r * r) {
        return { object: obj }; // First one found is returned since we have no trajectory to sort by
      }
    }
    return null;
  }
}
