// Level 3 scene: "Lighthouse Cove" — procedural vector painting, drawn twice
// (variant 0 and 1) with seven designed-in differences between the panels.
import {
  circle, ellipse, fillRoundRect, glowDisc, gull, mulberry32,
  paperLantern, pineTree, polygon, sailboat, signBoard, starField, strokeLine,
  verticalGradient, woodenCrate,
} from './primitives.js';

function drawDawnSky(ctx, altered, t) {
  ctx.fillStyle = verticalGradient(ctx, 0, 400, [
    [0, '#274156'], [0.45, '#4a7a8c'], [0.78, '#e88ca0'], [1, '#f7c59f'],
  ]);
  ctx.fillRect(0, 0, 604, 420);
  starField(ctx, 53, 34, 604, 130, t);
  glowDisc(ctx, 112, 92, 62, 'rgba(255,240,200,0.28)', 'rgba(255,240,200,0)');
  circle(ctx, 112, 92, 23, '#f7ead0');
  circle(ctx, 126, 84, 20, '#33566e');
  // Sun just clearing the horizon, clouds catching pink light.
  glowDisc(ctx, 330, 408, 150, 'rgba(255,190,130,0.5)', 'rgba(255,170,110,0)');
  circle(ctx, 330, 408, 40, '#ffe3ae');
  const cloud = (x, y, s, color) => {
    ellipse(ctx, x, y, 66 * s, 14 * s, color);
    ellipse(ctx, x - 36 * s, y + 6 * s, 42 * s, 10 * s, color);
    ellipse(ctx, x + 40 * s, y + 5 * s, 46 * s, 11 * s, color);
  };
  cloud(210, 150, 1, 'rgba(70,90,120,0.65)');
  cloud(452, 96, 0.8, 'rgba(70,90,120,0.55)');
  cloud(140, 238, 0.85, 'rgba(232,140,160,0.45)');
  cloud(520, 196, 0.7, 'rgba(232,140,160,0.4)');
  // Gulls; the one at (322, 118) is only in panel A (difference).
  gull(ctx, 238, 92, 0.9, 'rgba(24,34,52,0.9)');
  gull(ctx, 402, 150, 0.7, 'rgba(24,34,52,0.85)');
  gull(ctx, 176, 196, 0.6, 'rgba(24,34,52,0.8)');
  if (!altered) gull(ctx, 322, 118, 1.05, 'rgba(24,34,52,0.95)');
}

function drawLighthouse(ctx, altered, t) {
  // Rocky point and the tower; its middle band changes color in B (difference).
  polygon(ctx, [[392, 620], [408, 452], [452, 404], [540, 404], [588, 470], [604, 620]], '#4a4258');
  polygon(ctx, [[408, 452], [452, 404], [500, 404], [470, 620], [392, 620]], '#5a5068');
  const sway = Math.sin(t * 0.5) * 14;
  const beam = ctx.createLinearGradient(476, 0, 110, 0);
  beam.addColorStop(0, 'rgba(255,236,170,0.30)');
  beam.addColorStop(1, 'rgba(255,236,170,0)');
  polygon(ctx, [[476, 128], [110, 190 + sway], [110, 276 + sway]], beam);
  polygon(ctx, [[476, 128], [604, 84], [604, 168]], 'rgba(255,236,170,0.14)');
  // Tapered tower with bands.
  const bands = [
    [150, 196, '#f2e4c8'], [196, 252, altered ? '#2a9d8f' : '#c65d4e'],
    [252, 308, '#f2e4c8'], [308, 364, '#c65d4e'], [364, 412, '#f2e4c8'],
  ];
  for (const [y0, y1, color] of bands) {
    const w0 = 30 + (y0 - 150) * 0.075;
    const w1 = 30 + (y1 - 150) * 0.075;
    polygon(ctx, [[476 - w0, y0], [476 + w0, y0], [476 + w1, y1], [476 - w1, y1]], color);
  }
  fillRoundRect(ctx, 476 - 13, 268, 26, 34, 10, '#274156'); // tower window
  glowDisc(ctx, 476, 285, 26, 'rgba(255,205,110,0.35)', 'rgba(255,205,110,0)');
  fillRoundRect(ctx, 476 - 15, 372, 30, 40, 12, '#3d2c1c'); // door
  circle(ctx, 484, 394, 3, '#e8b64c');
  // Gallery, lamp room and roof.
  fillRoundRect(ctx, 432, 140, 88, 12, 5, '#274156');
  for (let x = 438; x <= 514; x += 11) strokeLine(ctx, x, 140, x, 124, 3, '#274156');
  strokeLine(ctx, 434, 124, 518, 124, 4, '#274156');
  glowDisc(ctx, 476, 112, 58, 'rgba(255,236,170,0.75)', 'rgba(255,220,140,0)');
  fillRoundRect(ctx, 456, 92, 40, 34, 5, '#ffe9a8');
  strokeLine(ctx, 469, 92, 469, 126, 3.5, '#274156');
  strokeLine(ctx, 483, 92, 483, 126, 3.5, '#274156');
  polygon(ctx, [[448, 94], [476, 62], [504, 94]], '#8a3b4f');
  circle(ctx, 476, 58, 5, '#e8b64c');
  // Path lanterns down the point.
  paperLantern(ctx, 430, 452, 13, '#ffb35c', true, t + 1);
  paperLantern(ctx, 516, 486, 13, '#ff8fa3', true, t + 3);
  paperLantern(ctx, 452, 528, 13, '#7fe0d4', true, t + 5);
}

