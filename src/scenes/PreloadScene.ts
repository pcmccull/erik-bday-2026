import Phaser from 'phaser';
import { registerAllAnimations } from '../animation/AnimationRegistry';
import { GAME_WIDTH, SCENE_KEYS } from '../config/constants';

export class PreloadScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.PRELOAD);
  }

  public preload(): void {
    // In-canvas loading bar
    this.add
      .text(GAME_WIDTH / 2, 280, "LOADING ERIK'S SYMPHONY...", {
        fontFamily: 'Impact, Arial Black, sans-serif',
        fontSize: '36px',
        color: '#ffd147',
      })
      .setOrigin(0.5);

    this.add.rectangle(GAME_WIDTH / 2, 360, 520, 28, 0x181a24).setStrokeStyle(3, 0xe63926);
    const bar = this.add.rectangle(GAME_WIDTH / 2 - 254, 360, 0, 20, 0xff7a1a).setOrigin(0, 0.5);

    this.load.on('progress', (p: number) => {
      bar.width = 508 * p;
    });

    // Erik
    this.load.image('erik_portrait', 'assets/characters/erik_portrait.png');
    this.load.image('erik_title', 'assets/characters/erik_title.png');
    this.load.spritesheet('erik_sheet', 'assets/characters/erik_sheet.png', {
      frameWidth: 128,
      frameHeight: 128,
    });

    // Bosses
    this.load.image('bouncer_portrait', 'assets/enemies/bouncer_portrait.png');
    this.load.spritesheet('bouncer_sheet', 'assets/enemies/bouncer_sheet.png', {
      frameWidth: 128,
      frameHeight: 128,
    });

    this.load.image('overlord_portrait', 'assets/enemies/overlord_portrait.png');
    this.load.spritesheet('overlord_sheet', 'assets/enemies/overlord_sheet.png', {
      frameWidth: 128,
      frameHeight: 128,
    });

    this.load.image('reaper_portrait', 'assets/enemies/reaper_portrait.png');
    this.load.spritesheet('reaper_sheet', 'assets/enemies/reaper_sheet.png', {
      frameWidth: 128,
      frameHeight: 128,
    });

    this.load.image('doomsday_portrait', 'assets/enemies/doomsday_portrait.png');
    this.load.spritesheet('doomsday_sheet', 'assets/enemies/doomsday_sheet.png', {
      frameWidth: 160,
      frameHeight: 160,
    });

    this.load.image('tyrant_portrait', 'assets/enemies/tyrant_portrait.png');
    this.load.spritesheet('tyrant_sheet', 'assets/enemies/tyrant_sheet.png', {
      frameWidth: 160,
      frameHeight: 160,
    });

    // Backgrounds
    this.load.image('bg_title', 'assets/backgrounds/bg_title.png');
    this.load.image('bg_level1_alley', 'assets/backgrounds/bg_level1_alley.png');
    this.load.image('bg_level2_city', 'assets/backgrounds/bg_level2_city.png');
    this.load.image('bg_level3_toxic', 'assets/backgrounds/bg_level3_toxic.png');
    this.load.image('bg_level4_fortress', 'assets/backgrounds/bg_level4_fortress.png');
    this.load.image('bg_level5_stage', 'assets/backgrounds/bg_level5_stage.png');
    this.load.image('bg_final_victory', 'assets/backgrounds/bg_final_victory.png');

    // UI & VFX
    this.load.image('title_logo', 'assets/ui/title_logo.png');
    this.load.image('fx_spark', 'assets/effects/fx_spark.png');
    this.load.image('fx_flame', 'assets/effects/fx_flame.png');
    this.load.image('fx_toxic_orb', 'assets/effects/fx_toxic_orb.png');
    this.load.image('fx_soundwave', 'assets/effects/fx_soundwave.png');
    this.load.image('fx_paperwork', 'assets/effects/fx_paperwork.png');
    this.load.image('fx_energy_blast', 'assets/effects/fx_energy_blast.png');
  }

  public create(): void {
    registerAllAnimations(this.anims);
    this.scene.start(SCENE_KEYS.MAIN_MENU);
  }
}
