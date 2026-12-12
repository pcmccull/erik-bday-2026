import { ARENA_LEFT, ARENA_RIGHT, GRAVITY, GROUND_Y } from '../config/constants';
import { DIFFICULTIES, type DifficultyId } from '../data/difficultyData';
import type { BossConfig, EnemyMoveConfig } from '../data/enemiesData';

export type EnemyState =
  | 'idle'
  | 'approach'
  | 'retreat'
  | 'anticipation'
  | 'attack'
  | 'recover'
  | 'block'
  | 'dodge'
  | 'stunned'
  | 'knocked_down'
  | 'special_attack'
  | 'defeated';

export interface EnemyFSMEvent {
  type:
    | 'telegraph_start'
    | 'attack_execute'
    | 'phase_change'
    | 'overheat_start'
    | 'shield_up'
    | 'teleport';
  move?: EnemyMoveConfig;
  phase?: number;
  x?: number;
  y?: number;
}

export class EnemyFSM {
  public readonly config: BossConfig;
  public readonly difficulty: DifficultyId;
  public state: EnemyState = 'idle';
  public x: number;
  public y: number = GROUND_Y;
  public vx = 0;
  public vy = 0;
  public facing: 1 | -1 = -1;
  public hp: number;
  public maxHp: number;
  public phase = 1;
  public grounded = true;
  public isBlocking = false;
  public hasShield = false;
  public invulnerableMs = 0;
  public currentMove: EnemyMoveConfig | null = null;

  private rng: () => number;
  private stateTimerMs = 450;
  private reactionCooldownMs = 0;
  private moveCooldowns: Record<string, number> = {};
  private attacksSinceOverheat = 0;
  private attackDidStrike = false;

  constructor(
    config: BossConfig,
    difficulty: DifficultyId = 'metalhead',
    rng: () => number = Math.random
  ) {
    this.config = config;
    this.difficulty = difficulty;
    this.rng = rng;
    const diff = DIFFICULTIES[difficulty];
    this.maxHp = Math.round(config.maxHp * diff.enemyHpMultiplier);
    this.hp = this.maxHp;
    this.x = 940;
  }

  public getPhaseForHp(hp: number): number {
    if (this.config.phases <= 1) return 1;
    const ratio = hp / this.maxHp;
    if (this.config.phases === 3) {
      if (ratio <= 0.35) return 3;
      if (ratio <= 0.7) return 2;
      return 1;
    }
    if (this.config.phases === 2 && ratio <= 0.5) {
      return 2;
    }
    return 1;
  }

  public takeHit(params: {
    damage: number;
    knockbackX: number;
    knockbackY: number;
    stunMs?: number;
    causesKnockdown?: boolean;
  }): EnemyFSMEvent[] {
    const events: EnemyFSMEvent[] = [];
    if (this.state === 'defeated' || this.invulnerableMs > 0) return events;

    const effectiveDamage = this.hasShield ? Math.max(1, Math.round(params.damage * 0.45)) : params.damage;
    this.hp = Math.max(0, this.hp - effectiveDamage);

    const nextPhase = this.getPhaseForHp(this.hp);
    if (nextPhase > this.phase) {
      this.phase = nextPhase;
      events.push({ type: 'phase_change', phase: this.phase });
    }

    if (this.hp <= 0) {
      this.state = 'defeated';
      this.vx = params.knockbackX * 0.6;
      this.vy = -180;
      this.grounded = false;
      this.isBlocking = false;
      this.hasShield = false;
      this.currentMove = null;
      return events;
    }

    this.vx = params.knockbackX;
    if (params.knockbackY < -80) {
      this.vy = params.knockbackY;
      this.grounded = false;
    }

    // Do not interrupt super-armor special/overheated boss easily unless stunned or knocked down
    if (params.causesKnockdown) {
      this.state = 'knocked_down';
      this.stateTimerMs = 680;
      this.invulnerableMs = 700;
      this.currentMove = null;
      this.isBlocking = false;
    } else if (params.stunMs && params.stunMs > 0) {
      this.state = 'stunned';
      this.stateTimerMs = params.stunMs;
      this.currentMove = null;
      this.isBlocking = false;
    } else if (this.state !== 'attack' && this.state !== 'anticipation' && this.state !== 'special_attack') {
      this.state = 'stunned';
      this.stateTimerMs = 190;
      this.isBlocking = false;
    }

    return events;
  }

