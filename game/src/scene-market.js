// Level 2 scene: "Night Market" — procedural vector painting, drawn twice
// (variant 0 and 1) with seven designed-in differences between the panels.
import {
  bulbString, circle, ellipse, fillRoundRect, glowDisc, marketPerson, mulberry32,
  paperLantern, polygon, signBoard, sittingCat, starField, strokeLine,
  verticalGradient, woodenCrate,
} from './primitives.js';

function drawNightSky(ctx, altered, t) {
  ctx.fillStyle = verticalGradient(ctx, 0, 240, [
    [0, '#131a3d'], [0.6, '#26305e'], [1, '#4a3468'],
  ]);
  ctx.fillRect(0, 0, 604, 240);
  starField(ctx, 23, 80, 604, 190, t);
  glowDisc(ctx, 66, 58, 56, 'rgba(255,240,200,0.30)', 'rgba(255,240,200,0)');
  circle(ctx, 66, 58, 21, '#f7ead0');
  circle(ctx, 80, 50, 18, '#1a2148');
  // Rooftop silhouettes behind the stalls.
  polygon(ctx, [[0, 240], [0, 176], [70, 140], [150, 176], [230, 150], [320, 182],
    [410, 146], [500, 178], [604, 150], [604, 240]], '#1d1838');
  const rand = mulberry32(41);
  for (let i = 0; i < 26; i++) {
    const x = 16 + rand() * 572;
    const y = 176 + rand() * 48;
    fillRoundRect(ctx, x, y, 9, 12, 2, rand() > 0.4 ? 'rgba(255,205,110,0.85)' : 'rgba(60,52,96,0.9)');
  }
  // Top row of big paper lanterns; the one at x=468 is gone in B (difference).
  strokeLine(ctx, 0, 58, 604, 46, 2.5, 'rgba(10,8,24,0.9)');
  const lanterns = [
    [92, 96, '#ff8fa3'], [192, 92, '#ffb35c'], [292, 90, '#7fe0d4'],
    [392, 90, '#ffd97a'], [468, 94, '#ff8fa3'], [552, 92, '#ffb35c'],
  ];
  for (const [x, y, color] of lanterns) {
    strokeLine(ctx, x, y - 34, x, y - 24, 2.5, 'rgba(10,8,24,0.9)');
    if (altered && x === 468) {
      circle(ctx, x, y - 20, 4, '#241832');
      continue;
    }
    paperLantern(ctx, x, y, 25, color, true, t + x);
  }
  // Hanging noodle sign in the middle; it loses a letter in B (difference).
  strokeLine(ctx, 252, 104, 252, 136, 3, '#241832');
  strokeLine(ctx, 352, 104, 352, 136, 3, '#241832');
  signBoard(ctx, 222, 136, 160, 44, altered ? 'NOODLE' : 'NOODLES', '#4a2430', '#ffe9c4', 27);
}

function stripedAwning(ctx, x, y, w, colors) {
  const stripes = 8;
  for (let i = 0; i < stripes; i++) {
    const sx = x + (w / stripes) * i;
    const sw = w / stripes;
    polygon(ctx, [
      [sx + 14, y], [sx + sw + 14, y], [sx + sw, y + 58], [sx, y + 58],
    ], colors[i % colors.length]);
    circle(ctx, sx + sw / 2, y + 58, sw / 2, colors[i % colors.length]);
  }
  fillRoundRect(ctx, x + 8, y - 8, w - 2, 12, 5, 'rgba(20,14,34,0.55)');
}

function fruitPile(ctx, x, y, color, leafColor) {
  const rows = [[0, 0, 5], [-26, 14, 4], [26, 14, 4], [-13, -14, 4], [13, -14, 4], [0, -28, 3]];
  for (const [dx, dy, n] of rows) {
    for (let i = 0; i < n; i++) {
      const fx = x + dx + (i - (n - 1) / 2) * 19;
      const fy = y + dy;
      circle(ctx, fx, fy, 11, color);
      circle(ctx, fx - 3.5, fy - 3.5, 3.4, 'rgba(255,255,240,0.55)');
      ellipse(ctx, fx + 4, fy - 11, 5, 2.6, leafColor, -0.6);
    }
  }
}

