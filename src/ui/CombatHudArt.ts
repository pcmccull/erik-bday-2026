import type Phaser from 'phaser';

export const HUD_TEXTURES = {
  PORTRAIT_BG: 'hud_portrait_bg',
  PORTRAIT_FRAME_PLAYER: 'hud_portrait_frame_player',
  PORTRAIT_FRAME_BOSS: 'hud_portrait_frame_boss',
  HP_FRAME_LEFT: 'hud_hp_frame_left',
  HP_FRAME_RIGHT: 'hud_hp_frame_right',
  HP_FILL_PLAYER: 'hud_hp_fill_player',
  HP_FILL_BOSS: 'hud_hp_fill_boss',
  METAL_FRAME: 'hud_metal_frame',
  METAL_FILL_CHARGING: 'hud_metal_fill_charging',
  METAL_FILL_READY: 'hud_metal_fill_ready',
  CENTER_PLAQUE: 'hud_center_plaque',
  PAUSE_BTN_IDLE: 'hud_pause_btn_idle',
  PAUSE_BTN_HOVER: 'hud_pause_btn_hover',
  READY_BANNER: 'hud_ready_banner',
  COMBO_BADGE: 'hud_combo_badge',
} as const;

interface TextureSpec {
  key: string;
  width: number;
  height: number;
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void;
}

function traceChamferRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  chamfer: number
): void {
  const c = Math.min(chamfer, w * 0.4, h * 0.4);
  ctx.beginPath();
  ctx.moveTo(x + c, y);
  ctx.lineTo(x + w - c, y);
  ctx.lineTo(x + w, y + c);
  ctx.lineTo(x + w, y + h - c);
  ctx.lineTo(x + w - c, y + h);
  ctx.lineTo(x + c, y + h);
  ctx.lineTo(x, y + h - c);
  ctx.lineTo(x, y + c);
  ctx.closePath();
}

