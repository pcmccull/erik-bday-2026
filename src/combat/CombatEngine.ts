import {
  ARENA_LEFT,
  ARENA_RIGHT,
  GRAVITY,
  GROUND_Y,
  JUMP_VELOCITY,
  METAL_METER_MAX,
  PLAYER_MAX_HP,
} from '../config/constants';
import { COMBAT_CONFIG, type AttackSpec, type AttackType } from '../data/combatConfig';
import { SPECIAL_ATTACKS, type SpecialId } from '../data/specialsData';

export interface Rect {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface CombatInputState {
  left: boolean;
  right: boolean;
  jumpJustPressed: boolean;
  attackJustPressed: boolean;
  blockHeld: boolean;
  blockJustPressed: boolean;
  dodgeJustPressed: boolean;
  specialJustPressed: boolean;
}

export type PlayerActionState =
  | 'idle'
  | 'walk'
  | 'run'
  | 'jump'
  | 'land'
  | 'punch'
  | 'kick'
  | 'guitar_swing'
  | 'jump_attack'
  | 'block'
  | 'dodge'
  | 'hurt'
  | 'knockback'
  | 'fall'
  | 'getup'
  | 'special'
  | 'victory'
  | 'defeat';

export interface FighterSnapshot {
  x: number;
  y: number;
  vx: number;
  vy: number;
  facing: 1 | -1;
  hp: number;
  maxHp: number;
  grounded: boolean;
  state: PlayerActionState;
  invulnerableMs: number;
  hitStunMs: number;
  isBlocking: boolean;
}

export interface CombatHitEvent {
  attacker: 'player' | 'enemy';
  attackId: string;
  damage: number;
  isCrit: boolean;
  blocked: boolean;
  perfectBlock: boolean;
  knockbackX: number;
  knockbackY: number;
  hitStopMs: number;
  x: number;
  y: number;
  comboCount: number;
  finishedWithSpecial: boolean;
}

export interface CombatStats {
  hitsLanded: number;
  maxCombo: number;
  currentCombo: number;
  perfectBlocks: number;
  consecutiveBlocks: number;
  maxConsecutiveBlocks: number;
  specialsUsed: number;
  damageTaken: number;
  elapsedMs: number;
  finishedWithSpecial: boolean;
}

export interface CombatStepResult {
  hits: CombatHitEvent[];
  playerLanded: boolean;
  specialActivated: SpecialId | null;
  metalJustCharged: boolean;
  outcome: 'ongoing' | 'victory' | 'defeat';
}

export class CombatEngine {
  public player: FighterSnapshot;
  public enemyHp: number;
  public enemyMaxHp: number;
  public enemyX: number;
  public enemyY: number;
  public enemyFacing: 1 | -1 = -1;
  public enemyHurtboxWidth: number;
  public enemyHurtboxHeight: number;
  public enemyBlocking = false;
  public enemyInvulnerableMs = 0;

  public metalMeter = 0;
  public selectedSpecial: SpecialId = 'symphony_of_destruction';
  public stats: CombatStats;

  private rng: () => number;
  private comboStep = 0; // 0 = next punch, 1 = next kick, 2 = next guitar_swing
  private comboResetTimerMs = 0;
  private bufferedAttackTimerMs = 0;
  private activeAttack: AttackSpec | null = null;
  private attackElapsedMs = 0;
  private attackHasHit = false;
  private blockStartMs = -9999;
  private wasBlockHeld = false;
  private dodgeTimerMs = 0;
  private dodgeCooldownMs = 0;
  private landTimerMs = 0;
  private fallTimerMs = 0;
  private getupTimerMs = 0;
  private specialTimerMs = 0;
  private outcome: 'ongoing' | 'victory' | 'defeat' = 'ongoing';

  constructor(options: {
    enemyMaxHp: number;
    enemyX?: number;
    enemyHurtboxWidth?: number;
    enemyHurtboxHeight?: number;
    selectedSpecial?: SpecialId;
    rng?: () => number;
  }) {
    this.rng = options.rng ?? Math.random;
    this.enemyMaxHp = options.enemyMaxHp;
    this.enemyHp = options.enemyMaxHp;
    this.enemyX = options.enemyX ?? 940;
    this.enemyY = GROUND_Y;
    this.enemyHurtboxWidth = options.enemyHurtboxWidth ?? 76;
    this.enemyHurtboxHeight = options.enemyHurtboxHeight ?? 160;
    this.selectedSpecial = options.selectedSpecial ?? 'symphony_of_destruction';

    this.player = {
      x: 320,
      y: GROUND_Y,
      vx: 0,
      vy: 0,
      facing: 1,
      hp: PLAYER_MAX_HP,
      maxHp: PLAYER_MAX_HP,
      grounded: true,
      state: 'idle',
      invulnerableMs: 0,
      hitStunMs: 0,
      isBlocking: false,
    };

    this.stats = {
      hitsLanded: 0,
      maxCombo: 0,
      currentCombo: 0,
      perfectBlocks: 0,
      consecutiveBlocks: 0,
      maxConsecutiveBlocks: 0,
      specialsUsed: 0,
      damageTaken: 0,
      elapsedMs: 0,
      finishedWithSpecial: false,
    };
  }

