import Phaser from 'phaser';
import { AudioManager } from '../audio/AudioManager';

export interface MetalButtonOptions {
  x: number;
  y: number;
  width?: number;
  height?: number;
  label: string;
  onClick: () => void;
  primary?: boolean;
  fontSize?: string;
}

export class MetalButton extends Phaser.GameObjects.Container {
  private bg: Phaser.GameObjects.Rectangle;
  private border: Phaser.GameObjects.Rectangle;
  private textObj: Phaser.GameObjects.Text;
  private isPrimary: boolean;

  constructor(scene: Phaser.Scene, opts: MetalButtonOptions) {
    super(scene, opts.x, opts.y);
    const w = opts.width ?? 280;
    const h = opts.height ?? 54;
    this.isPrimary = Boolean(opts.primary);

    const fill = this.isPrimary ? 0x8c1616 : 0x1b1d2b;
    const stroke = this.isPrimary ? 0xffd147 : 0x6b7494;

    this.bg = scene.add.rectangle(0, 0, w, h, fill, 0.95);
    this.border = scene.add.rectangle(0, 0, w, h).setStrokeStyle(3, stroke);

    this.textObj = scene.add
      .text(0, 0, opts.label, {
        fontFamily: 'Impact, Arial Black, sans-serif',
        fontSize: opts.fontSize ?? '24px',
        color: this.isPrimary ? '#ffd147' : '#e6ebf5',
        stroke: '#000000',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    this.add([this.bg, this.border, this.textObj]);
    this.setSize(w, h);
    this.setInteractive({ useHandCursor: true });

    this.on('pointerover', () => {
      this.bg.setFillStyle(this.isPrimary ? 0xb52020 : 0x2c3047, 1);
      this.setScale(1.03);
    });
    this.on('pointerout', () => {
      this.bg.setFillStyle(fill, 0.95);
      this.setScale(1);
    });
    this.on('pointerdown', () => {
      AudioManager.getInstance().unlock();
      AudioManager.getInstance().playSfx('ui_click');
      this.setScale(0.97);
    });
    this.on('pointerup', () => {
      this.setScale(1.03);
      opts.onClick();
    });

    scene.add.existing(this);
  }

  public setLabel(label: string): void {
    this.textObj.setText(label);
  }
}