function drawRivet(ctx: CanvasRenderingContext2D, x: number, y: number, r = 2.4): void {
  ctx.save();
  ctx.fillStyle = 'rgba(8, 10, 14, 0.85)';
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();

  const grad = ctx.createRadialGradient(x - r * 0.35, y - r * 0.35, r * 0.1, x, y, r * 0.85);
  grad.addColorStop(0, '#eef4ff');
  grad.addColorStop(0.55, '#8a95ad');
  grad.addColorStop(1, '#262b38');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(x, y, r * 0.78, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBrushedGrain(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  alpha = 0.06
): void {
  ctx.save();
  ctx.strokeStyle = `rgba(255, 255, 255, ${alpha})`;
  ctx.lineWidth = 1;
  for (let row = y + 2; row < y + h - 2; row += 3) {
    ctx.beginPath();
    ctx.moveTo(x + 4, row);
    ctx.lineTo(x + w - 4, row);
    ctx.stroke();
  }
  ctx.restore();
}

function drawPortraitBg(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const cx = w / 2;
  const cy = h / 2;
  const grad = ctx.createRadialGradient(cx, cy - 6, 4, cx, cy, w * 0.55);
  grad.addColorStop(0, '#23283b');
  grad.addColorStop(0.7, '#11141f');
  grad.addColorStop(1, '#07080d');
  ctx.fillStyle = grad;
  ctx.fillRect(2, 2, w - 4, h - 4);
}

function drawPortraitFrame(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  accentBright: string,
  accentDark: string
): void {
  const pad = 6;
  const outerW = w - pad * 2;
  const outerH = h - pad * 2;

  // Drop shadow
  ctx.save();
  traceChamferRect(ctx, pad, pad + 3, outerW, outerH, 14);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
  ctx.fill();
  ctx.restore();

  // Outer forged steel plate
  traceChamferRect(ctx, pad, pad, outerW, outerH, 14);
  const steelGrad = ctx.createLinearGradient(pad, pad, pad + outerW, pad + outerH);
  steelGrad.addColorStop(0, '#dce4f2');
  steelGrad.addColorStop(0.28, '#737d94');
  steelGrad.addColorStop(0.65, '#303647');
  steelGrad.addColorStop(1, '#171a24');
  ctx.fillStyle = steelGrad;
  ctx.fill();

  ctx.lineWidth = 2;
  ctx.strokeStyle = '#090b10';
  ctx.stroke();

  // Inner dark iron bezel
  traceChamferRect(ctx, pad + 5, pad + 5, outerW - 10, outerH - 10, 10);
  const ironGrad = ctx.createLinearGradient(pad + 5, pad + 5, pad + 5, pad + outerH - 5);
  ironGrad.addColorStop(0, '#2a3040');
  ironGrad.addColorStop(1, '#11141c');
  ctx.fillStyle = ironGrad;
  ctx.fill();

  // Accent rim around cutout
  const winSize = 74;
  const winX = (w - winSize) / 2;
  const winY = (h - winSize) / 2;
  ctx.lineWidth = 2.5;
  ctx.strokeStyle = accentBright;
  ctx.strokeRect(winX - 2, winY - 2, winSize + 4, winSize + 4);

  ctx.lineWidth = 1.5;
  ctx.strokeStyle = accentDark;
  ctx.strokeRect(winX - 4, winY - 4, winSize + 8, winSize + 8);

  // Corner forged spikes / studs
  const corners: Array<[number, number, number, number]> = [
    [pad + 2, pad + 2, -1, -1],
    [w - pad - 2, pad + 2, 1, -1],
    [w - pad - 2, h - pad - 2, 1, 1],
    [pad + 2, h - pad - 2, -1, 1],
  ];
  for (const [cx, cy, dx, dy] of corners) {
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(cx + dx * 5, cy + dy * 5);
    ctx.lineTo(cx - dx * 6, cy + dy * 2);
    ctx.lineTo(cx + dx * 2, cy - dy * 6);
    ctx.closePath();
    ctx.fillStyle = accentBright;
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = '#0a0c12';
    ctx.stroke();
    ctx.restore();
  }

  // Bevel rivets
  drawRivet(ctx, w / 2, pad + 5, 2.2);
  drawRivet(ctx, w / 2, h - pad - 5, 2.2);
  drawRivet(ctx, pad + 5, h / 2, 2.2);
  drawRivet(ctx, w - pad - 5, h / 2, 2.2);

  // Cut out transparent center window so portrait sits cleanly inside
  ctx.save();
  ctx.globalCompositeOperation = 'destination-out';
  ctx.fillStyle = '#000000';
  ctx.fillRect(winX, winY, winSize, winSize);
  ctx.restore();
}

function drawHpFrame(ctx: CanvasRenderingContext2D, w: number, h: number, mirror: boolean): void {
  ctx.save();
  if (mirror) {
    ctx.translate(w, 0);
    ctx.scale(-1, 1);
  }

  // Outer drop shadow
  traceChamferRect(ctx, 2, 4, w - 4, h - 5, 8);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.6)';
  ctx.fill();

  // Main forged steel housing
  traceChamferRect(ctx, 2, 2, w - 4, h - 6, 8);
  const frameGrad = ctx.createLinearGradient(0, 2, 0, h - 4);
  frameGrad.addColorStop(0, '#c6d0e3');
  frameGrad.addColorStop(0.2, '#5a6378');
  frameGrad.addColorStop(0.55, '#2b3040');
  frameGrad.addColorStop(1, '#141721');
  ctx.fillStyle = frameGrad;
  ctx.fill();

  ctx.lineWidth = 2;
  ctx.strokeStyle = '#08090e';
  ctx.stroke();

  // Aggressive metallic fang / cap on the inner (right) tip
  ctx.beginPath();
  ctx.moveTo(w - 16, 2);
  ctx.lineTo(w - 2, 2);
  ctx.lineTo(w - 7, h * 0.5);
  ctx.lineTo(w - 2, h - 4);
  ctx.lineTo(w - 16, h - 4);
  ctx.closePath();
  ctx.fillStyle = '#8b95ad';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = '#0c0e14';
  ctx.stroke();

  // Dark recessed trough (380 x 22 centered at x=8, y=7)
  const troughX = 8;
  const troughY = 7;
  const troughW = 380;
  const troughH = 22;

  ctx.fillStyle = '#0c070a';
  ctx.fillRect(troughX, troughY, troughW, troughH);

  // Inner trough shadow
  const troughShadow = ctx.createLinearGradient(0, troughY, 0, troughY + troughH);
  troughShadow.addColorStop(0, 'rgba(0, 0, 0, 0.8)');
  troughShadow.addColorStop(0.3, 'rgba(20, 8, 12, 0.2)');
  troughShadow.addColorStop(1, 'rgba(255, 255, 255, 0.08)');
  ctx.fillStyle = troughShadow;
  ctx.fillRect(troughX, troughY, troughW, troughH);

  ctx.strokeStyle = '#050508';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(troughX, troughY, troughW, troughH);

  // Etched 25% / 50% / 75% tick notches
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.lineWidth = 1;
  for (const frac of [0.25, 0.5, 0.75]) {
    const tx = Math.round(troughX + troughW * frac) + 0.5;
    ctx.beginPath();
    ctx.moveTo(tx, troughY);
    ctx.lineTo(tx, troughY + 5);
    ctx.moveTo(tx, troughY + troughH - 5);
    ctx.lineTo(tx, troughY + troughH);
    ctx.stroke();
  }

  // Corner rivets
  drawRivet(ctx, 7, 6, 1.9);
  drawRivet(ctx, 7, h - 8, 1.9);
  drawRivet(ctx, w - 12, 6, 1.9);
  drawRivet(ctx, w - 12, h - 8, 1.9);

  ctx.restore();
}

function drawGlossyBarFill(
  ctx: CanvasRenderingContext2D,
  w: number,
  h: number,
  stops: [string, string, string],
  sheenAlpha = 0.12
): void {
  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, stops[0]);
  grad.addColorStop(0.48, stops[1]);
  grad.addColorStop(1, stops[2]);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Diagonal metallic sheen bands
  ctx.save();
  ctx.fillStyle = `rgba(255, 255, 255, ${sheenAlpha})`;
  for (let x = -h; x < w + h; x += 26) {
    ctx.beginPath();
    ctx.moveTo(x, h);
    ctx.lineTo(x + 10, h);
    ctx.lineTo(x + 10 + h * 0.7, 0);
    ctx.lineTo(x + h * 0.7, 0);
    ctx.closePath();
    ctx.fill();
  }
  ctx.restore();

  // Top glossy highlight strip
  ctx.fillStyle = 'rgba(255, 255, 255, 0.42)';
  ctx.fillRect(0, 1, w, Math.max(2, Math.round(h * 0.2)));

  // Subtle bottom rim
  ctx.fillStyle = 'rgba(0, 0, 0, 0.35)';
  ctx.fillRect(0, h - 2, w, 2);
}

