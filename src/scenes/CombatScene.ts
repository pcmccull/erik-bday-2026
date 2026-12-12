import Phaser from 'phaser';
import { SpecialExecutor } from '../abilities/SpecialExecutor';
import { EnemyFSM } from '../ai/EnemyFSM';
import { AudioManager } from '../audio/AudioManager';
import { CombatEngine } from '../combat/CombatEngine';
import { calculateLevelScore } from '../combat/ScoreCalculator';
import {
  GAME_WIDTH,
  GROUND_Y,
  SCENE_KEYS,
} from '../config/constants';
import { DIFFICULTIES } from '../data/difficultyData';
import { ENEMIES, type EnemyMoveConfig } from '../data/enemiesData';
import { getLevelConfig } from '../data/levelsData';
import { ArenaEnvironment } from '../effects/ArenaEnvironment';
import { EffectsManager } from '../effects/EffectsManager';
import { ProjectileManager } from '../entities/Projectile';
import { InputManager } from '../input/InputManager';
import { createNewCampaign, StorageManager } from '../progression/StorageManager';
import { CombatHUD } from '../ui/CombatHUD';
import { MobileControls } from '../ui/MobileControls';

export class CombatScene extends Phaser.Scene {
  private levelNumber = 1;
  private combat!: CombatEngine;
  private enemyFsm!: EnemyFSM;
  private projectiles!: ProjectileManager;
  private environment!: ArenaEnvironment;
  private effects!: EffectsManager;
  private hud!: CombatHUD;
  private mobileControls!: MobileControls;
  private inputMgr!: InputManager;

  private playerSprite!: Phaser.GameObjects.Sprite;
  private enemySprite!: Phaser.GameObjects.Sprite;
  private shieldAura!: Phaser.GameObjects.Ellipse;
  private telegraphRing!: Phaser.GameObjects.Ellipse;

  private hitStopMs = 0;
  private transitionScheduled = false;
  private lastPlayerAnim = '';
  private lastEnemyAnim = '';

  constructor() {
    super(SCENE_KEYS.COMBAT);
  }

  public init(data?: { levelNumber?: number }): void {
    this.levelNumber = data?.levelNumber ?? 1;
    this.hitStopMs = 0;
    this.transitionScheduled = false;
    this.lastPlayerAnim = '';
    this.lastEnemyAnim = '';
  }

  public create(): void {
    const storage = new StorageManager();
    const save = storage.load();
    const campaign = save.campaign ?? createNewCampaign(save.settings.difficulty);
    if (!save.campaign) storage.saveCampaign(campaign);

    const level = getLevelConfig(this.levelNumber);
    const boss = ENEMIES[level.bossId];
    const audio = AudioManager.getInstance();
    audio.playMusic(level.musicTrack);

    this.environment = new ArenaEnvironment(this, level, save.settings.reducedMotion);
    this.effects = new EffectsManager(this, save.settings);
    this.projectiles = new ProjectileManager(this);
    this.inputMgr = new InputManager();

    this.enemyFsm = new EnemyFSM(boss, save.settings.difficulty);
    this.combat = new CombatEngine({
      enemyMaxHp: this.enemyFsm.maxHp,
      enemyX: this.enemyFsm.x,
      enemyHurtboxWidth: boss.hurtboxWidth,
      enemyHurtboxHeight: boss.hurtboxHeight,
      selectedSpecial: campaign.selectedSpecial,
    });

    // Fighters
    this.playerSprite = this.add
      .sprite(this.combat.player.x, GROUND_Y, 'erik_sheet', 0)
      .setOrigin(0.5, 1)
      .setScale(1.85)
      .setDepth(25);
    this.playerSprite.play('erik_idle');

    this.enemySprite = this.add
      .sprite(this.enemyFsm.x, GROUND_Y, `${boss.id}_sheet`, 0)
      .setOrigin(0.5, 1)
      .setScale(boss.displayScale)
      .setFlipX(true)
      .setDepth(24);
    this.enemySprite.play(`${boss.id}_idle`);

    this.shieldAura = this.add
      .ellipse(this.enemyFsm.x, GROUND_Y - 88, 120, 170, 0x6be6ff, 0.25)
      .setStrokeStyle(3, 0x6be6ff)
      .setDepth(26)
      .setVisible(false);

    this.telegraphRing = this.add
      .ellipse(this.enemyFsm.x, GROUND_Y - 12, 110, 26, 0xff3b30, 0)
      .setStrokeStyle(3, 0xffd147)
      .setDepth(20)
      .setVisible(false);

    // HUD
    this.hud = new CombatHUD(this, {
      levelNumber: level.levelNumber,
      levelTitle: level.title,
      bossName: boss.name,
      bossPortraitKey: `${boss.id}_portrait`,
      selectedSpecial: campaign.selectedSpecial,
      onPause: () => this.pauseGame(),
    });

    // Mobile controls
    const isTouchDevice = this.sys.game.device.input.touch;
    const showTouch =
      save.settings.touchControlsMode === 'always' ||
      (save.settings.touchControlsMode === 'auto' && isTouchDevice);
    this.mobileControls = new MobileControls(this, this.inputMgr, showTouch);

    this.bindKeyboard();

    // Dev-only deterministic test API (stripped from production builds)
    if (import.meta.env.DEV) {
      const w = window as unknown as Record<string, unknown>;
      w.__ERIK_TEST_API__ = {
        getState: () => ({
          levelNumber: this.levelNumber,
          playerX: this.combat.player.x,
          playerHp: this.combat.player.hp,
          enemyHp: this.combat.enemyHp,
          metalMeter: this.combat.metalMeter,
          outcome: this.combat.getOutcome(),
          mobileBounds: this.mobileControls.getBoundsList(),
        }),
        forceVictory: () => {
          this.combat.enemyHp = 0;
          this.enemyFsm.hp = 0;
          this.enemyFsm.state = 'defeated';
        },
        forceDefeat: () => {
          this.combat.player.hp = 0;
        },
        fillMetalMeter: () => {
          this.combat.metalMeter = 100;
        },
      };
    }

    this.events.once('shutdown', () => {
      this.inputMgr.resetAll();
      if (import.meta.env.DEV) {
        const w = window as unknown as Record<string, unknown>;
        delete w.__ERIK_TEST_API__;
      }
    });
  }

