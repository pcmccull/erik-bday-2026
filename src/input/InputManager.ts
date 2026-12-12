import type { CombatInputState } from '../combat/CombatEngine';

export interface VirtualButtonState {
  left: boolean;
  right: boolean;
  jump: boolean;
  attack: boolean;
  block: boolean;
  special: boolean;
}

export class InputManager {
  private virtualState: VirtualButtonState = {
    left: false,
    right: false,
    jump: false,
    attack: false,
    block: false,
    special: false,
  };

  private keyState = {
    left: false,
    right: false,
    jump: false,
    attack: false,
    block: false,
    dodge: false,
    special: false,
  };

  private prev = {
    jump: false,
    attack: false,
    block: false,
    dodge: false,
    special: false,
  };

  public setKey(
    action: keyof InputManager['keyState'],
    pressed: boolean
  ): void {
    this.keyState[action] = pressed;
  }

  public setVirtualButton(
    button: keyof VirtualButtonState,
    pressed: boolean
  ): void {
    this.virtualState[button] = pressed;
  }

  public resetAll(): void {
    this.virtualState = {
      left: false,
      right: false,
      jump: false,
      attack: false,
      block: false,
      special: false,
    };
    this.keyState = {
      left: false,
      right: false,
      jump: false,
      attack: false,
      block: false,
      dodge: false,
      special: false,
    };
    this.prev = {
      jump: false,
      attack: false,
      block: false,
      dodge: false,
      special: false,
    };
  }

  public poll(): CombatInputState {
    const left = this.keyState.left || this.virtualState.left;
    const right = this.keyState.right || this.virtualState.right;
    const jump = this.keyState.jump || this.virtualState.jump;
    const attack = this.keyState.attack || this.virtualState.attack;
    const block = this.keyState.block || this.virtualState.block;
    const dodge = this.keyState.dodge;
    const special = this.keyState.special || this.virtualState.special;

    const state: CombatInputState = {
      left,
      right,
      jumpJustPressed: jump && !this.prev.jump,
      attackJustPressed: attack && !this.prev.attack,
      blockHeld: block,
      blockJustPressed: block && !this.prev.block,
      dodgeJustPressed: dodge && !this.prev.dodge,
      specialJustPressed: special && !this.prev.special,
    };

    this.prev.jump = jump;
    this.prev.attack = attack;
    this.prev.block = block;
    this.prev.dodge = dodge;
    this.prev.special = special;

    return state;
  }
}
