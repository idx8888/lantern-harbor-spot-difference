// Shared canvas drawing primitives for the three Lantern Harbor scenes.
// Everything is procedural vector art: no images, no network, no fonts to load.

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function nextRandom() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function roundRectPath(ctx, x, y, w, h, r) {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
}

export function fillRoundRect(ctx, x, y, w, h, r, color) {
  roundRectPath(ctx, x, y, w, h, r);
  ctx.fillStyle = color;
  ctx.fill();
}

export function circle(ctx, x, y, r, color) {
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function ellipse(ctx, x, y, rx, ry, color, rotation = 0) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, rotation, 0, Math.PI * 2);
  ctx.fillStyle = color;
  ctx.fill();
}

export function polygon(ctx, points, color) {
  ctx.beginPath();
  ctx.moveTo(points[0][0], points[0][1]);
  for (let i = 1; i < points.length; i++) ctx.lineTo(points[i][0], points[i][1]);
  ctx.closePath();
  ctx.fillStyle = color;
  ctx.fill();
}

export function strokeLine(ctx, x1, y1, x2, y2, width, color) {
  ctx.beginPath();
  ctx.moveTo(x1, y1);
  ctx.lineTo(x2, y2);
  ctx.lineWidth = width;
  ctx.strokeStyle = color;
  ctx.lineCap = 'round';
  ctx.stroke();
}

export function verticalGradient(ctx, y0, y1, stops) {
  const grad = ctx.createLinearGradient(0, y0, 0, y1);
  for (const [at, color] of stops) grad.addColorStop(at, color);
  return grad;
}

export function glowDisc(ctx, x, y, r, inner, outer) {
  const grad = ctx.createRadialGradient(x, y, 0, x, y, r);
  grad.addColorStop(0, inner);
  grad.addColorStop(1, outer);
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fillStyle = grad;
  ctx.fill();
}