  private bindKeyboard(): void {
    const kb = this.input.keyboard;
    if (!kb) return;

    const bind = (code: string, action: Parameters<InputManager['setKey']>[0]) => {
      kb.on(`keydown-${code}`, () => {
        AudioManager.getInstance().unlock();
        this.inputMgr.setKey(action, true);
      });
      kb.on(`keyup-${code}`, () => this.inputMgr.setKey(action, false));
    };

    bind('A', 'left');
    bind('LEFT', 'left');
    bind('D', 'right');
    bind('RIGHT', 'right');
    bind('W', 'jump');
    bind('UP', 'jump');
    bind('J', 'attack');
    bind('K', 'block');
    bind('L', 'special');
    bind('SHIFT', 'dodge');

    kb.on('keydown-ESC', () => this.pauseGame());
  }

  private pauseGame(): void {
    if (this.transitionScheduled) return;
    this.scene.pause();
    this.scene.launch(SCENE_KEYS.PAUSE, { levelNumber: this.levelNumber });
  }

  public update(_time: number, delta: number): void {
    const dtMs = Math.min(34, delta);

    if (this.hitStopMs > 0) {
      this.hitStopMs -= dtMs;
      return;
    }

    if (this.transitionScheduled) return;

    // Sync enemy state into CombatEngine
    this.combat.enemyX = this.enemyFsm.x;
    this.combat.enemyY = this.enemyFsm.y;
    this.combat.enemyFacing = this.enemyFsm.facing;
    this.combat.enemyBlocking = this.enemyFsm.isBlocking;
    this.combat.enemyInvulnerableMs = this.enemyFsm.invulnerableMs;

    const inputState = this.inputMgr.poll();
    const stepRes = this.combat.step(dtMs, inputState);

    if (stepRes.metalJustCharged) {
      AudioManager.getInstance().playSfx('metal_full');
      AudioManager.getInstance().announce('METAL POWER!');
      this.effects.flashScreen(0xffd147, 110);
    }

    if (stepRes.specialActivated) {
      SpecialExecutor.triggerVisuals(
        this,
        this.effects,
        stepRes.specialActivated,
        this.combat.player.x,
        this.combat.player.y,
        this.combat.player.facing,
        this.enemyFsm.x
      );
    }

    // Apply player hits to EnemyFSM
    for (const hit of stepRes.hits) {
      if (hit.attacker === 'player') {
        const sfxMap: Record<string, 'punch' | 'kick' | 'guitar_swing'> = {
          punch: 'punch',
          kick: 'kick',
          guitar_swing: 'guitar_swing',
          jump_attack: 'kick',
        };
        if (sfxMap[hit.attackId]) {
          AudioManager.getInstance().playSfx(sfxMap[hit.attackId]);
        }
        if (hit.attackId === 'guitar_swing') {
          this.effects.spawnGuitarTrail(
            this.combat.player.x,
            this.combat.player.y,
            this.combat.player.facing
          );
        }

        this.effects.spawnHitSparks(hit.x, hit.y, hit.isCrit ? 0xffd147 : 0xff7a1a, hit.isCrit ? 14 : 8);
        this.effects.spawnDamageNumber(hit.x, hit.y, hit.damage, {
          isCrit: hit.isCrit,
          blocked: hit.blocked,
        });
        this.effects.checkComboCallout(hit.comboCount);
        this.effects.cameraShake(hit.hitStopMs + 40, hit.isCrit ? 0.011 : 0.005);
        this.hitStopMs = hit.hitStopMs;

        const fsmEvents = this.enemyFsm.takeHit({
          damage: hit.damage,
          knockbackX: hit.knockbackX,
          knockbackY: hit.knockbackY,
          causesKnockdown: hit.attackId === 'guitar_swing' || hit.attackId === 'tornado_of_souls',
          stunMs: hit.attackId === 'rust_in_peace' ? 1300 : undefined,
        });

        for (const ev of fsmEvents) {
          if (ev.type === 'phase_change') {
            this.combat.addMetalMeter(25);
            this.effects.showCallout(`PHASE ${ev.phase}!`, '#ff3b30');
            this.effects.flashScreen(0xff2244, 140);
          }
        }
        // Keep CombatEngine enemyHp aligned with EnemyFSM (accounts for shield reduction)
        this.combat.enemyHp = this.enemyFsm.hp;
      }
    }

    // Step EnemyFSM
    const playerAttacking =
      this.combat.player.state === 'punch' ||
      this.combat.player.state === 'kick' ||
      this.combat.player.state === 'guitar_swing' ||
      this.combat.player.state === 'jump_attack';

    const enemyEvents = this.enemyFsm.step(dtMs, this.combat.player.x, playerAttacking);
    for (const ev of enemyEvents) {
      if (ev.type === 'telegraph_start' && ev.move) {
        this.telegraphRing.setVisible(true);
        this.telegraphRing.setStrokeStyle(3, ev.move.telegraphColor);
      } else if (ev.type === 'attack_execute' && ev.move) {
        this.telegraphRing.setVisible(false);
        this.executeEnemyMove(ev.move);
      } else if (ev.type === 'overheat_start') {
        this.effects.showCallout('OVERHEATING! ATTACK!', '#6be6ff');
      } else if (ev.type === 'teleport') {
        this.effects.spawnHitSparks(ev.x ?? this.enemyFsm.x, GROUND_Y - 80, 0x39d353, 12);
      }
    }

    if (this.enemyFsm.state !== 'anticipation') {
      this.telegraphRing.setVisible(false);
    } else {
      this.telegraphRing.setPosition(this.enemyFsm.x, GROUND_Y - 12);
    }

    // Projectiles
    this.projectiles.update(dtMs / 1000, this.combat.getPlayerHurtbox(), (proj) => {
      this.applyEnemyHitToPlayer(proj.damage, proj.knockbackX, proj.knockbackY, proj.attackId);
    });

    // Sync Sprites & Animations
    this.syncSprites();
    this.environment.update(dtMs, this.combat.player.x - GAME_WIDTH / 2);

    this.hud.update({
      playerHp: this.combat.player.hp,
      playerMaxHp: this.combat.player.maxHp,
      enemyHp: this.combat.enemyHp,
      enemyMaxHp: this.combat.enemyMaxHp,
      metalMeter: this.combat.metalMeter,
      combo: this.combat.stats.currentCombo,
      elapsedMs: this.combat.stats.elapsedMs,
      bossPhase: this.enemyFsm.phase,
      bossMaxPhases: this.enemyFsm.config.phases,
    });
    this.mobileControls.setSpecialProgress(this.combat.metalMeter / 100);

    // Check Victory / Defeat
    if (this.combat.enemyHp <= 0) {
      this.handleVictory();
    } else if (this.combat.player.hp <= 0) {
      this.handleDefeat();
    }
  }

