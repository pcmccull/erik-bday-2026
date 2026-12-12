import Phaser from 'phaser';
import { AudioManager } from '../audio/AudioManager';
import { GAME_WIDTH, SCENE_KEYS } from '../config/constants';
import { DIFFICULTIES } from '../data/difficultyData';
import { attachSpeakerSparks, drawSpeakerStack } from '../effects/SpeakerSparkEffect';
import { createNewCampaign, StorageManager } from '../progression/StorageManager';
import { MetalButton } from '../ui/MetalButton';

export class FinalVictoryScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.FINAL_VICTORY);
  }

  public create(): void {
    const storage = new StorageManager();
    const save = storage.load();
    const campaign = save.campaign;
    const audio = AudioManager.getInstance();
    audio.playMusic('final_victory');
    audio.playSfx('crowd_cheer');
    audio.announce('HAPPY BIRTHDAY ERIK! THE WORLD IS METAL AGAIN!');

    this.add.image(GAME_WIDTH / 2, 360, 'bg_final_victory').setDepth(0);

    // Fireworks
    if (!save.settings.reducedMotion) {
      this.time.addEvent({
        delay: 480,
        loop: true,
        callback: () => {
          const fx = Phaser.Math.Between(140, 1140);
          const fy = Phaser.Math.Between(80, 320);
          const color = Phaser.Utils.Array.GetRandom([0xffd147, 0xff3b30, 0x6be6ff, 0x39d353, 0xb84dff]);
          for (let i = 0; i < 10; i++) {
            const p = this.add.image(fx, fy, 'fx_spark').setTint(color).setDepth(4);
            const a = (i / 10) * Math.PI * 2;
            this.tweens.add({
              targets: p,
              x: fx + Math.cos(a) * 90,
              y: fy + Math.sin(a) * 90,
              alpha: 0,
              duration: 550,
              onComplete: () => p.destroy(),
            });
          }
        },
      });
    }

    // Speaker stacks flanking the stage
    const leftMainEmitters = drawSpeakerStack(this, 90, 415, 110, 270, {
      depth: 5,
      rows: 4,
      reducedMotion: save.settings.reducedMotion,
    }).map((p) => ({ ...p, directionX: 1 as const }));

    const leftInnerEmitters = drawSpeakerStack(this, 195, 445, 86, 210, {
      depth: 5,
      rows: 3,
      reducedMotion: save.settings.reducedMotion,
    }).map((p) => ({ ...p, directionX: 1 as const }));

    const rightMainEmitters = drawSpeakerStack(this, 1215, 415, 110, 270, {
      depth: 5,
      rows: 4,
      reducedMotion: save.settings.reducedMotion,
    }).map((p) => ({ ...p, directionX: -1 as const }));

    attachSpeakerSparks(this, [...leftMainEmitters, ...leftInnerEmitters, ...rightMainEmitters], {
      depth: 7,
      intervalMs: 220,
      reducedMotion: save.settings.reducedMotion,
      reducedFlash: save.settings.reducedFlash,
    });

    // Erik shredding front and center
    const erik = this.add.image(280, 440, 'erik_title').setScale(0.85).setDepth(6);
    if (!save.settings.reducedMotion) {
      this.tweens.add({
        targets: erik,
        y: 432,
        angle: { from: -2.5, to: 2.5 },
        duration: 380,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    this.add.rectangle(800, 330, 740, 460, 0x0c0e18, 0.88).setStrokeStyle(4, 0xffd147).setDepth(8);

    const birthdayHeadline = this.add
      .text(800, 148, 'HAPPY BIRTHDAY ERIK!', {
        fontFamily: 'Impact, Arial Black, sans-serif',
        fontSize: '46px',
        color: '#ffd147',
        stroke: '#000000',
        strokeThickness: 6,
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(10);

    if (!save.settings.reducedMotion) {
      this.tweens.add({
        targets: birthdayHeadline,
        scale: 1.05,
        duration: 700,
        yoyo: true,
        repeat: -1,
        ease: 'Sine.easeInOut',
      });
    }

    this.add
      .text(800, 204, 'THE WORLD IS METAL AGAIN. THANKS, ERIK.', {
        fontFamily: 'Impact, Arial Black, sans-serif',
        fontSize: '24px',
        color: '#6be6ff',
        stroke: '#000000',
        strokeThickness: 4,
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(10);

    const totalScore = campaign?.totalScore ?? 0;
    const bestCombo = campaign?.bestCombo ?? 0;
    const totalDamage = campaign?.totalDamageTaken ?? 0;
    const totalSec = Math.floor((campaign?.totalElapsedMs ?? 0) / 1000);
    const diffLabel = DIFFICULTIES[campaign?.difficulty ?? save.settings.difficulty].label;

    const stats = [
      `TOTAL SCORE        : ${totalScore}`,
      `DIFFICULTY         : ${diffLabel.toUpperCase()}`,
      `BEST COMBO         : ${bestCombo} HITS`,
      `TOTAL DAMAGE TAKEN : ${totalDamage}`,
      `TOTAL TIME         : ${totalSec}s`,
      '',
      'CREDITS: Built for Erik — One Man. One Guitar. Total Destruction.',
    ];

    this.add
      .text(470, 250, stats.join('\n'), {
        fontFamily: 'Consolas, monospace',
        fontSize: '20px',
        color: '#e6ebf5',
        lineSpacing: 10,
      })
      .setDepth(10);

    // Clear active campaign after completion
    storage.saveCampaign(null);

    new MetalButton(this, {
      x: 640,
      y: 615,
      width: 260,
      height: 54,
      label: 'REPLAY GAME',
      primary: true,
      onClick: () => {
        storage.saveCampaign(createNewCampaign(save.settings.difficulty));
        this.scene.start(SCENE_KEYS.LEVEL_INTRO, { levelNumber: 1 });
      },
    }).setDepth(12);

    new MetalButton(this, {
      x: 960,
      y: 615,
      width: 260,
      height: 54,
      label: 'MAIN MENU',
      onClick: () => this.scene.start(SCENE_KEYS.MAIN_MENU),
    }).setDepth(12);
  }
}