  public getOutcome(): 'ongoing' | 'victory' | 'defeat' {
    return this.outcome;
  }

  public getPlayerHurtbox(): Rect {
    return {
      x: this.player.x - 32,
      y: this.player.y - 144,
      width: 64,
      height: 144,
    };
  }

  public getEnemyHurtbox(): Rect {
    return {
      x: this.enemyX - this.enemyHurtboxWidth / 2,
      y: this.enemyY - this.enemyHurtboxHeight,
      width: this.enemyHurtboxWidth,
      height: this.enemyHurtboxHeight,
    };
  }

  public getActivePlayerAttackHitbox(): Rect | null {
    if (!this.activeAttack) return null;
    const { startupMs, activeMs, reachX, reachY } = this.activeAttack;
    if (this.attackElapsedMs < startupMs || this.attackElapsedMs > startupMs + activeMs) {
      return null;
    }
    const centerY = this.player.y - 84;
    const x =
      this.player.facing === 1 ? this.player.x + 12 : this.player.x - 12 - reachX;
    return {
      x,
      y: centerY - reachY / 2,
      width: reachX,
      height: reachY,
    };
  }

  public static rectsOverlap(a: Rect, b: Rect): boolean {
    return (
      a.x < b.x + b.width &&
      a.x + a.width > b.x &&
      a.y < b.y + b.height &&
      a.y + a.height > b.y
    );
  }

  public addMetalMeter(amount: number): boolean {
    const wasFull = this.metalMeter >= METAL_METER_MAX;
    this.metalMeter = Math.max(0, Math.min(METAL_METER_MAX, this.metalMeter + amount));
    return !wasFull && this.metalMeter >= METAL_METER_MAX;
  }