function drawCottage(ctx, altered, t) {
  // Grassy headland on the left.
  polygon(ctx, [[0, 620], [0, 392], [70, 348], [210, 336], [300, 392], [284, 452], [214, 524], [192, 620]], '#2c5e4a');
  polygon(ctx, [[0, 392], [70, 348], [210, 336], [300, 392], [262, 404], [120, 386], [0, 424]], '#3a7a5c');
  // Pines; the tall one at the left edge is gone in B (difference).
  if (!altered) pineTree(ctx, 58, 338, 1.08);
  pineTree(ctx, 268, 392, 0.82);
  pineTree(ctx, 28, 452, 0.72, '#173d2e', '#245c44');
  pineTree(ctx, 300, 452, 0.6, '#173d2e', '#245c44');
  // Keeper's cottage with a smoking chimney (smoke gone in B: difference).
  fillRoundRect(ctx, 196, 322, 18, 44, 3, '#7a4a42');
  if (!altered) {
    const puff = (x, y, r, a) => circle(ctx, x, y, r, `rgba(245,240,235,${a})`);
    puff(205, 312, 11, 0.85);
    puff(214, 292, 15, 0.7);
    puff(228, 268 + Math.sin(t * 1.3) * 2, 19, 0.5);
    puff(248, 244, 24, 0.32);
  }
  fillRoundRect(ctx, 84, 366, 142, 104, 6, '#f2e4c8');
  polygon(ctx, [[72, 372], [155, 312], [238, 372]], '#8a3b4f');
  polygon(ctx, [[72, 372], [155, 312], [238, 372], [224, 372], [155, 324], [86, 372]], '#a84a5e');
  // Cottage window: lit in A, dark in B (difference).
  if (!altered) glowDisc(ctx, 148, 398, 40, 'rgba(255,205,110,0.5)', 'rgba(255,205,110,0)');
  fillRoundRect(ctx, 128, 378, 40, 40, 5, altered ? '#33566e' : '#ffd97a');
  strokeLine(ctx, 148, 378, 148, 418, 3.5, '#6b4a2a');
  strokeLine(ctx, 128, 398, 168, 398, 3.5, '#6b4a2a');
  ctx.strokeStyle = '#6b4a2a';
  ctx.lineWidth = 4;
  ctx.strokeRect(128, 378, 40, 40);
  fillRoundRect(ctx, 188, 404, 32, 66, 12, '#31556e'); // door
  circle(ctx, 212, 438, 3.5, '#e8b64c');
  fillRoundRect(ctx, 96, 428, 30, 30, 4, '#ffe9a8'); // small window
  strokeLine(ctx, 111, 428, 111, 458, 3, '#6b4a2a');
  // Flower boxes and a winding path to the cove.
  for (let i = 0; i < 7; i++) {
    circle(ctx, 96 + i * 18, 476, 5, ['#ff8fa3', '#ffd97a', '#e88ca0'][i % 3]);
    circle(ctx, 104 + i * 18, 486, 4, ['#ffd97a', '#ff8fa3', '#fff6e0'][i % 3]);
  }
  polygon(ctx, [[196, 470], [222, 470], [238, 548], [248, 620], [196, 620], [202, 540]], '#c9b18a');
  signBoard(ctx, 92, 504, 92, 34, 'COVE', '#3d2c1c', '#ffd97a', 21);
  strokeLine(ctx, 138, 538, 138, 574, 5, '#4a3220');
}

