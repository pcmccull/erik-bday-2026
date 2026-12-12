import Phaser from 'phaser';
import type { InputManager, VirtualButtonState } from '../input/InputManager';
import { VirtualJoystick } from '../input/VirtualJoystick';
import { ensureMobileButtonTextures, MOBILE_BUTTON_TEXTURES } from './MobileButtonArt';

export interface MobileButtonBounds {
  id: string;
  x: number;
  y: number;
  radius: number;
}

interface ActionButtonSpec {
  id: keyof Pick<VirtualButtonState, 'attack' | 'special' | 'block' | 'jump'>;
  x: number;
  y: number;
  radius: number;
  textureKey: string;
}

export class MobileControls {
  private container: Phaser.GameObjects.Container;
  private scene: Phaser.Scene;
  private input: InputManager;
  private joystick: VirtualJoystick;
  private buttonBounds: MobileButtonBounds[] = [];

  private specialImg!: Phaser.GameObjects.Image;
  private specialGlowRing!: Phaser.GameObjects.Arc;
  private specialArc!: Phaser.GameObjects.Graphics;
  private specialPressed = false;
  private specialReady = false;
  private specialX = 1034;
  private specialY = 514;
  private specialRadius = 54;
  private lastMeterRatio = -1;
  private destroyed = false;

  private readonly onPointerDownBound: (pointer: Phaser.Input.Pointer) => void;
  private readonly onPointerMoveBound: (pointer: Phaser.Input.Pointer) => void;
  private readonly onPointerUpBound: (pointer: Phaser.Input.Pointer) => void;
  private readonly onGameOutBound: () => void;

  constructor(scene: Phaser.Scene, input: InputManager, visible: boolean) {
    this.scene = scene;
    this.input = input;
    this.container = scene.add.container(0, 0).setDepth(90);
    this.container.setVisible(visible);

    this.joystick = new VirtualJoystick({
      zoneMaxX: 560,
      zoneMinY: 110,
      zoneMaxY: 720,
      deadzoneX: 18,
      maxRadius: 90,
    });

    ensureMobileButtonTextures(scene);

    const specs: ActionButtonSpec[] = [
      {
        id: 'attack',
        x: 1156,
        y: 616,
        radius: 66,
        textureKey: MOBILE_BUTTON_TEXTURES.ATTACK,
      },
      {
        id: 'jump',
        x: 1168,
        y: 476,
        radius: 48,
        textureKey: MOBILE_BUTTON_TEXTURES.JUMP,
      },
      {
        id: 'special',
        x: this.specialX,
        y: this.specialY,
        radius: this.specialRadius,
        textureKey: MOBILE_BUTTON_TEXTURES.SPECIAL_IDLE,
      },
      {
        id: 'block',
        x: 994,
        y: 636,
        radius: 50,
        textureKey: MOBILE_BUTTON_TEXTURES.BLOCK,
      },
    ];

    for (const spec of specs) {
      this.createActionButton(spec);
    }

    this.onPointerDownBound = (pointer: Phaser.Input.Pointer) => {
      if (!this.container.visible) return;
      if (this.joystick.handlePointerDown(pointer.id, pointer.x, pointer.y)) {
        const dir = this.joystick.getDirection();
        this.input.setVirtualButton('left', dir.left);
        this.input.setVirtualButton('right', dir.right);
      }
    };

    this.onPointerMoveBound = (pointer: Phaser.Input.Pointer) => {
      if (!this.container.visible) return;
      const dir = this.joystick.handlePointerMove(pointer.id, pointer.x, pointer.y);
      if (dir) {
        this.input.setVirtualButton('left', dir.left);
        this.input.setVirtualButton('right', dir.right);
      }
    };

    this.onPointerUpBound = (pointer: Phaser.Input.Pointer) => {
      if (this.joystick.handlePointerUp(pointer.id)) {
        this.input.setVirtualButton('left', false);
        this.input.setVirtualButton('right', false);
      }
    };

    this.onGameOutBound = () => {
      this.joystick.reset();
      this.input.setVirtualButton('left', false);
      this.input.setVirtualButton('right', false);
    };

    scene.input.on('pointerdown', this.onPointerDownBound);
    scene.input.on('pointermove', this.onPointerMoveBound);
    scene.input.on('pointerup', this.onPointerUpBound);
    scene.input.on('pointerupoutside', this.onPointerUpBound);
    scene.input.on('gameout', this.onGameOutBound);
    scene.events.once('shutdown', () => this.destroy());
  }