  public step(dtMs: number, input: CombatInputState): CombatStepResult {
    const dtSec = dtMs / 1000;
    const result: CombatStepResult = {
      hits: [],
      playerLanded: false,
      specialActivated: null,
      metalJustCharged: false,
      outcome: this.outcome,
    };

    if (this.outcome !== 'ongoing') {
      return result;
    }

    this.stats.elapsedMs += dtMs;

    // Timers
    if (this.player.invulnerableMs > 0) {
      this.player.invulnerableMs = Math.max(0, this.player.invulnerableMs - dtMs);
    }
    if (this.enemyInvulnerableMs > 0) {
      this.enemyInvulnerableMs = Math.max(0, this.enemyInvulnerableMs - dtMs);
    }
    if (this.dodgeCooldownMs > 0) {
      this.dodgeCooldownMs = Math.max(0, this.dodgeCooldownMs - dtMs);
    }
    if (this.comboResetTimerMs > 0) {
      this.comboResetTimerMs -= dtMs;
      if (this.comboResetTimerMs <= 0) {
        this.comboStep = 0;
        this.stats.currentCombo = 0;
      }
    }
    if (this.bufferedAttackTimerMs > 0) {
      this.bufferedAttackTimerMs = Math.max(0, this.bufferedAttackTimerMs - dtMs);
    }
    if (input.attackJustPressed) {
      this.bufferedAttackTimerMs = COMBAT_CONFIG.inputBufferMs;
    }

    // Track block start time for perfect block
    if (input.blockJustPressed || (input.blockHeld && !this.wasBlockHeld)) {
      this.blockStartMs = this.stats.elapsedMs;
    }
    this.wasBlockHeld = input.blockHeld;

    // Handle knockdown / getup / hitstun / dodge / special locks
    if (this.specialTimerMs > 0) {
      this.specialTimerMs -= dtMs;
      this.player.vx = 0;
      if (this.specialTimerMs <= 0) {
        this.player.state = this.player.grounded ? 'idle' : 'jump';
      }
      this.applyPhysics(dtSec, result);
      return this.finalizeStep(result);
    }

    if (this.fallTimerMs > 0) {
      this.fallTimerMs -= dtMs;
      this.player.vx *= 0.9;
      if (this.fallTimerMs <= 0) {
        this.getupTimerMs = 280;
        this.player.state = 'getup';
        this.player.invulnerableMs = COMBAT_CONFIG.knockdownInvulnMs;
      }
      this.applyPhysics(dtSec, result);
      return this.finalizeStep(result);
    }

    if (this.getupTimerMs > 0) {
      this.getupTimerMs -= dtMs;
      this.player.vx = 0;
      if (this.getupTimerMs <= 0) {
        this.player.state = 'idle';
      }
      this.applyPhysics(dtSec, result);
      return this.finalizeStep(result);
    }

    if (this.player.hitStunMs > 0) {
      this.player.hitStunMs = Math.max(0, this.player.hitStunMs - dtMs);
      this.player.vx *= 0.92;
      if (this.player.hitStunMs === 0 && this.player.grounded) {
        this.player.state = 'idle';
      }
      this.applyPhysics(dtSec, result);
      return this.finalizeStep(result);
    }

    if (this.dodgeTimerMs > 0) {
      this.dodgeTimerMs -= dtMs;
      if (this.dodgeTimerMs <= 0) {
        this.player.vx = 0;
        this.player.state = 'idle';
      }
      this.applyPhysics(dtSec, result);
      return this.finalizeStep(result);
    }

    if (this.landTimerMs > 0) {
      this.landTimerMs -= dtMs;
      if (this.landTimerMs <= 0 && !this.activeAttack) {
        this.player.state = 'idle';
      }
    }

    // Special activation
    if (input.specialJustPressed && this.metalMeter >= METAL_METER_MAX && !this.activeAttack) {
      const hit = this.executeSpecialAttack(result);
      if (hit) result.hits.push(hit);
      return this.finalizeStep(result);
    }

    // Active attack progression
    if (this.activeAttack) {
      this.attackElapsedMs += dtMs;
      if (!this.attackHasHit) {
        const hitbox = this.getActivePlayerAttackHitbox();
        if (hitbox && CombatEngine.rectsOverlap(hitbox, this.getEnemyHurtbox())) {
          this.attackHasHit = true;
          const hit = this.resolvePlayerMeleeHit(this.activeAttack, result);
          result.hits.push(hit);
        }
      }
      const totalMs =
        this.activeAttack.startupMs +
        this.activeAttack.activeMs +
        this.activeAttack.recoveryMs;
      if (this.attackElapsedMs >= totalMs) {
        const finishedType = this.activeAttack.type;
        this.activeAttack = null;
        this.attackElapsedMs = 0;
        this.attackHasHit = false;
        if (finishedType === 'guitar_swing') {
          this.comboStep = 0;
        }
        this.player.state = this.player.grounded ? 'idle' : 'jump';
      } else {
        // Allow slight air drift during jump attack
        if (!this.player.grounded) {
          if (input.left && !input.right) this.player.vx = -COMBAT_CONFIG.playerMoveSpeed * 0.8;
          else if (input.right && !input.left) this.player.vx = COMBAT_CONFIG.playerMoveSpeed * 0.8;
        } else {
          this.player.vx *= 0.78;
        }
        this.applyPhysics(dtSec, result);
        return this.finalizeStep(result);
      }
    }

    // Dodge
    if (input.dodgeJustPressed && this.player.grounded && this.dodgeCooldownMs <= 0) {
      this.dodgeTimerMs = COMBAT_CONFIG.dodgeDurationMs;
      this.dodgeCooldownMs = COMBAT_CONFIG.dodgeCooldownMs;
      this.player.invulnerableMs = Math.max(this.player.invulnerableMs, COMBAT_CONFIG.dodgeDurationMs);
      const dir = input.left ? -1 : input.right ? 1 : -this.player.facing;
      this.player.vx = dir * COMBAT_CONFIG.dodgeSpeed;
      this.player.state = 'dodge';
      this.player.isBlocking = false;
      this.applyPhysics(dtSec, result);
      return this.finalizeStep(result);
    }

    // Block
    this.player.isBlocking = input.blockHeld && this.player.grounded;
    if (this.player.isBlocking) {
      this.player.vx = 0;
      this.player.state = 'block';
      this.player.facing = this.enemyX >= this.player.x ? 1 : -1;
      this.applyPhysics(dtSec, result);
      return this.finalizeStep(result);
    }

    // Buffered or new attack
    if (this.bufferedAttackTimerMs > 0) {
      this.bufferedAttackTimerMs = 0;
      this.startNextAttack();
      this.applyPhysics(dtSec, result);
      return this.finalizeStep(result);
    }

    // Movement & Jump
    const moveDir = (input.right ? 1 : 0) - (input.left ? 1 : 0);
    if (moveDir !== 0) {
      this.player.facing = moveDir > 0 ? 1 : -1;
      const speed = this.player.grounded ? COMBAT_CONFIG.playerRunSpeed : COMBAT_CONFIG.playerMoveSpeed;
      this.player.vx = moveDir * speed;
      if (this.player.grounded && this.landTimerMs <= 0) {
        this.player.state = 'run';
      }
    } else {
      this.player.vx = 0;
      if (this.player.grounded && this.landTimerMs <= 0) {
        this.player.state = 'idle';
      }
    }

    if (input.jumpJustPressed && this.player.grounded) {
      this.player.vy = JUMP_VELOCITY;
      this.player.grounded = false;
      this.player.state = 'jump';
    }

    this.applyPhysics(dtSec, result);
    return this.finalizeStep(result);
  }