function drawMetalFrame(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  // Drop shadow
  traceChamferRect(ctx, 2, 3, w - 4, h - 4, 6);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.fill();

  // Forged steel housing
  traceChamferRect(ctx, 2, 1, w - 4, h - 4, 6);
  const grad = ctx.createLinearGradient(0, 1, 0, h - 3);
  grad.addColorStop(0, '#9aa6bf');
  grad.addColorStop(0.3, '#454e63');
  grad.addColorStop(1, '#151924');
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.lineWidth = 1.8;
  ctx.strokeStyle = '#080a0f';
  ctx.stroke();

  // Dark recessed trough (348 x 12 at x=8, y=6)
  const tx = 8;
  const ty = 6;
  const tw = 348;
  const th = 12;
  ctx.fillStyle = '#0b0e17';
  ctx.fillRect(tx, ty, tw, th);
  ctx.strokeStyle = '#05060a';
  ctx.lineWidth = 1.2;
  ctx.strokeRect(tx, ty, tw, th);

  // Subtle segment notches
  ctx.strokeStyle = 'rgba(255, 209, 71, 0.16)';
  ctx.lineWidth = 1;
  for (let i = 1; i < 4; i++) {
    const nx = Math.round(tx + (tw * i) / 4) + 0.5;
    ctx.beginPath();
    ctx.moveTo(nx, ty);
    ctx.lineTo(nx, ty + th);
    ctx.stroke();
  }

  drawRivet(ctx, 5, h / 2 - 1, 1.7);
  drawRivet(ctx, w - 5, h / 2 - 1, 1.7);
}