  private createActionButton(spec: ActionButtonSpec): void {
    const img = this.scene.add
      .image(spec.x, spec.y, spec.textureKey)
      .setAlpha(0.92);

    const hitRadius = spec.radius + 10;
    const hitCircle = new Phaser.Geom.Circle(img.width / 2, img.height / 2, hitRadius);
    img.setInteractive(hitCircle, Phaser.Geom.Circle.Contains);

    const flashRing = this.scene.add
      .circle(spec.x, spec.y, spec.radius + 4, 0xffffff, 0)
      .setStrokeStyle(3, 0xffd147, 0);

    if (spec.id === 'special') {
      this.specialImg = img;
      this.specialGlowRing = this.scene.add
        .circle(spec.x, spec.y, spec.radius + 7, 0xffaa00, 0)
        .setStrokeStyle(3, 0xffdf6b, 0);
      this.specialArc = this.scene.add.graphics();
      this.container.add([this.specialGlowRing, img, this.specialArc, flashRing]);
    } else {
      this.container.add([img, flashRing]);
    }

    let activePointerId: number | null = null;

    const press = (pointer: Phaser.Input.Pointer) => {
      if (!this.container.visible) return;
      if (activePointerId !== null && activePointerId !== pointer.id) return;
      activePointerId = pointer.id;
      this.input.setVirtualButton(spec.id, true);
      if (spec.id === 'special') this.specialPressed = true;

      img.setAlpha(1);
      img.setScale(0.91);
      flashRing.setStrokeStyle(3, 0xfff0a8, 0.9);
      flashRing.setScale(0.92);
      this.scene.tweens.killTweensOf(flashRing);
      this.scene.tweens.add({
        targets: flashRing,
        scale: 1.18,
        alpha: 0,
        duration: 160,
        onComplete: () => {
          flashRing.setAlpha(1);
          flashRing.setStrokeStyle(3, 0xffd147, 0);
        },
      });
    };

    const release = (pointer?: Phaser.Input.Pointer) => {
      if (pointer && activePointerId !== null && pointer.id !== activePointerId) return;
      activePointerId = null;
      this.input.setVirtualButton(spec.id, false);
      if (spec.id === 'special') this.specialPressed = false;
      img.setAlpha(0.92);
      img.setScale(1);
    };

    img.on('pointerdown', press);
    img.on('pointerup', release);
    img.on('pointerout', release);
    img.on('pointercancel', release);

    this.buttonBounds.push({
      id: spec.id,
      x: spec.x,
      y: spec.y,
      radius: spec.radius,
    });
  }

  public setVisible(visible: boolean): void {
    this.container.setVisible(visible);
    if (!visible) {
      this.joystick.reset();
      this.input.setVirtualButton('left', false);
      this.input.setVirtualButton('right', false);
    }
  }

  public setSpecialProgress(meterRatio: number): void {
    if (!this.container.visible) return;

    const clamped = Math.max(0, Math.min(1, meterRatio));
    const ready = clamped >= 1;

    if (ready !== this.specialReady) {
      this.specialReady = ready;
      this.specialImg.setTexture(
        ready ? MOBILE_BUTTON_TEXTURES.SPECIAL_READY : MOBILE_BUTTON_TEXTURES.SPECIAL_IDLE
      );
    }

    if (ready) {
      this.specialArc.clear();
      const pulse = 1 + Math.sin(this.scene.time.now * 0.015) * 0.07;
      this.specialImg.setScale(this.specialPressed ? 0.91 : pulse);
      this.specialGlowRing.setStrokeStyle(
        4,
        0xffdf6b,
        0.55 + Math.sin(this.scene.time.now * 0.015) * 0.35
      );
      this.specialGlowRing.setScale(pulse * 1.03);
    } else {
      this.specialGlowRing.setStrokeStyle(3, 0xffdf6b, 0);
      if (!this.specialPressed) {
        this.specialImg.setScale(1);
      }

      if (Math.abs(clamped - this.lastMeterRatio) >= 0.005) {
        this.lastMeterRatio = clamped;
        this.specialArc.clear();
        if (clamped > 0.01) {
          const startAngle = -Math.PI / 2;
          const endAngle = startAngle + Math.PI * 2 * clamped;
          this.specialArc.lineStyle(4, 0xffc436, 0.95);
          this.specialArc.beginPath();
          this.specialArc.arc(
            this.specialX,
            this.specialY,
            this.specialRadius - 2,
            startAngle,
            endAngle,
            false
          );
          this.specialArc.strokePath();
        }
      }
    }
  }

  public setSpecialReady(ready: boolean): void {
    this.setSpecialProgress(ready ? 1 : 0);
  }

  public getBoundsList(): MobileButtonBounds[] {
    return this.buttonBounds;
  }

  public destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.joystick.reset();
    this.input.setVirtualButton('left', false);
    this.input.setVirtualButton('right', false);
    this.scene.input.off('pointerdown', this.onPointerDownBound);
    this.scene.input.off('pointermove', this.onPointerMoveBound);
    this.scene.input.off('pointerup', this.onPointerUpBound);
    this.scene.input.off('pointerupoutside', this.onPointerUpBound);
    this.scene.input.off('gameout', this.onGameOutBound);
  }
}
