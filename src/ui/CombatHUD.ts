import Phaser from 'phaser';
import { AudioManager } from '../audio/AudioManager';
import { GAME_WIDTH, METAL_METER_MAX, SAFE_AREA_TOP } from '../config/constants';
import { SPECIAL_ATTACKS, type SpecialId } from '../data/specialsData';
import { ensureCombatHudTextures, HUD_TEXTURES } from './CombatHudArt';

export class CombatHUD {
  private scene: Phaser.Scene;
  private playerPortrait!: Phaser.GameObjects.Image;
  private bossPortrait!: Phaser.GameObjects.Image;
  private playerDangerGlow!: Phaser.GameObjects.Rectangle;

  private playerHpBar!: Phaser.GameObjects.Image;
  private playerHpTrail!: Phaser.GameObjects.Rectangle;
  private playerHpText!: Phaser.GameObjects.Text;

  private enemyHpBar!: Phaser.GameObjects.Image;
  private enemyHpTrail!: Phaser.GameObjects.Rectangle;
  private enemyHpText!: Phaser.GameObjects.Text;

  private metalBar!: Phaser.GameObjects.Image;
  private metalGlow!: Phaser.GameObjects.Rectangle;
  private metalReadyContainer!: Phaser.GameObjects.Container;
  private specialLabel!: Phaser.GameObjects.Text;

  private comboContainer!: Phaser.GameObjects.Container;
  private comboText!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;
  private phaseText!: Phaser.GameObjects.Text;
  private phasePips: Phaser.GameObjects.Rectangle[] = [];
  private phasePipsMax = 0;

  private readonly hpWidth = 380;
  private readonly hpHeight = 20;
  private readonly metalWidth = 348;
  private readonly metalHeight = 12;

  private playerTrailRatio = 1;
  private enemyTrailRatio = 1;
  private playerTrailHoldMs = 0;
  private enemyTrailHoldMs = 0;
  private prevPlayerHp = -1;
  private prevEnemyHp = -1;
  private prevCombo = 0;
  private lastUpdateNow = 0;
  private isMetalReady = false;

  private readonly playerPortraitX = 64;
  private readonly bossPortraitX = GAME_WIDTH - 64;
  private readonly portraitY: number;