  public step(dtMs: number, playerX: number, playerAttacking: boolean): EnemyFSMEvent[] {
    const events: EnemyFSMEvent[] = [];
    const dtSec = dtMs / 1000;
    const diff = DIFFICULTIES[this.difficulty];

    // Cooldowns
    for (const key of Object.keys(this.moveCooldowns)) {
      if (this.moveCooldowns[key] > 0) {
        this.moveCooldowns[key] = Math.max(0, this.moveCooldowns[key] - dtMs);
      }
    }
    if (this.invulnerableMs > 0) {
      this.invulnerableMs = Math.max(0, this.invulnerableMs - dtMs);
    }
    if (this.reactionCooldownMs > 0) {
      this.reactionCooldownMs = Math.max(0, this.reactionCooldownMs - dtMs);
    }

    if (this.state === 'defeated') {
      this.applyPhysics(dtSec);
      return events;
    }

    const dx = playerX - this.x;
    const dist = Math.abs(dx);
    if (this.state !== 'attack' && this.state !== 'dodge') {
      this.facing = dx >= 0 ? 1 : -1;
    }

    this.stateTimerMs -= dtMs;

    switch (this.state) {
      case 'stunned': {
        this.vx *= 0.88;
        if (this.stateTimerMs <= 0) {
          this.state = 'idle';
          this.stateTimerMs = 180;
        }
        break;
      }

      case 'knocked_down': {
        this.vx *= 0.9;
        if (this.stateTimerMs <= 0 && this.grounded) {
          this.state = 'idle';
          this.stateTimerMs = 260;
        }
        break;
      }

      case 'block': {
        this.vx = 0;
        if (this.stateTimerMs <= 0) {
          this.isBlocking = false;
          this.hasShield = false;
          this.state = 'idle';
          this.stateTimerMs = 160;
        }
        break;
      }

      case 'dodge': {
        if (this.stateTimerMs <= 0) {
          this.vx = 0;
          this.state = 'idle';
          this.stateTimerMs = 180;
        }
        break;
      }

      case 'anticipation': {
        this.vx = 0;
        if (this.stateTimerMs <= 0 && this.currentMove) {
          this.state =
            this.currentMove.kind === 'energy_pillars' || this.currentMove.kind === 'laser_sweep'
              ? 'special_attack'
              : 'attack';
          this.stateTimerMs = this.currentMove.activeMs;
          this.attackDidStrike = false;
          if (this.currentMove.kind === 'charge') {
            this.vx = this.facing * 490;
          } else if (this.currentMove.kind === 'teleport_strike') {
            const targetX = Math.max(
              ARENA_LEFT + 60,
              Math.min(ARENA_RIGHT - 60, playerX - this.facing * 95)
            );
            this.x = targetX;
            events.push({ type: 'teleport', x: this.x, y: this.y });
          }
        }
        break;
      }

      case 'attack':
      case 'special_attack': {
        if (this.currentMove && !this.attackDidStrike) {
          this.attackDidStrike = true;
          events.push({
            type: 'attack_execute',
            move: this.currentMove,
          });
        }
        if (this.currentMove?.kind !== 'charge') {
          this.vx *= 0.82;
        }
        if (this.stateTimerMs <= 0) {
          const finishedMove = this.currentMove;
          this.currentMove = null;
          this.vx = 0;
          if (finishedMove) {
            this.moveCooldowns[finishedMove.id] = finishedMove.cooldownMs;
          }
          this.attacksSinceOverheat += 1;

          if (
            this.config.overheatEveryAttacks &&
            this.attacksSinceOverheat >= this.config.overheatEveryAttacks
          ) {
            this.attacksSinceOverheat = 0;
            this.state = 'stunned';
            this.stateTimerMs =
              (this.config.overheatDurationMs ?? 2000) * diff.enemyRecoveryMultiplier;
            events.push({ type: 'overheat_start' });
          } else {
            this.state = 'recover';
            const baseRec = finishedMove?.recoveryMs ?? 450;
            this.stateTimerMs = Math.round(baseRec * diff.enemyRecoveryMultiplier);
          }
        }
        break;
      }

      case 'recover': {
        this.vx = 0;
        if (this.stateTimerMs <= 0) {
          this.state = 'idle';
          this.stateTimerMs = 150;
        }
        break;
      }

      case 'idle':
      case 'approach':
      case 'retreat': {
        // Fair, human-like reaction to player attacks
        if (playerAttacking && this.reactionCooldownMs <= 0 && dist < 170) {
          this.reactionCooldownMs = diff.enemyReactionMs;
          const roll = this.rng();
          if (roll < this.config.dodgeChance * diff.enemyAggression) {
            this.state = 'dodge';
            this.stateTimerMs = 240;
            this.invulnerableMs = 220;
            this.vx = -this.facing * 420;
            break;
          }
          if (roll < (this.config.dodgeChance + this.config.blockChance) * diff.enemyAggression) {
            this.state = 'block';
            this.isBlocking = true;
            this.hasShield = this.config.hasShieldAbility;
            this.stateTimerMs = 480;
            if (this.hasShield) events.push({ type: 'shield_up' });
            break;
          }
        }

        // Try choosing an attack
        const move = this.pickMove(dist, diff.enemyAggression);
        if (move) {
          this.currentMove = move;
          this.state = 'anticipation';
          const phaseFactor = this.phase >= 3 ? 0.82 : this.phase === 2 ? 0.9 : 1.0;
          this.stateTimerMs = Math.round(move.anticipationMs * phaseFactor);
          this.vx = 0;
          events.push({ type: 'telegraph_start', move });
          break;
        }

        // Movement toward preferred range
        const speed = this.config.moveSpeed * diff.enemySpeedMultiplier * (this.phase >= 3 ? 1.15 : 1);
        const retreatSpeed = this.config.retreatSpeed * diff.enemySpeedMultiplier;
        if (dist > this.config.preferredRange + 28) {
          this.state = 'approach';
          this.vx = this.facing * speed;
        } else if (dist < this.config.preferredRange - 75 && this.config.preferredRange > 140) {
          this.state = 'retreat';
          this.vx = -this.facing * retreatSpeed;
        } else {
          this.state = 'idle';
          this.vx = 0;
        }
        break;
      }
    }

    this.applyPhysics(dtSec);
    return events;
  }