// A paper lantern with a warm halo. `lit=false` draws the unlit paper shell.
export function paperLantern(ctx, x, y, r, color, lit = true, flicker = 0) {
  if (lit) glowDisc(ctx, x, y, r * 3.1, 'rgba(255,190,90,0.34)', 'rgba(255,170,60,0)');
  ellipse(ctx, x, y, r * 0.82, r, lit ? color : '#5a4a63');
  ctx.save();
  ctx.strokeStyle = lit ? 'rgba(120,50,10,0.45)' : 'rgba(20,14,30,0.5)';
  ctx.lineWidth = 1.4;
  for (const k of [-0.55, -0.28, 0, 0.28, 0.55]) {
    ctx.beginPath();
    ctx.ellipse(x, y, Math.max(1.5, r * 0.82 * Math.cos(k * 1.25)), r, 0, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.restore();
  fillRoundRect(ctx, x - r * 0.34, y - r - 4, r * 0.68, 6, 2, '#3a2a1a');
  fillRoundRect(ctx, x - r * 0.34, y + r - 2, r * 0.68, 6, 2, '#3a2a1a');
  if (lit) {
    const core = 0.75 + 0.25 * Math.sin(flicker * 7 + x);
    circle(ctx, x, y, r * 0.34 * core, 'rgba(255,246,200,0.95)');
  }
  strokeLine(ctx, x, y + r + 4, x, y + r + 15, 2, '#c0392b');
  circle(ctx, x, y + r + 18, 3, '#e8b64c');
}

// A sagging string of small round bulbs between two posts.
export function bulbString(ctx, x1, y1, x2, y2, sag, count, colors, missingIndex = -1, t = 0) {
  const pointAt = (u) => [
    x1 + (x2 - x1) * u,
    y1 + (y2 - y1) * u + Math.sin(u * Math.PI) * sag,
  ];
  ctx.beginPath();
  for (let i = 0; i <= 40; i++) {
    const [px, py] = pointAt(i / 40);
    if (i === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
  }
  ctx.strokeStyle = 'rgba(24,16,34,0.85)';
  ctx.lineWidth = 2.4;
  ctx.stroke();
  const bulbs = [];
  for (let i = 0; i < count; i++) {
    const u = (i + 0.5) / count;
    const [px, py] = pointAt(u);
    bulbs.push([px, py + 11]);
    if (i === missingIndex) {
      strokeLine(ctx, px, py, px, py + 7, 2, 'rgba(24,16,34,0.9)');
      circle(ctx, px, py + 9, 3.2, '#2c2138');
      continue;
    }
    strokeLine(ctx, px, py, px, py + 5, 2, 'rgba(24,16,34,0.9)');
    const color = colors[i % colors.length];
    glowDisc(ctx, px, py + 12, 21, 'rgba(255,200,110,0.30)', 'rgba(255,190,90,0)');
    circle(ctx, px, py + 12, 6.4, color);
    circle(ctx, px - 2, py + 10, 2.1, 'rgba(255,255,240,0.9)');
  }
  return bulbs;
}

// A sitting cat silhouette with a curled tail and ear tufts.
export function sittingCat(ctx, x, y, s, color, eyeColor = '#ffd97a') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath(); // tail curling around the front
  ctx.moveTo(-14, 16);
  ctx.quadraticCurveTo(-30, 26, -12, 30);
  ctx.quadraticCurveTo(8, 33, 20, 26);
  ctx.stroke();
  ellipse(ctx, 0, 10, 17, 22, color); // body
  circle(ctx, 0, -18, 14, color); // head
  polygon(ctx, [[-13, -26], [-15, -42], [-3, -31]], color); // ears
  polygon(ctx, [[13, -26], [15, -42], [3, -31]], color);
  ellipse(ctx, -9, 30, 8, 4.5, color); // paws
  ellipse(ctx, 9, 30, 8, 4.5, color);
  circle(ctx, -5, -19, 2.1, eyeColor);
  circle(ctx, 5, -19, 2.1, eyeColor);
  ctx.restore();
}

// A little sailboat: hull, mast, mainsail with a colored stripe, jib and flag.
export function sailboat(ctx, x, y, s, opts) {
  const { hull, sail, stripe, flag, stripeOn = true } = opts;
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  strokeLine(ctx, 0, -118, 0, 6, 5, '#4a3220'); // mast
  polygon(ctx, [[4, -112], [4, -14], [64, -14]], sail); // mainsail
  if (stripeOn) polygon(ctx, [[4, -72], [4, -50], [38, -50], [24, -72]], stripe);
  polygon(ctx, [[-5, -104], [-5, -16], [-52, -16]], sail); // jib
  polygon(ctx, [[0, -118], [30, -110], [0, -101]], flag); // pennant
  polygon(ctx, [[-72, 0], [76, 0], [56, 30], [-48, 30]], hull); // hull
  fillRoundRect(ctx, -72, -6, 148, 9, 4, '#6b4a2a');
  circle(ctx, -34, 15, 6, '#ffe9c4');
  circle(ctx, -6, 15, 6, '#ffe9c4');
  circle(ctx, 22, 15, 6, '#ffe9c4');
  ctx.restore();
}

export function pineTree(ctx, x, y, s, dark = '#1d4638', light = '#2c6b50') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  fillRoundRect(ctx, -4, -16, 8, 18, 3, '#4a3220');
  polygon(ctx, [[0, -96], [30, -38], [-30, -38]], dark);
  polygon(ctx, [[0, -78], [36, -14], [-36, -14]], light);
  polygon(ctx, [[0, -58], [40, 4], [-40, 4]], dark);
  ctx.restore();
}

export function woodenCrate(ctx, x, y, w, h, base = '#8a6238') {
  fillRoundRect(ctx, x, y, w, h, 3, base);
  ctx.strokeStyle = 'rgba(52,34,16,0.75)';
  ctx.lineWidth = 3;
  ctx.strokeRect(x + 3, y + 3, w - 6, h - 6);
  strokeLine(ctx, x + 3, y + 3, x + w - 3, y + h - 3, 3, 'rgba(52,34,16,0.55)');
  strokeLine(ctx, x + w - 3, y + 3, x + 3, y + h - 3, 3, 'rgba(52,34,16,0.55)');
}

export function barrel(ctx, x, y, w, h) {
  ellipse(ctx, x + w / 2, y + h / 2, w / 2, h / 2, '#7a5230');
  fillRoundRect(ctx, x + 3, y + 2, w - 6, h - 4, 8, '#8a6238');
  ctx.strokeStyle = 'rgba(40,26,12,0.8)';
  ctx.lineWidth = 3;
  for (const fy of [0.18, 0.5, 0.82]) {
    ctx.beginPath();
    ctx.moveTo(x + 2, y + h * fy);
    ctx.quadraticCurveTo(x + w / 2, y + h * fy + 5, x + w - 2, y + h * fy);
    ctx.stroke();
  }
  ellipse(ctx, x + w / 2, y + 5, w / 2 - 4, 6, '#a87c4c');
}

// A standing market-goer: coat, head, hat, shopping bag.
export function marketPerson(ctx, x, y, s, coat, hat, skin = '#e8b48c') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  polygon(ctx, [[-15, 58], [-10, -6], [10, -6], [15, 58]], coat); // coat
  fillRoundRect(ctx, -15, 52, 30, 8, 3, 'rgba(0,0,0,0.22)');
  circle(ctx, 0, -20, 13, skin); // head
  ellipse(ctx, 0, -30, 19, 6, hat); // hat brim
  fillRoundRect(ctx, -11, -46, 22, 17, 6, hat); // hat crown
  strokeLine(ctx, 12, 2, 26, 30, 7, coat); // arm
  fillRoundRect(ctx, 18, 28, 20, 24, 3, '#c99a4a'); // bag
  strokeLine(ctx, 24, 28, 28, 16, 3, '#8a6238');
  ctx.restore();
}

export function starField(ctx, seed, count, width, height, t, color = 'rgba(255,246,220,') {
  const rand = mulberry32(seed);
  for (let i = 0; i < count; i++) {
    const x = rand() * width;
    const y = rand() * height;
    const r = 0.8 + rand() * 1.7;
    const tw = 0.45 + 0.55 * Math.abs(Math.sin(t * 1.6 + i * 1.7));
    circle(ctx, x, y, r, color + (0.75 * tw).toFixed(3) + ')');
  }
}

export function gull(ctx, x, y, s, color = 'rgba(30,24,48,0.85)') {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.strokeStyle = color;
  ctx.lineWidth = 3;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(-16, 0);
  ctx.quadraticCurveTo(-7, -8, 0, 0);
  ctx.quadraticCurveTo(7, -8, 16, 0);
  ctx.stroke();
  ctx.restore();
}

export function signBoard(ctx, x, y, w, h, text, board = '#3d2c1c', ink = '#ffd97a', fontPx = 25) {
  fillRoundRect(ctx, x, y, w, h, 8, board);
  ctx.strokeStyle = '#c99a4a';
  ctx.lineWidth = 2.5;
  roundRectPath(ctx, x + 4, y + 4, w - 8, h - 8, 6);
  ctx.stroke();
  ctx.fillStyle = ink;
  ctx.font = `800 ${fontPx}px Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, x + w / 2, y + h / 2 + 1);
}