function drawStall(ctx, x, awningColors, interior) {
  fillRoundRect(ctx, x, 252, 260, 278, 6, interior);
  fillRoundRect(ctx, x + 10, 262, 240, 168, 6, 'rgba(255,190,110,0.13)');
  stripedAwning(ctx, x - 6, 196, 272, awningColors);
  fillRoundRect(ctx, x - 2, 252, 10, 278, 3, '#4a3220');
  fillRoundRect(ctx, x + 252, 252, 10, 278, 3, '#4a3220');
  fillRoundRect(ctx, x - 8, 428, 276, 16, 5, '#6b4a2a'); // counter top
  fillRoundRect(ctx, x + 2, 444, 256, 86, 5, '#54402c'); // counter front
  for (let px = x + 22; px < x + 250; px += 38) {
    strokeLine(ctx, px, 450, px, 524, 3, 'rgba(30,20,12,0.5)');
  }
}

function hangingStar(ctx, x, y, color) {
  strokeLine(ctx, x, y - 52, x, y - 20, 2.5, 'rgba(10,8,24,0.9)');
  glowDisc(ctx, x, y, 44, 'rgba(255,215,130,0.35)', 'rgba(255,215,130,0)');
  const points = [];
  for (let i = 0; i < 10; i++) {
    const angle = -Math.PI / 2 + (i * Math.PI) / 5;
    const r = i % 2 === 0 ? 24 : 10.5;
    points.push([x + Math.cos(angle) * r, y + Math.sin(angle) * r]);
  }
  polygon(ctx, points, color);
  circle(ctx, x, y, 4.5, '#fff6e0');
}

