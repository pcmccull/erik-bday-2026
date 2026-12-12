import Phaser from 'phaser';
import { AudioManager } from '../audio/AudioManager';
import { GAME_WIDTH, GROUND_Y, SCENE_KEYS } from '../config/constants';
import { attachSpeakerSparks } from '../effects/SpeakerSparkEffect';
import { createNewCampaign, StorageManager } from '../progression/StorageManager';
import { MetalButton } from '../ui/MetalButton';
import { requestMobileFullscreen } from '../utils/fullscreen';

export class MainMenuScene extends Phaser.Scene {
  private lightningGfx!: Phaser.GameObjects.Graphics;
  private erikHero!: Phaser.GameObjects.Image;

  constructor() {
    super(SCENE_KEYS.MAIN_MENU);
  }

  public create(): void {
    const storage = new StorageManager();
    const save = storage.load();
    const audio = AudioManager.getInstance();
    audio.playMusic('title');

    this.add.image(GAME_WIDTH / 2, 360, 'bg_title').setDepth(0);

    // Animated stage flames
    if (!save.settings.reducedMotion) {
      this.time.addEvent({
        delay: 260,
        loop: true,
        callback: () => {
          const fx = Phaser.Math.Between(120, 1160);
          const flame = this.add
            .image(fx, GROUND_Y, 'fx_flame')
            .setDepth(2)
            .setAlpha(0.7)
            .setScale(Phaser.Math.FloatBetween(1.0, 1.8));
          this.tweens.add({
            targets: flame,
            y: GROUND_Y - 110,
            alpha: 0,
            duration: 580,
            onComplete: () => flame.destroy(),
          });
        },
      });
    }

    this.lightningGfx = this.add.graphics().setDepth(3);
    if (!save.settings.reducedFlash) {
      this.time.addEvent({
        delay: 2800,
        loop: true,
        callback: () => this.drawLightning(),
      });
    }

    // Erik Album-Cover Hero on the right
    this.erikHero = this.add.image(960, 420, 'erik_title').setDepth(5).setScale(0.95);

    // Electric sparks from the title screen speaker walls
    attachSpeakerSparks(
      this,
      [
        { x: 75, y: 390, directionX: 1 },
        { x: 75, y: 470, directionX: 1 },
        { x: 185, y: 390, directionX: 1 },
        { x: 185, y: 470, directionX: 1 },
        { x: 185, y: 540, directionX: 1 },
        { x: 1075, y: 390, directionX: -1 },
        { x: 1075, y: 470, directionX: -1 },
        { x: 1075, y: 540, directionX: -1 },
        { x: 1185, y: 390, directionX: -1 },
        { x: 1185, y: 470, directionX: -1 },
      ],
      {
        depth: 4,
        intervalMs: 320,
        reducedMotion: save.settings.reducedMotion,
        reducedFlash: save.settings.reducedFlash,
      }
    );
    if (!save.settings.reducedMotion) {
      this.tweens.add({
        targets: this.erikHero,
        y: 412,
        duration: 1400,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    // Logo & Tagline on left/top
    this.add.image(430, 145, 'title_logo').setDisplaySize(670, 206).setDepth(10);
    this.add
      .text(430, 265, 'ONE MAN. ONE GUITAR. TOTAL DESTRUCTION.', {
        fontFamily: 'Impact, Arial Black, sans-serif',
        fontSize: '21px',
        color: '#ffd147',
        stroke: '#000000',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(10);

    // Menu buttons
    const btnX = 330;
    let btnY = 345;
    const gap = 64;

    if (save.campaign) {
      new MetalButton(this, {
        x: btnX,
        y: btnY,
        width: 310,
        height: 52,
        label: `CONTINUE (LVL ${save.campaign.currentLevel})`,
        primary: true,
        onClick: () => {
          requestMobileFullscreen(this);
          this.scene.start(SCENE_KEYS.LEVEL_INTRO, {
            levelNumber: save.campaign!.currentLevel,
          });
        },
      }).setDepth(12);
      btnY += gap;
    }

    new MetalButton(this, {
      x: btnX,
      y: btnY,
      width: 310,
      height: 52,
      label: 'PLAY GAME',
      primary: !save.campaign,
      onClick: () => {
        requestMobileFullscreen(this);
        const fresh = createNewCampaign(save.settings.difficulty);
        storage.saveCampaign(fresh);
        this.scene.start(SCENE_KEYS.LEVEL_INTRO, { levelNumber: 1 });
      },
    }).setDepth(12);
    btnY += gap;

    new MetalButton(this, {
      x: btnX,
      y: btnY,
      width: 310,
      height: 48,
      label: 'HOW TO PLAY',
      onClick: () => this.scene.start(SCENE_KEYS.HOW_TO_PLAY),
    }).setDepth(12);
    btnY += gap - 4;

    new MetalButton(this, {
      x: btnX,
      y: btnY,
      width: 310,
      height: 48,
      label: 'SETTINGS',
      onClick: () => this.scene.start(SCENE_KEYS.SETTINGS),
    }).setDepth(12);
    btnY += gap - 4;

    new MetalButton(this, {
      x: btnX,
      y: btnY,
      width: 310,
      height: 48,
      label: 'HIGH SCORES',
      onClick: () => this.scene.start(SCENE_KEYS.HIGH_SCORES),
    }).setDepth(12);
  }

  private drawLightning(): void {
    this.lightningGfx.clear();
    this.lightningGfx.lineStyle(4, 0x6be6ff, 0.9);
    let x = Phaser.Math.Between(180, 1100);
    let y = 0;
    this.lightningGfx.beginPath();
    this.lightningGfx.moveTo(x, y);
    while (y < 420) {
      y += 55;
      x += Phaser.Math.Between(-45, 45);
      this.lightningGfx.lineTo(x, y);
    }
    this.lightningGfx.strokePath();
    this.time.delayedCall(120, () => this.lightningGfx.clear());
  }
}
