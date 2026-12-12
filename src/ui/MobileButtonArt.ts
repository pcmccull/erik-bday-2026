import type Phaser from 'phaser';

export const MOBILE_BUTTON_TEXTURES = {
  ATTACK: 'mobile_btn_attack',
  SPECIAL_IDLE: 'mobile_btn_special_idle',
  SPECIAL_READY: 'mobile_btn_special_ready',
  BLOCK: 'mobile_btn_block',
  JUMP: 'mobile_btn_jump',
} as const;

interface ButtonArtSpec {
  key: string;
  size: number;
  radius: number;
  bezelColors: [string, string, string];
  domeColors: [string, string, string];
  rimGlow: string;
  outerHalo?: string;
  label: string;
  labelColor: string;
  icon: 'attack' | 'special' | 'block' | 'jump';
  isReady?: boolean;
}

const BUTTON_SPECS: ButtonArtSpec[] = [
  {
    key: MOBILE_BUTTON_TEXTURES.ATTACK,
    size: 156,
    radius: 66,
    bezelColors: ['#f3d27a', '#6c7388', '#222633'],
    domeColors: ['#ff5a45', '#a81313', '#420508'],
    rimGlow: 'rgba(255, 130, 85, 0.55)',
    outerHalo: 'rgba(255, 65, 45, 0.25)',
    label: 'ATK',
    labelColor: '#ffe7c2',
    icon: 'attack',
  },
  {
    key: MOBILE_BUTTON_TEXTURES.SPECIAL_IDLE,
    size: 132,
    radius: 54,
    bezelColors: ['#b9c2d6', '#586075', '#1d202b'],
    domeColors: ['#9e5619', '#4f2407', '#210d02'],
    rimGlow: 'rgba(255, 165, 60, 0.45)',
    label: 'METAL',
    labelColor: '#ffd49e',
    icon: 'special',
    isReady: false,
  },
  {
    key: MOBILE_BUTTON_TEXTURES.SPECIAL_READY,
    size: 132,
    radius: 54,
    bezelColors: ['#fff4b0', '#f0a61a', '#633304'],
    domeColors: ['#fff6bf', '#ffaa00', '#c23600'],
    rimGlow: 'rgba(255, 240, 140, 0.9)',
    outerHalo: 'rgba(255, 196, 36, 0.55)',
    label: 'METAL',
    labelColor: '#fffbe0',
    icon: 'special',
    isReady: true,
  },
  {
    key: MOBILE_BUTTON_TEXTURES.BLOCK,
    size: 124,
    radius: 50,
    bezelColors: ['#cfe3ff', '#5d6b8a', '#1e2436'],
    domeColors: ['#4c95ff', '#1e4282', '#0b1836'],
    rimGlow: 'rgba(115, 210, 255, 0.55)',
    label: 'BLK',
    labelColor: '#d9eeff',
    icon: 'block',
  },
  {
    key: MOBILE_BUTTON_TEXTURES.JUMP,
    size: 120,
    radius: 48,
    bezelColors: ['#d0f5e3', '#527366', '#1a2923'],
    domeColors: ['#3be382', '#177540', '#09301a'],
    rimGlow: 'rgba(120, 255, 175, 0.55)',
    label: 'JMP',
    labelColor: '#d9ffea',
    icon: 'jump',
  },
];