function drawCenterPlaque(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  // Shadow
  traceChamferRect(ctx, 4, 5, w - 8, h - 7, 14);
  ctx.fillStyle = 'rgba(0, 0, 0, 0.65)';
  ctx.fill();

  // Outer brushed-steel shield
  traceChamferRect(ctx, 4, 2, w - 8, h - 7, 14);
  const outerGrad = ctx.createLinearGradient(0, 2, w, h);
  outerGrad.addColorStop(0, '#cfd8ea');
  outerGrad.addColorStop(0.35, '#596278');
  outerGrad.addColorStop(0.7, '#282e3d');
  outerGrad.addColorStop(1, '#12151e');
  ctx.fillStyle = outerGrad;
  ctx.fill();

  ctx.lineWidth = 2;
  ctx.strokeStyle = '#07090e';
  ctx.stroke();

  // Inner dark iron plate
  traceChamferRect(ctx, 10, 7, w - 20, h - 17, 10);
  const innerGrad = ctx.createLinearGradient(0, 7, 0, h - 10);
  innerGrad.addColorStop(0, '#1e2331');
  innerGrad.addColorStop(0.5, '#131722');
  innerGrad.addColorStop(1, '#0b0d14');
  ctx.fillStyle = innerGrad;
  ctx.fill();

  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(255, 209, 71, 0.45)';
  ctx.stroke();

  drawBrushedGrain(ctx, 14, 10, w - 28, h - 24, 0.04);

  // Top level banner strip
  ctx.fillStyle = 'rgba(0, 0, 0, 0.48)';
  ctx.fillRect(16, 11, w - 32, 22);
  ctx.strokeStyle = 'rgba(142, 151, 178, 0.35)';
  ctx.lineWidth = 1;
  ctx.strokeRect(16, 11, w - 32, 22);

  // Recessed timer well
  traceChamferRect(ctx, 48, 37, w - 96, 36, 6);
  ctx.fillStyle = '#07080d';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.14)';
  ctx.lineWidth = 1;
  ctx.stroke();

  // Corner rivets
  drawRivet(ctx, 16, 15, 2);
  drawRivet(ctx, w - 16, 15, 2);
  drawRivet(ctx, 16, h - 16, 2);
  drawRivet(ctx, w - 16, h - 16, 2);
}

function drawPauseButton(ctx: CanvasRenderingContext2D, w: number, h: number, hover: boolean): void {
  traceChamferRect(ctx, 2, 2, w - 4, h - 4, 6);
  const grad = ctx.createLinearGradient(0, 2, 0, h - 2);
  if (hover) {
    grad.addColorStop(0, '#782222');
    grad.addColorStop(0.5, '#421216');
    grad.addColorStop(1, '#1e080b');
  } else {
    grad.addColorStop(0, '#444c63');
    grad.addColorStop(0.5, '#252a38');
    grad.addColorStop(1, '#13161f');
  }
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.lineWidth = 2;
  ctx.strokeStyle = hover ? '#ffd147' : '#8e97b2';
  ctx.stroke();

  // Top specular edge
  ctx.fillStyle = 'rgba(255, 255, 255, 0.18)';
  ctx.fillRect(8, 4, w - 16, 2);

  drawRivet(ctx, 9, h / 2, 1.5);
  drawRivet(ctx, w - 9, h / 2, 1.5);
}

function drawReadyBanner(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  const cy = h / 2;
  // Jagged metal wing banner
  ctx.beginPath();
  ctx.moveTo(0, cy);
  ctx.lineTo(22, 5);
  ctx.lineTo(w - 22, 5);
  ctx.lineTo(w, cy);
  ctx.lineTo(w - 22, h - 5);
  ctx.lineTo(22, h - 5);
  ctx.closePath();

  const bgGrad = ctx.createLinearGradient(0, 5, 0, h - 5);
  bgGrad.addColorStop(0, 'rgba(65, 16, 12, 0.94)');
  bgGrad.addColorStop(0.5, 'rgba(28, 10, 12, 0.96)');
  bgGrad.addColorStop(1, 'rgba(12, 6, 8, 0.96)');
  ctx.fillStyle = bgGrad;
  ctx.fill();

  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#ffd147';
  ctx.stroke();

  // Inner subtle highlight
  ctx.beginPath();
  ctx.moveTo(26, 9);
  ctx.lineTo(w - 26, 9);
  ctx.strokeStyle = 'rgba(255, 240, 170, 0.45)';
  ctx.lineWidth = 1.5;
  ctx.stroke();
}

function drawComboBadge(ctx: CanvasRenderingContext2D, w: number, h: number): void {
  // Skewed heavy metal slash plate
  ctx.beginPath();
  ctx.moveTo(14, 4);
  ctx.lineTo(w - 4, 4);
  ctx.lineTo(w - 20, h - 4);
  ctx.lineTo(2, h - 4);
  ctx.closePath();

  const grad = ctx.createLinearGradient(0, 4, w, h - 4);
  grad.addColorStop(0, 'rgba(130, 18, 18, 0.9)');
  grad.addColorStop(0.55, 'rgba(32, 16, 22, 0.92)');
  grad.addColorStop(1, 'rgba(14, 16, 24, 0.85)');
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.lineWidth = 2.5;
  ctx.strokeStyle = '#ffd147';
  ctx.stroke();

  // Accent slash stripe
  ctx.beginPath();
  ctx.moveTo(18, 8);
  ctx.lineTo(26, 8);
  ctx.lineTo(14, h - 8);
  ctx.lineTo(6, h - 8);
  ctx.closePath();
  ctx.fillStyle = '#ffd147';
  ctx.fill();
}

