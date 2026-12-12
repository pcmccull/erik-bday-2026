export interface VirtualJoystickConfig {
  zoneMaxX?: number;
  zoneMinY?: number;
  zoneMaxY?: number;
  deadzoneX?: number;
  maxRadius?: number;
}

export interface JoystickDirection {
  left: boolean;
  right: boolean;
}

export class VirtualJoystick {
  private readonly zoneMaxX: number;
  private readonly zoneMinY: number;
  private readonly zoneMaxY: number;
  private readonly deadzoneX: number;
  private readonly maxRadius: number;

  private activePointerId: number | null = null;
  private anchorX = 0;
  private anchorY = 0;
  private direction: JoystickDirection = { left: false, right: false };

  constructor(config: VirtualJoystickConfig = {}) {
    this.zoneMaxX = config.zoneMaxX ?? 560;
    this.zoneMinY = config.zoneMinY ?? 110;
    this.zoneMaxY = config.zoneMaxY ?? 720;
    this.deadzoneX = config.deadzoneX ?? 18;
    this.maxRadius = config.maxRadius ?? 90;
  }

  public handlePointerDown(pointerId: number, x: number, y: number): boolean {
    if (this.activePointerId !== null) return false;
    if (x < 0 || x > this.zoneMaxX || y < this.zoneMinY || y > this.zoneMaxY) {
      return false;
    }

    this.activePointerId = pointerId;
    this.anchorX = x;
    this.anchorY = y;
    this.direction = { left: false, right: false };
    return true;
  }

  public handlePointerMove(pointerId: number, x: number, y: number): JoystickDirection | null {
    if (this.activePointerId !== pointerId) return null;

    let dx = x - this.anchorX;
    let dy = y - this.anchorY;
    const dist = Math.hypot(dx, dy);

    // Leash the invisible anchor so reversing direction is immediate even after a wide drag.
    if (dist > this.maxRadius && dist > 0) {
      const pull = dist - this.maxRadius;
      const nx = dx / dist;
      const ny = dy / dist;
      this.anchorX = Math.max(0, Math.min(this.zoneMaxX, this.anchorX + nx * pull));
      this.anchorY = Math.max(this.zoneMinY, Math.min(this.zoneMaxY, this.anchorY + ny * pull));
      dx = x - this.anchorX;
      dy = y - this.anchorY;
    }

    this.direction = {
      left: dx < -this.deadzoneX,
      right: dx > this.deadzoneX,
    };
    return { ...this.direction };
  }

  public handlePointerUp(pointerId: number): boolean {
    if (this.activePointerId !== pointerId) return false;
    this.activePointerId = null;
    this.direction = { left: false, right: false };
    return true;
  }

  public reset(): void {
    this.activePointerId = null;
    this.anchorX = 0;
    this.anchorY = 0;
    this.direction = { left: false, right: false };
  }

  public getDirection(): JoystickDirection {
    return { ...this.direction };
  }

  public isActive(): boolean {
    return this.activePointerId !== null;
  }
}