function drawButtonTexture(ctx: CanvasRenderingContext2D, spec: ButtonArtSpec): void {
  const cx = spec.size / 2;
  const cy = spec.size / 2;
  const r = spec.radius;

  ctx.clearRect(0, 0, spec.size, spec.size);

  // Outer halo glow when specified
  if (spec.outerHalo) {
    const halo = ctx.createRadialGradient(cx, cy, r * 0.72, cx, cy, r + 11);
    halo.addColorStop(0, spec.outerHalo);
    halo.addColorStop(1, 'rgba(0, 0, 0, 0)');
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, r + 11, 0, Math.PI * 2);
    ctx.fill();
  }

  // Soft drop shadow
  ctx.save();
  ctx.fillStyle = 'rgba(0, 0, 0, 0.55)';
  ctx.beginPath();
  ctx.arc(cx, cy + 4, r + 1, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();

  // Forged metallic outer bezel
  const bezelGrad = ctx.createLinearGradient(cx - r, cy - r, cx + r, cy + r);
  bezelGrad.addColorStop(0, spec.bezelColors[0]);
  bezelGrad.addColorStop(0.5, spec.bezelColors[1]);
  bezelGrad.addColorStop(1, spec.bezelColors[2]);

  ctx.fillStyle = bezelGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fill();

  // Outer crisp edge
  ctx.strokeStyle = 'rgba(10, 12, 18, 0.9)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // 8 metallic rivets around the bezel
  const rivetDist = r - 4.5;
  for (let i = 0; i < 8; i++) {
    const angle = (i * Math.PI) / 4 + Math.PI / 8;
    const rx = cx + Math.cos(angle) * rivetDist;
    const ry = cy + Math.sin(angle) * rivetDist;
    ctx.fillStyle = 'rgba(12, 14, 20, 0.75)';
    ctx.beginPath();
    ctx.arc(rx, ry, 2.3, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(255, 255, 255, 0.55)';
    ctx.beginPath();
    ctx.arc(rx - 0.5, ry - 0.5, 1.1, 0, Math.PI * 2);
    ctx.fill();
  }

  // Dark inner recess ring
  const innerR = r - 9;
  ctx.fillStyle = '#090b10';
  ctx.beginPath();
  ctx.arc(cx, cy, innerR + 1.5, 0, Math.PI * 2);
  ctx.fill();

  // Main radial dome
  const domeGrad = ctx.createRadialGradient(
    cx - innerR * 0.24,
    cy - innerR * 0.3,
    innerR * 0.08,
    cx,
    cy + innerR * 0.08,
    innerR
  );
  domeGrad.addColorStop(0, spec.domeColors[0]);
  domeGrad.addColorStop(0.58, spec.domeColors[1]);
  domeGrad.addColorStop(1, spec.domeColors[2]);

  ctx.fillStyle = domeGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, innerR, 0, Math.PI * 2);
  ctx.fill();

  // Bottom rim light
  ctx.save();
  ctx.beginPath();
  ctx.arc(cx, cy, innerR - 1, Math.PI * 0.15, Math.PI * 0.85);
  ctx.strokeStyle = spec.rimGlow;
  ctx.lineWidth = 2.5;
  ctx.stroke();
  ctx.restore();

  // Top glossy specular crescent
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(cx, cy - innerR * 0.44, innerR * 0.62, innerR * 0.28, 0, 0, Math.PI * 2);
  const specGrad = ctx.createLinearGradient(cx, cy - innerR * 0.72, cx, cy - innerR * 0.16);
  specGrad.addColorStop(0, 'rgba(255, 255, 255, 0.42)');
  specGrad.addColorStop(1, 'rgba(255, 255, 255, 0.02)');
  ctx.fillStyle = specGrad;
  ctx.fill();
  ctx.restore();

  // Iconography (shifted slightly up to leave room for crisp bottom micro-label)
  const iconY = cy - r * 0.11;
  drawIcon(ctx, spec.icon, cx, iconY, innerR, Boolean(spec.isReady));

  // Bottom micro-label
  ctx.save();
  ctx.font = `900 ${Math.round(r * 0.22)}px Impact, "Arial Black", sans-serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineWidth = 3.5;
  ctx.strokeStyle = 'rgba(0, 0, 0, 0.92)';
  ctx.strokeText(spec.label, cx, cy + innerR * 0.64);
  ctx.fillStyle = spec.labelColor;
  ctx.fillText(spec.label, cx, cy + innerR * 0.64);
  ctx.restore();
}

function drawIcon(
  ctx: CanvasRenderingContext2D,
  icon: ButtonArtSpec['icon'],
  cx: number,
  cy: number,
  innerR: number,
  isReady: boolean
): void {
  ctx.save();
  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  if (icon === 'attack') {
    // Jagged heavy-metal strike starburst + slash blade
    const spikes = 8;
    const outer = innerR * 0.48;
    const inner = innerR * 0.22;

    ctx.beginPath();
    for (let i = 0; i < spikes * 2; i++) {
      const rad = i % 2 === 0 ? outer : inner;
      const a = (i * Math.PI) / spikes - Math.PI / 8;
      const px = cx + Math.cos(a) * rad;
      const py = cy + Math.sin(a) * rad;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();
    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.85)';
    ctx.stroke();

    const grad = ctx.createLinearGradient(cx - outer, cy - outer, cx + outer, cy + outer);
    grad.addColorStop(0, '#fff7cc');
    grad.addColorStop(0.55, '#ffd147');
    grad.addColorStop(1, '#ff7722');
    ctx.fillStyle = grad;
    ctx.fill();

    // Diagonal power slash across starburst
    ctx.beginPath();
    ctx.moveTo(cx - innerR * 0.44, cy + innerR * 0.34);
    ctx.lineTo(cx + innerR * 0.44, cy - innerR * 0.36);
    ctx.lineTo(cx + innerR * 0.18, cy - innerR * 0.02);
    ctx.closePath();
    ctx.fillStyle = '#ffffff';
    ctx.fill();
  } else if (icon === 'special') {
    // Electric lightning bolt
    const s = innerR * 0.46;
    ctx.beginPath();
    ctx.moveTo(cx + s * 0.22, cy - s);
    ctx.lineTo(cx - s * 0.48, cy + s * 0.05);
    ctx.lineTo(cx - s * 0.04, cy + s * 0.05);
    ctx.lineTo(cx - s * 0.24, cy + s);
    ctx.lineTo(cx + s * 0.5, cy - s * 0.08);
    ctx.lineTo(cx + s * 0.06, cy - s * 0.08);
    ctx.closePath();

    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.88)';
    ctx.stroke();

    const grad = ctx.createLinearGradient(cx, cy - s, cx, cy + s);
    if (isReady) {
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.5, '#fff3a1');
      grad.addColorStop(1, '#ffae00');
    } else {
      grad.addColorStop(0, '#ffe29c');
      grad.addColorStop(1, '#ff8d29');
    }
    ctx.fillStyle = grad;
    ctx.fill();
  } else if (icon === 'block') {
    // Riveted heater shield
    const w = innerR * 0.44;
    const h = innerR * 0.48;
    ctx.beginPath();
    ctx.moveTo(cx, cy - h * 0.85);
    ctx.lineTo(cx + w, cy - h * 0.55);
    ctx.quadraticCurveTo(cx + w * 0.92, cy + h * 0.35, cx, cy + h * 0.92);
    ctx.quadraticCurveTo(cx - w * 0.92, cy + h * 0.35, cx - w, cy - h * 0.55);
    ctx.closePath();

    ctx.lineWidth = 5;
    ctx.strokeStyle = 'rgba(0, 0, 0, 0.85)';
    ctx.stroke();

    const grad = ctx.createLinearGradient(cx - w, cy - h, cx + w, cy + h);
    grad.addColorStop(0, '#eef7ff');
    grad.addColorStop(0.5, '#8ec6ff');
    grad.addColorStop(1, '#3162b8');
    ctx.fillStyle = grad;
    ctx.fill();

    // Inner shield ridge
    ctx.beginPath();
    ctx.moveTo(cx, cy - h * 0.62);
    ctx.lineTo(cx, cy + h * 0.66);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.65)';
    ctx.lineWidth = 2;
    ctx.stroke();
  } else if (icon === 'jump') {
    // Double upward chevrons
    const w = innerR * 0.4;
    const drawChevron = (offsetY: number, alpha: number) => {
      ctx.beginPath();
      ctx.moveTo(cx - w, cy + offsetY + w * 0.38);
      ctx.lineTo(cx, cy + offsetY - w * 0.38);
      ctx.lineTo(cx + w, cy + offsetY + w * 0.38);

      ctx.lineWidth = 8;
      ctx.strokeStyle = `rgba(0, 0, 0, ${0.82 * alpha})`;
      ctx.stroke();

      ctx.lineWidth = 4.5;
      ctx.strokeStyle = `rgba(235, 255, 245, ${alpha})`;
      ctx.stroke();
    };

    drawChevron(-innerR * 0.14, 1);
    drawChevron(innerR * 0.18, 0.82);
  }

  ctx.restore();
}

export function ensureMobileButtonTextures(scene: Phaser.Scene): void {
  for (const spec of BUTTON_SPECS) {
    if (scene.textures.exists(spec.key)) continue;
    const canvasTex = scene.textures.createCanvas(spec.key, spec.size, spec.size);
    if (!canvasTex) continue;
    const ctx = canvasTex.getContext();
    drawButtonTexture(ctx, spec);
    canvasTex.refresh();
  }
}
