import { GradientConfig } from './presets';

export function renderGradientPreview(
  canvas: HTMLCanvasElement,
  config: GradientConfig
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;

  ctx.clearRect(0, 0, w, h);

  if (config.stops.length === 0) {
    ctx.fillStyle = '#222';
    ctx.fillRect(0, 0, w, h);
    return;
  }

  const stops = config.stops
    .map(s => ({ color: s.color, pos: Math.max(0, Math.min(100, s.position)) / 100 }))
    .sort((a, b) => a.pos - b.pos);

  // Ensure first and last stops
  if (stops[0].pos > 0) stops.unshift({ ...stops[0], pos: 0 });
  if (stops[stops.length - 1].pos < 1) stops.push({ ...stops[stops.length - 1], pos: 1 });

  switch (config.type) {
    case 'linear':
      renderLinearGradient(ctx, w, h, config.angle, stops);
      break;
    case 'radial':
      renderRadialGradient(ctx, w, h, stops);
      break;
    case 'conic':
      renderConicGradient(ctx, w, h, config.angle, stops);
      break;
  }
}

function renderLinearGradient(
  ctx: CanvasRenderingContext2D,
  w: number, h: number,
  angle: number,
  stops: { color: string; pos: number }[]
) {
  const rad = ((angle - 90) * Math.PI) / 180;
  const len = Math.sqrt(w * w + h * h) / 2;
  const cx = w / 2;
  const cy = h / 2;

  const x0 = cx + len * Math.cos(rad + Math.PI);
  const y0 = cy + len * Math.sin(rad + Math.PI);
  const x1 = cx + len * Math.cos(rad);
  const y1 = cy + len * Math.sin(rad);

  const gradient = ctx.createLinearGradient(x0, y0, x1, y1);
  stops.forEach(s => gradient.addColorStop(s.pos, s.color));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);
}

function renderRadialGradient(
  ctx: CanvasRenderingContext2D,
  w: number, h: number,
  stops: { color: string; pos: number }[]
) {
  const cx = w / 2;
  const cy = h / 2;
  const r = Math.max(w, h) / 2;

  const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
  stops.forEach(s => gradient.addColorStop(s.pos, s.color));
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, w, h);
}

function renderConicGradient(
  ctx: CanvasRenderingContext2D,
  w: number, h: number,
  angle: number,
  stops: { color: string; pos: number }[]
) {
  const cx = w / 2;
  const cy = h / 2;
  const r = Math.max(w, h) / 2;

  // For conic gradients, draw as pie slices via canvas arcs
  const startAngle = ((angle - 90) * Math.PI) / 180;

  for (let i = 0; i < stops.length - 1; i++) {
    const s = stops[i];
    const e = stops[i + 1];
    const a0 = startAngle + s.pos * Math.PI * 2;
    const a1 = startAngle + e.pos * Math.PI * 2;

    ctx.beginPath();
    ctx.moveTo(cx, cy);
    ctx.arc(cx, cy, r, a0, a1);
    ctx.closePath();

    // Create a small gradient for smooth transition
    const midR = (s.pos + e.pos) / 2;
    const midAngle = startAngle + midR * Math.PI * 2;
    const gx = cx + r * 0.5 * Math.cos(midAngle);
    const gy = cy + r * 0.5 * Math.sin(midAngle);

    const grad = ctx.createRadialGradient(cx, cy, 0, cx, cy, r);
    grad.addColorStop(0, s.color);
    grad.addColorStop(1, e.color);
    ctx.fillStyle = grad;
    ctx.fill();
  }
}

export function renderAngleDial(
  canvas: HTMLCanvasElement,
  angle: number,
  stops: { color: string }[]
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  const w = canvas.width;
  const h = canvas.height;
  const cx = w / 2;
  const cy = h / 2;
  const r = Math.min(w, h) / 2 - 6;

  ctx.clearRect(0, 0, w, h);

  // Background circle
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,255,255,0.1)';
  ctx.lineWidth = 2;
  ctx.stroke();

  // Tick marks
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 - Math.PI / 2;
    const inner = r * 0.8;
    const outer = r;
    ctx.beginPath();
    ctx.moveTo(cx + inner * Math.cos(a), cy + inner * Math.sin(a));
    ctx.lineTo(cx + outer * Math.cos(a), cy + outer * Math.sin(a));
    ctx.strokeStyle = 'rgba(255,255,255,0.15)';
    ctx.lineWidth = 1;
    ctx.stroke();
  }

  // Angle line
  const rad = ((angle - 90) * Math.PI) / 180;
  const lx = cx + r * Math.cos(rad);
  const ly = cy + r * Math.sin(rad);

  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(lx, ly);
  ctx.strokeStyle = '#6c63ff';
  ctx.lineWidth = 2.5;
  ctx.stroke();

  // Dot at end
  ctx.beginPath();
  ctx.arc(lx, ly, 4, 0, Math.PI * 2);
  ctx.fillStyle = '#6c63ff';
  ctx.fill();

  // Center dot
  ctx.beginPath();
  ctx.arc(cx, cy, 3, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.5)';
  ctx.fill();
}

export function renderPresetThumbnail(
  canvas: HTMLCanvasElement,
  config: GradientConfig
) {
  renderGradientPreview(canvas, config);
}