  constructor(
    scene: Phaser.Scene,
    params: {
      levelNumber: number;
      levelTitle: string;
      bossName: string;
      bossPortraitKey: string;
      selectedSpecial: SpecialId;
      onPause: () => void;
    }
  ) {
    this.scene = scene;
    ensureCombatHudTextures(scene);

    const topY = SAFE_AREA_TOP + 34;
    this.portraitY = topY + 12;

    // --- Erik Portrait & HP (Left) ---
    scene.add.image(this.playerPortraitX, this.portraitY, HUD_TEXTURES.PORTRAIT_BG).setDepth(70);
    this.playerDangerGlow = scene.add
      .rectangle(this.playerPortraitX, this.portraitY, 92, 92, 0xff2222, 0)
      .setDepth(70);
    this.playerPortrait = scene.add
      .image(this.playerPortraitX, this.portraitY, 'erik_portrait')
      .setDisplaySize(74, 74)
      .setDepth(71);
    scene.add
      .image(this.playerPortraitX, this.portraitY, HUD_TEXTURES.PORTRAIT_FRAME_PLAYER)
      .setDepth(72);

    scene.add
      .text(124, topY - 34, 'ERIK', {
        fontFamily: 'Impact, Arial Black, sans-serif',
        fontSize: '20px',
        color: '#ffd147',
        stroke: '#000000',
        strokeThickness: 4,
      })
      .setDepth(71);

    this.playerHpText = scene.add
      .text(500, topY - 28, '', {
        fontFamily: 'Arial Black, sans-serif',
        fontSize: '13px',
        color: '#d5dce8',
        stroke: '#000000',
        strokeThickness: 3,
      })
      .setOrigin(1, 0)
      .setDepth(71);

    scene.add
      .image(114, topY + 6, HUD_TEXTURES.HP_FRAME_LEFT)
      .setOrigin(0, 0.5)
      .setDepth(70);

    this.playerHpTrail = scene.add
      .rectangle(122, topY + 6, this.hpWidth, this.hpHeight, 0xfff0a6)
      .setOrigin(0, 0.5)
      .setDepth(71);

    this.playerHpBar = scene.add
      .image(122, topY + 6, HUD_TEXTURES.HP_FILL_PLAYER)
      .setOrigin(0, 0.5)
      .setDepth(72);

    // --- Metal Meter (Left, below HP) ---
    this.metalGlow = scene.add
      .rectangle(122, topY + 36, this.metalWidth, 22, 0xffd147, 0)
      .setOrigin(0, 0.5)
      .setDepth(69);

    scene.add
      .image(114, topY + 36, HUD_TEXTURES.METAL_FRAME)
      .setOrigin(0, 0.5)
      .setDepth(70);

    this.metalBar = scene.add
      .image(122, topY + 36, HUD_TEXTURES.METAL_FILL_CHARGING)
      .setOrigin(0, 0.5)
      .setDepth(71)
      .setCrop(0, 0, 0, this.metalHeight)
      .setVisible(false);

    this.specialLabel = scene.add
      .text(124, topY + 50, `⚡ METAL: ${SPECIAL_ATTACKS[params.selectedSpecial].shortName}`, {
        fontFamily: 'Arial Black, sans-serif',
        fontSize: '12px',
        color: '#b8c4dc',
        stroke: '#000000',
        strokeThickness: 3,
      })
      .setDepth(71);

    // --- Metal Ready Banner ---
    const readyBg = scene.add.image(0, 0, HUD_TEXTURES.READY_BANNER);
    const readyTxt = scene.add
      .text(0, 0, 'UNLEASH THE METAL! [L]', {
        fontFamily: 'Impact, Arial Black, sans-serif',
        fontSize: '22px',
        color: '#ffd147',
        stroke: '#000000',
        strokeThickness: 5,
      })
      .setOrigin(0.5);
    this.metalReadyContainer = scene.add
      .container(640, 134, [readyBg, readyTxt])
      .setDepth(75)
      .setVisible(false);

    // --- Center Stage Plaque, Timer & Pause ---
    scene.add.image(640, topY + 12, HUD_TEXTURES.CENTER_PLAQUE).setDepth(70);

    const levelHeader = scene.add
      .text(640, topY - 18, `LVL ${params.levelNumber}: ${params.levelTitle.toUpperCase()}`, {
        fontFamily: 'Impact, Arial Black, sans-serif',
        fontSize: '13px',
        color: '#dce4f2',
        stroke: '#000000',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(71);
    if (levelHeader.width > 212) {
      levelHeader.setScale(212 / levelHeader.width, 1);
    }

    this.timerText = scene.add
      .text(640, topY + 14, '00:00', {
        fontFamily: 'Impact, Arial Black, sans-serif',
        fontSize: '30px',
        color: '#ffffff',
        stroke: '#000000',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(71);

    const pauseBtn = scene.add
      .image(640, topY + 46, HUD_TEXTURES.PAUSE_BTN_IDLE)
      .setDepth(71)
      .setInteractive({ useHandCursor: true });
    const pauseTxt = scene.add
      .text(640, topY + 46, 'II PAUSE', {
        fontFamily: 'Arial Black, sans-serif',
        fontSize: '12px',
        color: '#ffffff',
        stroke: '#000000',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(72);

    pauseBtn.on('pointerover', () => {
      pauseBtn.setTexture(HUD_TEXTURES.PAUSE_BTN_HOVER);
    });
    pauseBtn.on('pointerout', () => {
      pauseBtn.setTexture(HUD_TEXTURES.PAUSE_BTN_IDLE);
      pauseBtn.setScale(1);
      pauseTxt.setScale(1);
    });
    pauseBtn.on('pointerdown', () => {
      AudioManager.getInstance().playSfx('ui_click');
      pauseBtn.setScale(0.95);
      pauseTxt.setScale(0.95);
    });
    pauseBtn.on('pointerup', () => {
      pauseBtn.setScale(1);
      pauseTxt.setScale(1);
      params.onPause();
    });

    // --- Boss Portrait & HP (Right) ---
    scene.add.image(this.bossPortraitX, this.portraitY, HUD_TEXTURES.PORTRAIT_BG).setDepth(70);
    this.bossPortrait = scene.add
      .image(this.bossPortraitX, this.portraitY, params.bossPortraitKey)
      .setDisplaySize(74, 74)
      .setDepth(71);
    scene.add
      .image(this.bossPortraitX, this.portraitY, HUD_TEXTURES.PORTRAIT_FRAME_BOSS)
      .setDepth(72);

    const bossLabel = scene.add
      .text(GAME_WIDTH - 124, topY - 34, params.bossName.toUpperCase(), {
        fontFamily: 'Impact, Arial Black, sans-serif',
        fontSize: '20px',
        color: '#ff6b57',
        stroke: '#000000',
        strokeThickness: 4,
      })
      .setOrigin(1, 0)
      .setDepth(71);
    if (bossLabel.width > 290) {
      bossLabel.setScale(290 / bossLabel.width, 1);
    }

    this.enemyHpText = scene.add
      .text(GAME_WIDTH - 500, topY - 28, '', {
        fontFamily: 'Arial Black, sans-serif',
        fontSize: '13px',
        color: '#d5dce8',
        stroke: '#000000',
        strokeThickness: 3,
      })
      .setOrigin(0, 0)
      .setDepth(71);

    scene.add
      .image(GAME_WIDTH - 114, topY + 6, HUD_TEXTURES.HP_FRAME_RIGHT)
      .setOrigin(1, 0.5)
      .setDepth(70);

    this.enemyHpTrail = scene.add
      .rectangle(GAME_WIDTH - 122, topY + 6, this.hpWidth, this.hpHeight, 0xffd147)
      .setOrigin(1, 0.5)
      .setDepth(71);

    this.enemyHpBar = scene.add
      .image(GAME_WIDTH - 122, topY + 6, HUD_TEXTURES.HP_FILL_BOSS)
      .setOrigin(1, 0.5)
      .setDepth(72);

    this.phaseText = scene.add
      .text(GAME_WIDTH - 124, topY + 30, '', {
        fontFamily: 'Arial Black, sans-serif',
        fontSize: '13px',
        color: '#ffd147',
        stroke: '#000000',
        strokeThickness: 3,
      })
      .setOrigin(1, 0)
      .setDepth(71);

    // --- Combo Counter ---
    const comboBg = scene.add.image(0, 0, HUD_TEXTURES.COMBO_BADGE).setOrigin(0, 0.5);
    this.comboText = scene.add
      .text(32, 0, '', {
        fontFamily: 'Impact, Arial Black, sans-serif',
        fontSize: '28px',
        color: '#ffd147',
        stroke: '#000000',
        strokeThickness: 6,
      })
      .setOrigin(0, 0.5);

    this.comboContainer = scene.add
      .container(36, 152, [comboBg, this.comboText])
      .setDepth(75)
      .setVisible(false);
  }

  private triggerPortraitRecoil(portrait: Phaser.GameObjects.Image, baseX: number): void {
    portrait.setTint(0xff6666);
    this.scene.time.delayedCall(110, () => {
      if (portrait.active) portrait.clearTint();
    });
    this.scene.tweens.killTweensOf(portrait);
    portrait.x = baseX;
    this.scene.tweens.add({
      targets: portrait,
      x: baseX - 3,
      duration: 38,
      yoyo: true,
      repeat: 2,
      onComplete: () => {
        portrait.x = baseX;
      },
    });
  }

  private ensurePhasePips(maxPhases: number): void {
    if (this.phasePipsMax === maxPhases) return;
    for (const pip of this.phasePips) {
      pip.destroy();
    }
    this.phasePips = [];
    this.phasePipsMax = maxPhases;

    if (maxPhases <= 1) return;
    const pipY = SAFE_AREA_TOP + 34 + 37;
    const rightStart = GAME_WIDTH - 228;
    for (let i = 0; i < maxPhases; i++) {
      const pip = this.scene.add
        .rectangle(rightStart - (maxPhases - 1 - i) * 18, pipY, 10, 10, 0xffd147)
        .setAngle(45)
        .setStrokeStyle(1.5, 0x08090e)
        .setDepth(71);
      this.phasePips.push(pip);
    }
  }

  public update(params: {
    playerHp: number;
    playerMaxHp: number;
    enemyHp: number;
    enemyMaxHp: number;
    metalMeter: number;
    combo: number;
    elapsedMs: number;
    bossPhase: number;
    bossMaxPhases: number;
  }): void {
    const now = this.scene.time.now;
    const dtMs = this.lastUpdateNow > 0 ? Math.min(50, Math.max(0, now - this.lastUpdateNow)) : 16;
    this.lastUpdateNow = now;
    const dtSec = dtMs / 1000;

    const pRatio = Math.max(0, Math.min(1, params.playerHp / params.playerMaxHp));
    const eRatio = Math.max(0, Math.min(1, params.enemyHp / params.enemyMaxHp));
    const mRatio = Math.max(0, Math.min(1, params.metalMeter / METAL_METER_MAX));

    // Hit recoil on damage
    if (this.prevPlayerHp >= 0 && params.playerHp < this.prevPlayerHp) {
      this.playerTrailHoldMs = 160;
      this.triggerPortraitRecoil(this.playerPortrait, this.playerPortraitX);
    }
    if (this.prevEnemyHp >= 0 && params.enemyHp < this.prevEnemyHp) {
      this.enemyTrailHoldMs = 160;
      this.triggerPortraitRecoil(this.bossPortrait, this.bossPortraitX);
    }
    this.prevPlayerHp = params.playerHp;
    this.prevEnemyHp = params.enemyHp;

    // Delayed damage trails
    if (this.playerTrailRatio < pRatio) {
      this.playerTrailRatio = pRatio;
    } else if (this.playerTrailHoldMs > 0) {
      this.playerTrailHoldMs -= dtMs;
    } else {
      this.playerTrailRatio = Math.max(pRatio, this.playerTrailRatio - 0.85 * dtSec);
    }
    this.playerHpTrail.width = this.hpWidth * this.playerTrailRatio;
    this.playerHpTrail.setVisible(this.playerTrailRatio > 0);

    if (this.enemyTrailRatio < eRatio) {
      this.enemyTrailRatio = eRatio;
    } else if (this.enemyTrailHoldMs > 0) {
      this.enemyTrailHoldMs -= dtMs;
    } else {
      this.enemyTrailRatio = Math.max(eRatio, this.enemyTrailRatio - 0.85 * dtSec);
    }
    this.enemyHpTrail.width = this.hpWidth * this.enemyTrailRatio;
    this.enemyHpTrail.setVisible(this.enemyTrailRatio > 0);

    // HP Bar crops & numeric readouts
    const pCropW = Math.round(this.hpWidth * pRatio);
    this.playerHpBar.setVisible(pCropW > 0);
    if (pCropW > 0) {
      this.playerHpBar.setCrop(0, 0, pCropW, this.hpHeight);
    }
    this.playerHpText.setText(`${Math.max(0, Math.ceil(params.playerHp))}/${params.playerMaxHp}`);

    const eCropW = Math.round(this.hpWidth * eRatio);
    this.enemyHpBar.setVisible(eCropW > 0);
    if (eCropW > 0) {
      this.enemyHpBar.setCrop(this.hpWidth - eCropW, 0, eCropW, this.hpHeight);
    }
    this.enemyHpText.setText(`${Math.max(0, Math.ceil(params.enemyHp))}/${params.enemyMaxHp}`);

    // Low-HP danger pulse
    if (pRatio > 0 && pRatio <= 0.25) {
      this.playerDangerGlow.setAlpha(0.25 + Math.sin(now * 0.012) * 0.2);
    } else {
      this.playerDangerGlow.setAlpha(0);
    }

    // Metal Meter
    const mCropW = Math.round(this.metalWidth * mRatio);
    this.metalBar.setVisible(mCropW > 0);
    if (mCropW > 0) {
      this.metalBar.setCrop(0, 0, mCropW, this.metalHeight);
    }

    if (mRatio >= 1) {
      if (!this.isMetalReady) {
        this.isMetalReady = true;
        this.metalBar.setTexture(HUD_TEXTURES.METAL_FILL_READY);
      }
      this.metalGlow.setAlpha(0.28 + Math.sin(now * 0.015) * 0.16);
      this.metalReadyContainer.setVisible(true);
      this.metalReadyContainer.setScale(1 + Math.sin(now * 0.01) * 0.04);
      this.specialLabel.setColor('#ffd147');
    } else {
      if (this.isMetalReady) {
        this.isMetalReady = false;
        this.metalBar.setTexture(HUD_TEXTURES.METAL_FILL_CHARGING);
      }
      this.metalGlow.setAlpha(0);
      this.metalReadyContainer.setVisible(false);
      this.specialLabel.setColor('#b8c4dc');
    }

    // Combo Counter
    if (params.combo >= 2) {
      this.comboContainer.setVisible(true);
      this.comboText.setText(`${params.combo} HIT COMBO!`);
      const color =
        params.combo >= 10 ? '#ff3855' : params.combo >= 5 ? '#ff7a1a' : '#ffd147';
      this.comboText.setColor(color);
      if (params.combo > this.prevCombo) {
        this.scene.tweens.killTweensOf(this.comboContainer);
        this.comboContainer.setScale(1.28);
        this.scene.tweens.add({
          targets: this.comboContainer,
          scale: 1,
          duration: 140,
          ease: 'Back.easeOut',
        });
      }
    } else {
      this.comboContainer.setVisible(false);
    }
    this.prevCombo = params.combo;

    // Timer
    const totalSec = Math.floor(params.elapsedMs / 1000);
    const mm = String(Math.floor(totalSec / 60)).padStart(2, '0');
    const ss = String(totalSec % 60).padStart(2, '0');
    this.timerText.setText(`${mm}:${ss}`);

    // Boss phases
    this.ensurePhasePips(params.bossMaxPhases);
    if (params.bossMaxPhases > 1) {
      this.phaseText.setText(`PHASE ${params.bossPhase}/${params.bossMaxPhases}`);
      const remaining = params.bossMaxPhases - params.bossPhase + 1;
      for (let i = 0; i < this.phasePips.length; i++) {
        this.phasePips[i].setFillStyle(i < remaining ? 0xffd147 : 0x252a38);
      }
    }
  }
}