function drawGoods(ctx, altered, t) {
  // Left stall: fruit. The big pile is oranges in A, apples in B (difference).
  fruitPile(ctx, 128, 404, altered ? '#d64550' : '#f28c38', '#3f7d4e');
  fruitPile(ctx, 226, 412, '#f2d13c', '#3f7d4e');
  fruitPile(ctx, 56, 416, '#8e5ea2', '#3f7d4e');
  // Jars and bottles on the left shelf.
  fillRoundRect(ctx, 44, 330, 208, 9, 4, '#6b4a2a');
  const jarColors = ['#c65d4e', '#2ec4b6', '#f2b95c', '#8e5ea2', '#7fb069', '#e88ca0'];
  jarColors.forEach((color, i) => {
    const jx = 58 + i * 34;
    fillRoundRect(ctx, jx, 296, 24, 34, 7, color);
    fillRoundRect(ctx, jx + 5, 288, 14, 9, 3, '#3d2c1c');
    fillRoundRect(ctx, jx + 4, 306, 7, 18, 3, 'rgba(255,255,240,0.4)');
  });
  // Vendor behind the left counter.
  circle(ctx, 170, 366, 17, '#e8b48c');
  ellipse(ctx, 170, 352, 24, 7, '#2ec4b6');
  fillRoundRect(ctx, 156, 330, 28, 22, 8, '#2ec4b6');
  polygon(ctx, [[146, 428], [154, 384], [186, 384], [194, 428]], '#7a3b4f');
  fillRoundRect(ctx, 158, 390, 24, 38, 4, '#f2e4c8');

  // Right stall: fabric rolls, bowls and a steaming noodle pot.
  const fabrics = ['#e63946', '#2ec4b6', '#f2b95c', '#8e5ea2', '#457b9d'];
  fabrics.forEach((color, i) => {
    const fx = 352 + i * 30;
    fillRoundRect(ctx, fx, 322, 22, 106, 9, color);
    ellipse(ctx, fx + 11, 324, 11, 5, 'rgba(255,255,240,0.5)');
    strokeLine(ctx, fx + 4, 344, fx + 18, 344, 3, 'rgba(0,0,0,0.22)');
  });
  fillRoundRect(ctx, 344, 428 - 6, 170, 8, 4, '#6b4a2a');
  for (let i = 0; i < 4; i++) {
    const bx = 368 + i * 44;
    polygon(ctx, [[bx - 17, 404], [bx + 17, 404], [bx + 10, 424], [bx - 10, 424]], '#f2e4c8');
    ellipse(ctx, bx, 404, 17, 5, '#e8a13c');
    ctx.beginPath();
    ctx.moveTo(bx, 396);
    ctx.quadraticCurveTo(bx - 6, 382, bx + 2, 370 + Math.sin(t * 2.4 + i * 2) * 2.5);
    ctx.strokeStyle = 'rgba(255,240,220,0.6)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  // Vendor behind the right counter.
  circle(ctx, 540, 366, 17, '#c98a5e');
  ellipse(ctx, 540, 352, 24, 7, '#e63946');
  fillRoundRect(ctx, 526, 330, 28, 22, 8, '#e63946');
  polygon(ctx, [[516, 428], [524, 384], [556, 384], [564, 428]], '#274156');
  fillRoundRect(ctx, 528, 390, 24, 38, 4, '#f2e4c8');

  // Hanging star by the left stall: gold in A, teal in B (difference).
  hangingStar(ctx, 66, 322, altered ? '#2ec4b6' : '#ffd97a');
  paperLantern(ctx, 262, 300, 17, '#ff8fa3', true, t + 3);
  paperLantern(ctx, 342, 300, 17, '#7fe0d4', true, t + 5);
}

function drawGround(ctx, altered, t) {
  ctx.fillStyle = verticalGradient(ctx, 530, 620, [[0, '#3a2c4e'], [1, '#241832']]);
  ctx.fillRect(0, 530, 604, 90);
  const rand = mulberry32(97);
  for (let i = 0; i < 70; i++) {
    const x = rand() * 604;
    const y = 538 + rand() * 74;
    ellipse(ctx, x, y, 13 + rand() * 15, 4.5 + rand() * 3, `rgba(190,170,230,${0.08 + rand() * 0.12})`);
  }
  ellipse(ctx, 302, 592, 120, 13, 'rgba(255,190,110,0.13)'); // lantern puddle
  ellipse(ctx, 120, 576, 66, 9, 'rgba(255,143,163,0.12)');
  // Center shopper; the hat is crimson in A, blue in B (difference).
  ellipse(ctx, 302, 534, 44, 8, 'rgba(0,0,0,0.4)');
  marketPerson(ctx, 302, 472, 1.08, '#31556e', altered ? '#457b9d' : '#e63946');
  // Crates and a stool; a cat sits by the right stall only in B (difference).
  woodenCrate(ctx, 36, 552, 56, 48);
  woodenCrate(ctx, 516, 556, 58, 46, '#9a7040');
  fillRoundRect(ctx, 216, 556, 44, 10, 4, '#8a3b4f');
  strokeLine(ctx, 224, 566, 220, 598, 5, '#4a3220');
  strokeLine(ctx, 252, 566, 256, 598, 5, '#4a3220');
  if (altered) sittingCat(ctx, 458, 548, 0.98, '#171126');
  paperLantern(ctx, 560, 512, 15, '#ffb35c', true, t + 7);
  paperLantern(ctx, 44, 512, 15, '#7fe0d4', true, t + 9);
}

export function drawMarketScene(ctx, variant, t) {
  const altered = variant === 1;
  ctx.fillStyle = '#241a3d';
  ctx.fillRect(0, 0, 604, 620);
  drawNightSky(ctx, altered, t);
  // Left awning stripes are teal in A and violet in B (difference).
  drawStall(ctx, 28, altered ? ['#8e5ea2', '#f2e4c8'] : ['#2a9d8f', '#f2e4c8'], '#3d2c4e');
  drawStall(ctx, 316, ['#c65d4e', '#f2e4c8'], '#43304a');
  drawGoods(ctx, altered, t);
  drawGround(ctx, altered, t);
  bulbString(ctx, 24, 196, 580, 196, 26, 13,
    ['#ffd97a', '#ff8fa3', '#7fe0d4'], -1, t);
}