const HUD_TEXTURE_SPECS: TextureSpec[] = [
  {
    key: HUD_TEXTURES.PORTRAIT_BG,
    width: 82,
    height: 82,
    draw: (ctx, w, h) => drawPortraitBg(ctx, w, h),
  },
  {
    key: HUD_TEXTURES.PORTRAIT_FRAME_PLAYER,
    width: 104,
    height: 104,
    draw: (ctx, w, h) => drawPortraitFrame(ctx, w, h, '#ffd147', '#8f5908'),
  },
  {
    key: HUD_TEXTURES.PORTRAIT_FRAME_BOSS,
    width: 104,
    height: 104,
    draw: (ctx, w, h) => drawPortraitFrame(ctx, w, h, '#ff4b3a', '#781010'),
  },
  {
    key: HUD_TEXTURES.HP_FRAME_LEFT,
    width: 396,
    height: 38,
    draw: (ctx, w, h) => drawHpFrame(ctx, w, h, false),
  },
  {
    key: HUD_TEXTURES.HP_FRAME_RIGHT,
    width: 396,
    height: 38,
    draw: (ctx, w, h) => drawHpFrame(ctx, w, h, true),
  },
  {
    key: HUD_TEXTURES.HP_FILL_PLAYER,
    width: 380,
    height: 20,
    draw: (ctx, w, h) => drawGlossyBarFill(ctx, w, h, ['#ff7043', '#e62419', '#730a0a'], 0.14),
  },
  {
    key: HUD_TEXTURES.HP_FILL_BOSS,
    width: 380,
    height: 20,
    draw: (ctx, w, h) => drawGlossyBarFill(ctx, w, h, ['#e082ff', '#9c27e8', '#420a6b'], 0.14),
  },
  {
    key: HUD_TEXTURES.METAL_FRAME,
    width: 364,
    height: 26,
    draw: (ctx, w, h) => drawMetalFrame(ctx, w, h),
  },
  {
    key: HUD_TEXTURES.METAL_FILL_CHARGING,
    width: 348,
    height: 12,
    draw: (ctx, w, h) => drawGlossyBarFill(ctx, w, h, ['#ffc04d', '#ff6d00', '#962200'], 0.16),
  },
  {
    key: HUD_TEXTURES.METAL_FILL_READY,
    width: 348,
    height: 12,
    draw: (ctx, w, h) => drawGlossyBarFill(ctx, w, h, ['#ffffff', '#ffe552', '#ff9900'], 0.22),
  },
  {
    key: HUD_TEXTURES.CENTER_PLAQUE,
    width: 244,
    height: 104,
    draw: (ctx, w, h) => drawCenterPlaque(ctx, w, h),
  },
  {
    key: HUD_TEXTURES.PAUSE_BTN_IDLE,
    width: 104,
    height: 26,
    draw: (ctx, w, h) => drawPauseButton(ctx, w, h, false),
  },
  {
    key: HUD_TEXTURES.PAUSE_BTN_HOVER,
    width: 104,
    height: 26,
    draw: (ctx, w, h) => drawPauseButton(ctx, w, h, true),
  },
  {
    key: HUD_TEXTURES.READY_BANNER,
    width: 350,
    height: 44,
    draw: (ctx, w, h) => drawReadyBanner(ctx, w, h),
  },
  {
    key: HUD_TEXTURES.COMBO_BADGE,
    width: 230,
    height: 68,
    draw: (ctx, w, h) => drawComboBadge(ctx, w, h),
  },
];

export function ensureCombatHudTextures(scene: Phaser.Scene): void {
  for (const spec of HUD_TEXTURE_SPECS) {
    if (scene.textures.exists(spec.key)) continue;
    const canvasTex = scene.textures.createCanvas(spec.key, spec.width, spec.height);
    if (!canvasTex) continue;
    const ctx = canvasTex.getContext();
    ctx.clearRect(0, 0, spec.width, spec.height);
    spec.draw(ctx, spec.width, spec.height);
    canvasTex.refresh();
  }
}