  private pickMove(dist: number, aggression: number): EnemyMoveConfig | null {
    if (this.stateTimerMs > 0 && this.state === 'idle') return null;

    const available = this.config.moves.filter((m) => {
      if ((this.moveCooldowns[m.id] ?? 0) > 0) return false;
      if (m.minPhase && this.phase < m.minPhase) return false;
      if (dist > m.range) return false;
      if (m.minRange && dist < m.minRange) return false;
      return true;
    });

    if (available.length === 0) return null;
    if (this.rng() > 0.35 + aggression * 0.55) {
      this.stateTimerMs = 220;
      return null;
    }

    const totalWeight = available.reduce((sum, m) => sum + m.weight, 0);
    let pick = this.rng() * totalWeight;
    for (const m of available) {
      pick -= m.weight;
      if (pick <= 0) return m;
    }
    return available[0];
  }

  private applyPhysics(dtSec: number): void {
    this.x += this.vx * dtSec;
    this.x = Math.max(ARENA_LEFT, Math.min(ARENA_RIGHT, this.x));
    if (!this.grounded) {
      this.vy += GRAVITY * dtSec;
      this.y += this.vy * dtSec;
      if (this.y >= GROUND_Y) {
        this.y = GROUND_Y;
        this.vy = 0;
        this.grounded = true;
      }
    }
  }
}