function drawSeaWater(ctx, t) {
  ctx.fillStyle = verticalGradient(ctx, 452, 620, [
    [0, '#3a7a8c'], [0.4, '#2a5e78'], [1, '#1d4258'],
  ]);
  ctx.fillRect(196, 452, 408, 168);
  polygon(ctx, [[196, 452], [604, 452], [604, 620], [300, 620], [252, 540]], '#2a5e78');
  const rand = mulberry32(67);
  for (let i = 0; i < 64; i++) {
    const x = 220 + rand() * 372;
    const y = 462 + rand() * 146;
    const len = 12 + rand() * 34;
    const warm = Math.abs(x - 330) < 70;
    strokeLine(ctx, x, y, x + len, y, 2.4,
      warm ? `rgba(255,205,140,${0.25 + rand() * 0.35})` : `rgba(190,230,240,${0.12 + rand() * 0.2})`);
  }
  // Foam scallops along the shore.
  for (let i = 0; i < 9; i++) {
    const x = 268 + i * 40 + Math.sin(t * 1.8 + i) * 4;
    ctx.beginPath();
    ctx.ellipse(x, 606, 24, 7, 0, Math.PI, Math.PI * 2);
    ctx.strokeStyle = 'rgba(240,250,250,0.65)';
    ctx.lineWidth = 3.5;
    ctx.stroke();
  }
}

function drawCoveForeground(ctx, altered, t) {
  // Little boat; its pennant changes color in B (difference).
  ellipse(ctx, 252, 572, 72, 9, 'rgba(8,20,34,0.4)');
  sailboat(ctx, 252, 540, 0.8, {
    hull: '#8a3b4f', sail: '#fdf3d8', stripe: '#2a9d8f',
    flag: altered ? '#2ec4b6' : '#e63946',
  });
  // Foreground rock with a seal in A, empty in B (difference).
  polygon(ctx, [[306, 592], [330, 548], [392, 536], [438, 566], [446, 592]], '#55496a');
  polygon(ctx, [[330, 548], [392, 536], [420, 556], [348, 566]], '#6a5c82');
  ellipse(ctx, 376, 596, 84, 10, 'rgba(240,250,250,0.35)');
  if (!altered) {
    ctx.save();
    ctx.translate(366, 530);
    ellipse(ctx, 0, 0, 46, 19, '#8494ac', -0.12); // body
    circle(ctx, 40, -14, 15, '#8d9ab0'); // head
    circle(ctx, 45, -17, 2.6, '#1d2432');
    ellipse(ctx, 54, -9, 7, 5, '#aab6c8'); // muzzle
    polygon(ctx, [[-40, -4], [-64, -18], [-58, 4]], '#6a788e'); // tail flippers
    ellipse(ctx, 6, 12, 17, 6, '#6a788e', 0.4); // front flipper
    for (let i = 0; i < 9; i++) circle(ctx, -30 + i * 8, -8 + (i % 3) * 6, 2.4, 'rgba(50,62,84,0.5)');
    ctx.restore();
  }
  woodenCrate(ctx, 36, 556, 54, 46);
  paperLantern(ctx, 118, 560, 14, '#ffb35c', true, t + 2);
  strokeLine(ctx, 118, 620, 118, 576, 5, '#33241a');
}

export function drawLighthouseScene(ctx, variant, t) {
  const altered = variant === 1;
  drawDawnSky(ctx, altered, t);
  drawSeaWater(ctx, t);
  drawCottage(ctx, altered, t);
  drawLighthouse(ctx, altered, t);
  drawCoveForeground(ctx, altered, t);
}
