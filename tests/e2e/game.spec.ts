import { expect, test } from '@playwright/test';

const SCREENSHOT_DIR =
  'C:/Users/phil/.gemini/antigravity/brain/218e8a45-10ee-4e6d-b96e-55d28c8bb4eb/scratch';

test.describe("Erik's Symphony of Destruction E2E", () => {
  test('loads cleanly, navigates menus, completes Level 1, advances to Level 2, persists on reload, and retries on defeat', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (e) => errors.push(e.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/');
    const canvas = page.locator('canvas');
    await expect(canvas).toBeVisible();
    // Wait for MainMenuScene to render
    await page.waitForTimeout(1400);
    await page.screenshot({ path: `${SCREENSHOT_DIR}/e2e_title.png` });

    // Open How to Play (x=330, y=473) and Back (x=640, y=615)
    await canvas.click({ position: { x: 330, y: 473 } });
    await page.waitForTimeout(300);
    await canvas.click({ position: { x: 640, y: 615 } });
    await page.waitForTimeout(300);

    // Open Settings (x=330, y=533) and Back (x=640, y=590)
    await canvas.click({ position: { x: 330, y: 533 } });
    await page.waitForTimeout(300);
    await canvas.click({ position: { x: 640, y: 590 } });
    await page.waitForTimeout(300);

    // Start Play Game (x=330, y=345)
    await canvas.click({ position: { x: 330, y: 345 } });
    await page.waitForTimeout(500);
    await page.screenshot({ path: `${SCREENSHOT_DIR}/e2e_level1_intro.png` });

    // Click SHRED NOW! (x=640, y=622) -> 3,2,1,FIGHT (~1.8s)
    await canvas.click({ position: { x: 640, y: 622 } });
    await page.waitForFunction(() => Boolean((window as unknown as Record<string, unknown>).__ERIK_TEST_API__), {
      timeout: 8000,
    });
    await page.waitForTimeout(400);
    await page.screenshot({ path: `${SCREENSHOT_DIR}/e2e_combat_desktop.png` });

    // Trigger deterministic victory via dev-only API
    await page.evaluate(() => {
      const api = (window as unknown as { __ERIK_TEST_API__: { forceVictory: () => void } }).__ERIK_TEST_API__;
      api.forceVictory();
    });
    await page.waitForTimeout(1400);
    await page.screenshot({ path: `${SCREENSHOT_DIR}/e2e_victory.png` });

    // Click CONTINUE TO LEVEL 2 (x=640, y=595)
    await canvas.click({ position: { x: 640, y: 595 } });
    await page.waitForTimeout(500);

    // Verify progression persisted in localStorage across reload
    await page.reload();
    await page.waitForTimeout(1200);
    const savedCampaign = await page.evaluate(() => {
      const raw = localStorage.getItem('erik_symphony_destruction_v1');
      return raw ? JSON.parse(raw).campaign : null;
    });
    expect(savedCampaign).not.toBeNull();
    expect(savedCampaign.currentLevel).toBe(2);

    // Click CONTINUE (LVL 2) at x=330, y=345 -> SHRED NOW! -> forceDefeat -> Retry
    await canvas.click({ position: { x: 330, y: 345 } });
    await page.waitForTimeout(450);
    await canvas.click({ position: { x: 640, y: 622 } });
    await page.waitForFunction(() => Boolean((window as unknown as Record<string, unknown>).__ERIK_TEST_API__), {
      timeout: 8000,
    });

    await page.evaluate(() => {
      const api = (window as unknown as { __ERIK_TEST_API__: { forceDefeat: () => void } }).__ERIK_TEST_API__;
      api.forceDefeat();
    });
    await page.waitForTimeout(1400);

    // Click RETRY LEVEL (x=720, y=330)
    await canvas.click({ position: { x: 720, y: 330 } });
    await page.waitForFunction(() => Boolean((window as unknown as Record<string, unknown>).__ERIK_TEST_API__), {
      timeout: 8000,
    });
    const retryState = await page.evaluate(() => {
      const api = (window as unknown as { __ERIK_TEST_API__: { getState: () => { levelNumber: number; playerHp: number } } }).__ERIK_TEST_API__;
      return api.getState();
    });
    expect(retryState.levelNumber).toBe(2);
    expect(retryState.playerHp).toBe(100);
    expect(errors).toEqual([]);
  });

  test('mobile landscape keeps controls in bounds and prevents page scroll', async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 844, height: 390 },
      hasTouch: true,
      isMobile: true,
    });
    const page = await context.newPage();
    await page.goto('/');
    await page.waitForTimeout(1200);

    const canvas = page.locator('canvas');
    const box = await canvas.boundingBox();
    expect(box).not.toBeNull();

    // Click PLAY GAME using scaled canvas coordinates
    const scaleX = box!.width / 1280;
    const scaleY = box!.height / 720;
    await page.touchscreen.tap(box!.x + 330 * scaleX, box!.y + 345 * scaleY);
    await page.waitForTimeout(450);
    await page.touchscreen.tap(box!.x + 640 * scaleX, box!.y + 622 * scaleY);

    await page.waitForFunction(() => Boolean((window as unknown as Record<string, unknown>).__ERIK_TEST_API__), {
      timeout: 8000,
    });
    await page.waitForTimeout(300);
    await page.screenshot({ path: `${SCREENSHOT_DIR}/e2e_combat_mobile.png` });

    const mobileInfo = await page.evaluate(() => {
      const api = (window as unknown as {
        __ERIK_TEST_API__: {
          getState: () => {
            playerX: number;
            mobileBounds: Array<{ id: string; x: number; y: number; radius: number }>;
          };
        };
      }).__ERIK_TEST_API__;
      const state = api.getState();
      return {
        playerX: state.playerX,
        bounds: state.mobileBounds,
        scrollY: window.scrollY,
        scrollX: window.scrollX,
      };
    });

    const buttonIds = mobileInfo.bounds.map((b) => b.id).sort();
    expect(buttonIds).toEqual(['attack', 'block', 'jump', 'special']);

    for (const b of mobileInfo.bounds) {
      expect(b.x - b.radius).toBeGreaterThanOrEqual(0);
      expect(b.x + b.radius).toBeLessThanOrEqual(1280);
      expect(b.y - b.radius).toBeGreaterThanOrEqual(0);
      expect(b.y + b.radius).toBeLessThanOrEqual(720);
    }

    // Verify no pair of action buttons overlaps
    for (let i = 0; i < mobileInfo.bounds.length; i++) {
      for (let j = i + 1; j < mobileInfo.bounds.length; j++) {
        const a = mobileInfo.bounds[i];
        const b = mobileInfo.bounds[j];
        const dist = Math.hypot(a.x - b.x, a.y - b.y);
        expect(dist).toBeGreaterThanOrEqual(a.radius + b.radius);
      }
    }

    expect(mobileInfo.scrollY).toBe(0);
    expect(mobileInfo.scrollX).toBe(0);

    // Drag on the invisible left-side movement zone to move Erik right
    const startX = box!.x + 200 * scaleX;
    const startY = box!.y + 520 * scaleY;
    await page.mouse.move(startX, startY);
    await page.mouse.down();
    await page.mouse.move(box!.x + 340 * scaleX, startY, { steps: 6 });
    await page.waitForTimeout(250);
    await page.mouse.up();

    const movedX = await page.evaluate(() => {
      const api = (window as unknown as {
        __ERIK_TEST_API__: { getState: () => { playerX: number } };
      }).__ERIK_TEST_API__;
      return api.getState().playerX;
    });
    expect(movedX).toBeGreaterThan(mobileInfo.playerX);

    // Tap the redesigned attack button
    const atkBtn = mobileInfo.bounds.find((b) => b.id === 'attack')!;
    await page.touchscreen.tap(box!.x + atkBtn.x * scaleX, box!.y + atkBtn.y * scaleY);
    await page.waitForTimeout(150);

    await context.close();
  });
});