  private executeEnemyMove(move: EnemyMoveConfig): void {
    const diff = DIFFICULTIES[this.enemyFsm.difficulty];
    const dmg = Math.max(1, Math.round(move.damage * diff.enemyDamageMultiplier));
    const dist = Math.abs(this.combat.player.x - this.enemyFsm.x);

    switch (move.kind) {
      case 'melee':
      case 'charge':
      case 'teleport_strike': {
        if (dist <= move.range + 22 && Math.abs(this.combat.player.y - GROUND_Y) < 95) {
          this.applyEnemyHitToPlayer(
            dmg,
            move.knockbackX * this.enemyFsm.facing,
            move.knockbackY,
            move.id
          );
        }
        break;
      }

      case 'ground_slam': {
        this.effects.cameraShake(220, 0.012);
        this.effects.spawnHitSparks(this.enemyFsm.x, GROUND_Y - 10, move.telegraphColor, 14);
        if (dist <= move.range && Math.abs(this.combat.player.y - GROUND_Y) < 60) {
          this.applyEnemyHitToPlayer(
            dmg,
            move.knockbackX * this.enemyFsm.facing,
            move.knockbackY,
            move.id
          );
        }
        break;
      }

      case 'projectile': {
        const count = move.projectileCount ?? 1;
        const tex =
          this.enemyFsm.config.id === 'overlord'
            ? 'fx_paperwork'
            : this.enemyFsm.config.id === 'reaper'
              ? 'fx_toxic_orb'
              : 'fx_energy_blast';
        for (let i = 0; i < count; i++) {
          this.projectiles.spawn({
            textureKey: tex,
            x: this.enemyFsm.x + this.enemyFsm.facing * 50,
            y: GROUND_Y - 95 - i * 28,
            vx: (move.projectileSpeed ?? 480) * this.enemyFsm.facing,
            damage: dmg,
            knockbackX: move.knockbackX * this.enemyFsm.facing,
            knockbackY: move.knockbackY,
            attackId: move.id,
          });
        }
        break;
      }

      case 'laser_sweep': {
        AudioManager.getInstance().playSfx('laser');
        const beam = this.add
          .rectangle(
            this.enemyFsm.x + this.enemyFsm.facing * 290,
            GROUND_Y - 95,
            560,
            22,
            move.telegraphColor,
            0.85
          )
          .setDepth(45);
        this.tweens.add({
          targets: beam,
          alpha: 0,
          scaleY: 0.2,
          duration: 240,
          onComplete: () => beam.destroy(),
        });
        if (dist <= move.range && Math.abs(this.combat.player.y - GROUND_Y) < 95) {
          this.applyEnemyHitToPlayer(
            dmg,
            move.knockbackX * this.enemyFsm.facing,
            move.knockbackY,
            move.id
          );
        }
        break;
      }

      case 'energy_pillars': {
        AudioManager.getInstance().playSfx('explosion');
        const targetX = this.combat.player.x;
        const pillar = this.add
          .rectangle(targetX, GROUND_Y - 220, 76, 440, 0xffd147, 0.7)
          .setDepth(45);
        this.tweens.add({
          targets: pillar,
          alpha: 0,
          duration: 360,
          onComplete: () => pillar.destroy(),
        });
        if (Math.abs(this.combat.player.x - targetX) < 62) {
          this.applyEnemyHitToPlayer(
            dmg,
            move.knockbackX * this.enemyFsm.facing,
            move.knockbackY,
            move.id
          );
        }
        break;
      }
    }
  }