  private startNextAttack(): void {
    let type: AttackType;
    if (!this.player.grounded) {
      type = 'jump_attack';
    } else {
      const sequence: AttackType[] = ['punch', 'kick', 'guitar_swing'];
      type = sequence[this.comboStep % 3];
      this.comboStep = (this.comboStep + 1) % 3;
      this.comboResetTimerMs = COMBAT_CONFIG.comboWindowMs;
    }
    this.activeAttack = COMBAT_CONFIG.attacks[type];
    this.attackElapsedMs = 0;
    this.attackHasHit = false;
    this.player.state = type;
    if (this.player.grounded) {
      this.player.vx = this.player.facing * 95;
    }
  }

  private resolvePlayerMeleeHit(
    spec: AttackSpec,
    result: CombatStepResult
  ): CombatHitEvent {
    const isCrit = this.rng() < spec.critChance;
    let rawDamage = spec.damage * (isCrit ? COMBAT_CONFIG.critMultiplier : 1);
    const blocked = this.enemyBlocking && this.enemyInvulnerableMs <= 0;
    if (blocked) {
      rawDamage *= COMBAT_CONFIG.blockDamageMultiplier;
    }
    const damage = Math.max(1, Math.round(rawDamage));

    if (this.enemyInvulnerableMs <= 0) {
      this.enemyHp = Math.max(0, this.enemyHp - damage);
    }

    this.stats.hitsLanded += 1;
    this.stats.currentCombo += 1;
    if (this.stats.currentCombo > this.stats.maxCombo) {
      this.stats.maxCombo = this.stats.currentCombo;
    }
    this.comboResetTimerMs = COMBAT_CONFIG.comboWindowMs + 250;

    let meterGain = spec.metalGain;
    if (spec.type === 'guitar_swing') {
      meterGain += COMBAT_CONFIG.metalMeter.onComboFinisherBonus;
    }
    if (this.addMetalMeter(meterGain)) {
      result.metalJustCharged = true;
    }

    return {
      attacker: 'player',
      attackId: spec.type,
      damage,
      isCrit,
      blocked,
      perfectBlock: false,
      knockbackX: (blocked ? spec.knockbackX * 0.35 : spec.knockbackX) * this.player.facing,
      knockbackY: blocked ? 0 : spec.knockbackY,
      hitStopMs: spec.hitStopMs,
      x: this.enemyX,
      y: this.enemyY - 95,
      comboCount: this.stats.currentCombo,
      finishedWithSpecial: this.enemyHp <= 0 ? false : false,
    };
  }

  private executeSpecialAttack(result: CombatStepResult): CombatHitEvent | null {
    const spec = SPECIAL_ATTACKS[this.selectedSpecial];
    this.metalMeter = 0;
    this.stats.specialsUsed += 1;
    this.player.state = 'special';
    this.player.invulnerableMs = 650;
    this.specialTimerMs = spec.isUltimate ? 780 : 520;
    result.specialActivated = spec.id;

    // Face enemy for maximum impact
    this.player.facing = this.enemyX >= this.player.x ? 1 : -1;
    const dist = Math.abs(this.enemyX - this.player.x);
    if (dist > spec.range) {
      return null;
    }

    const damage = spec.damage;
    this.enemyHp = Math.max(0, this.enemyHp - damage);
    this.stats.hitsLanded += spec.hitCount;
    this.stats.currentCombo += spec.hitCount;
    if (this.stats.currentCombo > this.stats.maxCombo) {
      this.stats.maxCombo = this.stats.currentCombo;
    }

    const killedWithSpecial = this.enemyHp <= 0;
    if (killedWithSpecial) {
      this.stats.finishedWithSpecial = true;
    }

    return {
      attacker: 'player',
      attackId: spec.id,
      damage,
      isCrit: true,
      blocked: false,
      perfectBlock: false,
      knockbackX: spec.knockbackX * this.player.facing,
      knockbackY: spec.knockbackY,
      hitStopMs: spec.isUltimate ? 160 : 120,
      x: this.enemyX,
      y: this.enemyY - 95,
      comboCount: this.stats.currentCombo,
      finishedWithSpecial: killedWithSpecial,
    };
  }

