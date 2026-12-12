import type Phaser from 'phaser';

interface WebkitFullscreenDocument extends Document {
  webkitFullscreenElement?: Element | null;
}

interface WebkitFullscreenElement extends Element {
  webkitRequestFullscreen?: () => Promise<void> | void;
}

export interface FullscreenScaleLike {
  isFullscreen?: boolean;
  fullscreen?: {
    available?: boolean;
  };
  startFullscreen?: () => void;
}

export function isMobileDevice(scene: Phaser.Scene): boolean {
  const hasTouch = Boolean(scene.sys.game.device.input.touch);
  if (!hasTouch) return false;

  const isDesktopOs = Boolean(scene.sys.game.device.os.desktop);
  const isCoarsePointer =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(pointer: coarse)').matches;

  return !isDesktopOs || isCoarsePointer;
}

function isAlreadyFullscreen(scaleManager?: FullscreenScaleLike): boolean {
  if (scaleManager?.isFullscreen) return true;
  if (typeof document === 'undefined') return false;
  const doc = document as WebkitFullscreenDocument;
  return Boolean(doc.fullscreenElement || doc.webkitFullscreenElement);
}

export function requestFullscreenIfAvailable(
  target?: Element | null,
  scaleManager?: FullscreenScaleLike
): void {
  try {
    if (isAlreadyFullscreen(scaleManager)) return;

    if (scaleManager?.fullscreen?.available && typeof scaleManager.startFullscreen === 'function') {
      scaleManager.startFullscreen();
      return;
    }

    const fallbackEl =
      target ??
      (typeof document !== 'undefined'
        ? document.getElementById('game-container') ?? document.documentElement
        : null);

    if (!fallbackEl) return;

    const el = fallbackEl as WebkitFullscreenElement;
    if (typeof el.requestFullscreen === 'function') {
      const result = el.requestFullscreen();
      if (result && typeof (result as Promise<void>).catch === 'function') {
        (result as Promise<void>).catch(() => {});
      }
      return;
    }

    if (typeof el.webkitRequestFullscreen === 'function') {
      const result = el.webkitRequestFullscreen();
      if (result && typeof (result as Promise<void>).catch === 'function') {
        (result as Promise<void>).catch(() => {});
      }
    }
  } catch {
    // Ignore unsupported or blocked fullscreen requests so gameplay/navigation never breaks.
  }
}

export function requestMobileFullscreen(scene: Phaser.Scene): void {
  if (!isMobileDevice(scene)) return;
  const target =
    typeof document !== 'undefined'
      ? document.getElementById('game-container') ?? document.documentElement
      : null;
  requestFullscreenIfAvailable(target, scene.scale);
}