  private applyEnemyHitToPlayer(
    damage: number,
    knockbackX: number,
    knockbackY: number,
    attackId: string
  ): void {
    const hit = this.combat.applyDamageToPlayer({
      damage,
      knockbackX,
      knockbackY,
      attackId,
    });
    if (!hit) return;

    if (hit.perfectBlock) {
      AudioManager.getInstance().playSfx('perfect_block');
      this.effects.spawnHitSparks(hit.x, hit.y, 0x6be6ff, 14);
      this.effects.spawnDamageNumber(hit.x, hit.y, 0, { perfectBlock: true });
    } else if (hit.blocked) {
      AudioManager.getInstance().playSfx('block');
      this.effects.spawnHitSparks(hit.x, hit.y, 0x8e97b2, 6);
      this.effects.spawnDamageNumber(hit.x, hit.y, hit.damage, { blocked: true });
    } else {
      AudioManager.getInstance().playSfx('hurt');
      this.effects.spawnHitSparks(hit.x, hit.y, 0xff3b30, 10);
      this.effects.spawnDamageNumber(hit.x, hit.y, hit.damage);
      this.effects.cameraShake(160, 0.009);
    }
  }

  private syncSprites(): void {
    this.playerSprite.setPosition(this.combat.player.x, this.combat.player.y);
    this.playerSprite.setFlipX(this.combat.player.facing < 0);
    this.playerSprite.setAlpha(
      this.combat.player.invulnerableMs > 0 && Math.floor(this.time.now / 60) % 2 === 0 ? 0.55 : 1
    );

    const desiredPlayerAnim = `erik_${this.combat.player.state}`;
    if (desiredPlayerAnim !== this.lastPlayerAnim && this.anims.exists(desiredPlayerAnim)) {
      this.lastPlayerAnim = desiredPlayerAnim;
      this.playerSprite.play(desiredPlayerAnim, true);
    }

    this.enemySprite.setPosition(this.enemyFsm.x, this.enemyFsm.y);
    this.enemySprite.setFlipX(this.enemyFsm.facing < 0);
    this.shieldAura.setPosition(this.enemyFsm.x, this.enemyFsm.y - 88);
    this.shieldAura.setVisible(this.enemyFsm.hasShield);

    const bossId = this.enemyFsm.config.id;
    const desiredEnemyAnim = `${bossId}_${this.enemyFsm.state}`;
    if (desiredEnemyAnim !== this.lastEnemyAnim && this.anims.exists(desiredEnemyAnim)) {
      this.lastEnemyAnim = desiredEnemyAnim;
      this.enemySprite.play(desiredEnemyAnim, true);
    }
  }