  public applyDamageToPlayer(params: {
    damage: number;
    knockbackX: number;
    knockbackY: number;
    attackId: string;
    causesKnockdown?: boolean;
  }): CombatHitEvent | null {
    if (this.outcome !== 'ongoing' || this.player.invulnerableMs > 0) {
      return null;
    }

    const isBlocking = this.player.isBlocking;
    const timeSinceBlock = this.stats.elapsedMs - this.blockStartMs;
    const perfectBlock = isBlocking && timeSinceBlock <= COMBAT_CONFIG.perfectBlockWindowMs;

    let finalDamage = params.damage;
    if (perfectBlock) {
      finalDamage = 0;
      this.stats.perfectBlocks += 1;
      this.stats.consecutiveBlocks += 1;
      this.stats.maxConsecutiveBlocks = Math.max(
        this.stats.maxConsecutiveBlocks,
        this.stats.consecutiveBlocks
      );
      this.addMetalMeter(COMBAT_CONFIG.metalMeter.onPerfectBlock);
    } else if (isBlocking) {
      finalDamage = Math.max(1, Math.round(params.damage * COMBAT_CONFIG.blockDamageMultiplier));
      this.stats.consecutiveBlocks += 1;
      this.stats.maxConsecutiveBlocks = Math.max(
        this.stats.maxConsecutiveBlocks,
        this.stats.consecutiveBlocks
      );
      this.addMetalMeter(COMBAT_CONFIG.metalMeter.onTakeDamage * 0.5);
    } else {
      this.stats.consecutiveBlocks = 0;
      this.stats.currentCombo = 0;
      this.comboStep = 0;
      this.activeAttack = null;
      this.addMetalMeter(COMBAT_CONFIG.metalMeter.onTakeDamage);
    }

    this.player.hp = Math.max(0, this.player.hp - finalDamage);
    this.stats.damageTaken += finalDamage;

    if (!isBlocking) {
      this.player.vx = params.knockbackX;
      if (params.causesKnockdown || Math.abs(params.knockbackY) > 150) {
        this.player.vy = params.knockbackY;
        if (params.knockbackY < 0) this.player.grounded = false;
        this.fallTimerMs = 450;
        this.player.state = 'knockback';
      } else {
        this.player.hitStunMs = 260;
        this.player.state = 'hurt';
      }
    } else {
      this.player.vx = params.knockbackX * 0.3;
    }

    if (this.player.hp <= 0) {
      this.outcome = 'defeat';
      this.player.state = 'defeat';
    }

    return {
      attacker: 'enemy',
      attackId: params.attackId,
      damage: finalDamage,
      isCrit: false,
      blocked: isBlocking,
      perfectBlock,
      knockbackX: params.knockbackX,
      knockbackY: params.knockbackY,
      hitStopMs: perfectBlock ? 90 : isBlocking ? 35 : 70,
      x: this.player.x,
      y: this.player.y - 90,
      comboCount: 0,
      finishedWithSpecial: false,
    };
  }

  private applyPhysics(dtSec: number, result: CombatStepResult): void {
    this.player.x += this.player.vx * dtSec;
    this.player.x = Math.max(ARENA_LEFT, Math.min(ARENA_RIGHT, this.player.x));

    if (!this.player.grounded) {
      this.player.vy += GRAVITY * dtSec;
      this.player.y += this.player.vy * dtSec;
      if (this.player.y >= GROUND_Y) {
        this.player.y = GROUND_Y;
        this.player.vy = 0;
        this.player.grounded = true;
        result.playerLanded = true;
        if (this.fallTimerMs > 0) {
          this.player.state = 'fall';
        } else if (!this.activeAttack && this.player.hitStunMs <= 0) {
          this.landTimerMs = 95;
          this.player.state = 'land';
        }
      }
    }
  }

  private finalizeStep(result: CombatStepResult): CombatStepResult {
    if (this.enemyHp <= 0) {
      this.outcome = 'victory';
      this.player.state = 'victory';
    } else if (this.player.hp <= 0) {
      this.outcome = 'defeat';
      this.player.state = 'defeat';
    }
    result.outcome = this.outcome;
    return result;
  }
}
