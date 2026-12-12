import { describe, expect, it } from 'vitest';
import { VirtualJoystick } from '../../src/input/VirtualJoystick';
import { requestFullscreenIfAvailable } from '../../src/utils/fullscreen';

describe('VirtualJoystick', () => {
  it('ignores touches outside the left-side movement zone', () => {
    const joy = new VirtualJoystick();

    expect(joy.handlePointerDown(1, 700, 400)).toBe(false);
    expect(joy.handlePointerDown(1, 200, 60)).toBe(false);
    expect(joy.isActive()).toBe(false);
  });

  it('respects deadzone and triggers left/right beyond deadzone', () => {
    const joy = new VirtualJoystick();
    expect(joy.handlePointerDown(1, 220, 500)).toBe(true);

    // Within deadzone (18px)
    expect(joy.handlePointerMove(1, 232, 500)).toEqual({ left: false, right: false });

    // Drag right beyond deadzone
    expect(joy.handlePointerMove(1, 260, 500)).toEqual({ left: false, right: true });

    // Drag left beyond deadzone
    expect(joy.handlePointerMove(1, 180, 500)).toEqual({ left: true, right: false });
  });

  it('leashes the invisible anchor beyond maxRadius for instant reversal', () => {
    const joy = new VirtualJoystick({ deadzoneX: 18, maxRadius: 90, zoneMaxX: 560 });
    joy.handlePointerDown(1, 150, 500);

    // Drag far right to x=450 -> anchor should pull to 450 - 90 = 360
    expect(joy.handlePointerMove(1, 450, 500)).toEqual({ left: false, right: true });

    // Moving slightly left to x=330 (dx = -30 from leashed anchor 360) immediately reverses to left
    expect(joy.handlePointerMove(1, 330, 500)).toEqual({ left: true, right: false });
  });

  it('isolates multi-touch pointers and resets cleanly on pointer up', () => {
    const joy = new VirtualJoystick();
    expect(joy.handlePointerDown(1, 200, 500)).toBe(true);
    // Second pointer cannot steal or release the active joystick
    expect(joy.handlePointerDown(2, 240, 500)).toBe(false);
    expect(joy.handlePointerMove(2, 300, 500)).toBeNull();
    expect(joy.handlePointerUp(2)).toBe(false);

    expect(joy.handlePointerMove(1, 260, 500)).toEqual({ left: false, right: true });
    expect(joy.handlePointerUp(1)).toBe(true);
    expect(joy.isActive()).toBe(false);
    expect(joy.getDirection()).toEqual({ left: false, right: false });
  });
});

describe('requestFullscreenIfAvailable', () => {
  it('calls requestFullscreen and swallows rejected promises safely', async () => {
    let called = false;
    const fakeEl = {
      requestFullscreen: () => {
        called = true;
        return Promise.reject(new Error('Not allowed'));
      },
    } as unknown as Element;

    expect(() => requestFullscreenIfAvailable(fakeEl)).not.toThrow();
    expect(called).toBe(true);
    await Promise.resolve();
  });

  it('does not throw when fullscreen API is unavailable', () => {
    const fakeEl = {} as Element;
    expect(() => requestFullscreenIfAvailable(fakeEl)).not.toThrow();
    expect(() => requestFullscreenIfAvailable(null)).not.toThrow();
  });
});