  private handleVictory(): void {
    this.transitionScheduled = true;
    this.enemyFsm.state = 'defeated';
    this.combat.player.state = 'victory';
    this.syncSprites();
    this.effects.showCallout('TOTAL DESTRUCTION!', '#ffd147');
    AudioManager.getInstance().announce('TOTAL DESTRUCTION!');

    const storage = new StorageManager();
    const save = storage.load();
    const campaign = save.campaign ?? createNewCampaign(save.settings.difficulty);
    const level = getLevelConfig(this.levelNumber);

    const breakdown = calculateLevelScore({
      stats: this.combat.stats,
      remainingHp: this.combat.player.hp,
      difficulty: campaign.difficulty,
      levelNumber: this.levelNumber,
    });

    campaign.totalScore += breakdown.totalLevelScore;
    campaign.totalElapsedMs += this.combat.stats.elapsedMs;
    campaign.totalDamageTaken += this.combat.stats.damageTaken;
    campaign.bestCombo = Math.max(campaign.bestCombo, this.combat.stats.maxCombo);

    if (
      level.unlockedSpecialAfterWin &&
      !campaign.unlockedSpecials.includes(level.unlockedSpecialAfterWin)
    ) {
      campaign.unlockedSpecials.push(level.unlockedSpecialAfterWin);
    }
    campaign.currentLevel = Math.min(5, this.levelNumber + 1);

    storage.saveCampaign(campaign);
    storage.unlockAchievements(breakdown.newlyEarnedAchievements);
    if (this.levelNumber === 5) {
      storage.recordHighScore({
        score: campaign.totalScore,
        difficulty: campaign.difficulty,
        levelsCleared: 5,
        dateIso: new Date().toISOString(),
      });
    }

    this.time.delayedCall(950, () => {
      this.scene.start(SCENE_KEYS.VICTORY, {
        levelNumber: this.levelNumber,
        scoreBreakdown: breakdown,
        maxCombo: this.combat.stats.maxCombo,
        damageTaken: this.combat.stats.damageTaken,
        elapsedMs: this.combat.stats.elapsedMs,
        unlockedSpecial: level.unlockedSpecialAfterWin,
        totalCampaignScore: campaign.totalScore,
      });
    });
  }

  private handleDefeat(): void {
    this.transitionScheduled = true;
    this.combat.player.state = 'defeat';
    this.syncSprites();
    this.effects.showCallout('NOT METAL ENOUGH!', '#ff3b30');
    this.time.delayedCall(950, () => {
      this.scene.start(SCENE_KEYS.DEFEAT, { levelNumber: this.levelNumber });
    });
  }
}
