import Phaser from 'phaser';
import { GAME_WIDTH, SCENE_KEYS } from '../config/constants';
import { MetalButton } from '../ui/MetalButton';

export class HowToPlayScene extends Phaser.Scene {
  constructor() {
    super(SCENE_KEYS.HOW_TO_PLAY);
  }

  public create(): void {
    this.add.image(GAME_WIDTH / 2, 360, 'bg_title').setAlpha(0.35);
    this.add.rectangle(GAME_WIDTH / 2, 360, 1080, 580, 0x10121c, 0.92).setStrokeStyle(3, 0xffd147);

    this.add
      .text(GAME_WIDTH / 2, 115, 'HOW TO PLAY', {
        fontFamily: 'Impact, Arial Black, sans-serif',
        fontSize: '46px',
        color: '#ffd147',
        stroke: '#000000',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    const lines = [
      'CONTROLS (KEYBOARD / MOBILE):',
      '  Move Left / Right :  A / D  or  Arrow Keys  (Touch & drag left side)',
      '  Jump              :  W  or  Up Arrow        (JMP Button)',
      '  Attack Combo      :  J                      (ATK Button - tap 3x for Guitar Swing!)',
      '  Block             :  K                      (BLK Button - time it for Perfect Block!)',
      '  Special Attack    :  L                      (MTL Button when Metal Meter is 100%)',
      '  Pause             :  Escape                 (PAUSE Button)',
      '',
      'METAL METER & COMBOS:',
      '  • Tap Attack 3 times: Quick Punch -> Heavy Kick -> Knockback Guitar Swing.',
      '  • Build the Metal Meter by landing hits, finishing combos, and Perfect Blocking.',
      '  • Defeat all 5 bosses to unlock new guitar-powered Special Attacks!',
    ];

    this.add
      .text(145, 175, lines.join('\n'), {
        fontFamily: 'Consolas, monospace',
        fontSize: '21px',
        color: '#e6ebf5',
        lineSpacing: 10,
      });

    new MetalButton(this, {
      x: GAME_WIDTH / 2,
      y: 615,
      label: 'BACK TO MENU',
      primary: true,
      onClick: () => this.scene.start(SCENE_KEYS.MAIN_MENU),
    });
  }
}
