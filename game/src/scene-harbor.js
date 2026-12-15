// Level 1 scene: "Harbor at Dusk" — procedural vector painting, drawn twice
// (variant 0 and 1) with seven designed-in differences between the panels.
import {
  barrel, bulbString, circle, ellipse, fillRoundRect, glowDisc, gull, mulberry32,
  paperLantern, polygon, sailboat, signBoard, sittingCat, starField, strokeLine,
  verticalGradient, woodenCrate,
} from './primitives.js';

function drawSky(ctx, altered, t) {
  ctx.fillStyle = verticalGradient(ctx, 0, 360, [
    [0, '#2c2150'], [0.42, '#6b3a6e'], [0.72, '#c65d4e'], [1, '#f2a65a'],
  ]);
  ctx.fillRect(0, 0, 604, 362);
  starField(ctx, 11, 46, 604, 150, t);
  // Moon: full in panel A, crescent in panel B (difference).
  glowDisc(ctx, 508, 76, 74, 'rgba(255,240,200,0.35)', 'rgba(255,240,200,0)');
  circle(ctx, 508, 76, 30, '#f7ead0');
  circle(ctx, 498, 66, 6, 'rgba(210,190,150,0.7)');
  circle(ctx, 518, 86, 4.5, 'rgba(210,190,150,0.7)');
  if (altered) circle(ctx, 526, 66, 26, '#3a2a5c');
  // Low sun and drifting clouds.
  glowDisc(ctx, 104, 318, 120, 'rgba(255,190,110,0.55)', 'rgba(255,160,80,0)');
  circle(ctx, 104, 318, 34, '#ffd97a');
  const cloud = (x, y, s, color) => {
    ellipse(ctx, x, y, 62 * s, 15 * s, color);
    ellipse(ctx, x - 34 * s, y + 6 * s, 40 * s, 11 * s, color);
    ellipse(ctx, x + 38 * s, y + 5 * s, 44 * s, 12 * s, color);
  };
  cloud(170, 92, 1, 'rgba(70,44,96,0.75)');
  cloud(392, 140, 0.8, 'rgba(96,52,104,0.7)');
  cloud(96, 196, 0.9, 'rgba(150,72,96,0.55)');
  cloud(486, 214, 0.75, 'rgba(150,72,96,0.5)');
  gull(ctx, 238, 118, 1);
  gull(ctx, 286, 96, 0.75);
  gull(ctx, 196, 150, 0.6);
}

function drawTown(ctx, altered) {
  // Distant headland, then a row of harbor houses with lit windows.
  polygon(ctx, [[0, 362], [0, 300], [90, 262], [210, 292], [330, 268], [470, 300], [604, 276], [604, 362]], '#3d2c56');
  const houses = [
    { x: 18, w: 86, top: 252, color: '#4a3468', roof: '#2c1f42' },
    { x: 104, w: 92, top: 232, color: '#5a3d63', roof: '#33224a' },
    { x: 196, w: 78, top: 262, color: '#46315e', roof: '#2c1f42' },
    { x: 274, w: 96, top: 222, color: '#63436b', roof: '#382650' },
    { x: 370, w: 84, top: 248, color: '#4a3468', roof: '#2c1f42' },
    { x: 454, w: 76, top: 236, color: '#573b66', roof: '#33224a' },
    { x: 530, w: 74, top: 258, color: '#46315e', roof: '#2c1f42' },
  ];
  const rand = mulberry32(77);
  for (const house of houses) {
    fillRoundRect(ctx, house.x, house.top, house.w, 362 - house.top, 3, house.color);
    polygon(ctx, [
      [house.x - 6, house.top + 4], [house.x + house.w / 2, house.top - 30],
      [house.x + house.w + 6, house.top + 4],
    ], house.roof);
    for (let wy = house.top + 24; wy < 344; wy += 34) {
      for (let wx = house.x + 14; wx < house.x + house.w - 16; wx += 28) {
        const lit = rand() > 0.38;
        // The window at (148, 286) is lit in A and dark in B (difference).
        const isDiffWindow = Math.abs(wx + 7 - 148) < 15 && Math.abs(wy + 9 - 286) < 18;
        const on = isDiffWindow ? !altered : lit;
        if (on) glowDisc(ctx, wx + 7, wy + 9, 20, 'rgba(255,205,110,0.35)', 'rgba(255,205,110,0)');
        fillRoundRect(ctx, wx, wy, 14, 18, 2, on ? '#ffd97a' : '#2c213f');
        strokeLine(ctx, wx + 7, wy, wx + 7, wy + 18, 1.6, 'rgba(60,40,20,0.6)');
      }
    }
  }
  // Rooftop flag: crimson in A, teal in B (difference).
  strokeLine(ctx, 306, 196, 306, 148, 4, '#241832');
  polygon(ctx, [[306, 150], [342, 160], [306, 176]], altered ? '#2ec4b6' : '#e63946');
  circle(ctx, 306, 146, 4.5, '#e8b64c');
}

function drawWater(ctx, t) {
  ctx.fillStyle = verticalGradient(ctx, 362, 512, [
    [0, '#7a4468'], [0.35, '#4a3468'], [1, '#26355e'],
  ]);
  ctx.fillRect(0, 362, 604, 150);
  // Sun glitter path and lantern reflections.
  const rand = mulberry32(31);
  for (let i = 0; i < 90; i++) {
    const y = 370 + rand() * 132;
    const spread = 14 + (y - 362) * 0.55;
    const x = 104 + (rand() - 0.5) * 2 * spread + Math.sin(t * 2 + i) * 3;
    const len = 8 + rand() * 26;
    strokeLine(ctx, x - len / 2, y, x + len / 2, y, 2.4, `rgba(255,${170 + Math.floor(rand() * 50)},110,${0.25 + rand() * 0.4})`);
  }
  for (let i = 0; i < 46; i++) {
    const x = rand() * 604;
    const y = 372 + rand() * 128;
    const len = 10 + rand() * 30;
    strokeLine(ctx, x, y, x + len, y, 2, `rgba(170,200,255,${0.10 + rand() * 0.16})`);
  }
}

function drawBoats(ctx, altered, t) {
  const bob = Math.sin(t * 1.4) * 2.5;
  // Small boat left, big boat center (sail stripe difference), rowboat right.
  sailboat(ctx, 216, 456 + bob, 0.55, {
    hull: '#7a3b4f', sail: '#f2e4c8', stripe: '#2ec4b6', flag: '#f2b95c',
  });
  ellipse(ctx, 330, 508, 96, 10, 'rgba(10,10,30,0.35)');
  sailboat(ctx, 330, 468 + bob * 0.7, 1.02, {
    hull: '#274156', sail: '#fdf3d8', stripe: '#e63946', flag: '#ffd97a',
    stripeOn: !altered,
  });
  // Mooring post with a lantern at the dock edge.
  strokeLine(ctx, 552, 512, 552, 428, 7, '#33241a');
  strokeLine(ctx, 552, 432, 528, 446, 5, '#33241a');
  paperLantern(ctx, 524, 462, 14, '#ffb35c', true, t);
  ellipse(ctx, 500, 492, 52, 7, 'rgba(170,200,255,0.18)');
}

function drawDock(ctx, altered, t) {
  // Plank dock across the foreground.
  ctx.fillStyle = verticalGradient(ctx, 506, 620, [[0, '#5d4230'], [1, '#3d2a1e']]);
  ctx.fillRect(0, 506, 604, 114);
  for (let x = 0; x < 604; x += 52) strokeLine(ctx, x, 506, x - 14, 620, 3, 'rgba(30,20,12,0.55)');
  strokeLine(ctx, 0, 540, 604, 540, 3, 'rgba(30,20,12,0.4)');
  strokeLine(ctx, 0, 578, 604, 578, 3, 'rgba(30,20,12,0.4)');
  ellipse(ctx, 118, 512, 120, 12, 'rgba(255,190,110,0.14)');

  // Tea stall on the left; its sign gains a letter in B (difference).
  fillRoundRect(ctx, 34, 486, 10, 112, 3, '#4a3220');
  fillRoundRect(ctx, 196, 486, 10, 112, 3, '#4a3220');
  polygon(ctx, [[22, 492], [120, 458], [218, 492]], '#8a3b4f');
  polygon(ctx, [[22, 492], [120, 458], [218, 492], [206, 492], [120, 466], [34, 492]], '#a84a5e');
  signBoard(ctx, 33, 430, 170, 44, altered ? 'HARBOR TEAS' : 'HARBOR TEA', '#3d2c1c', '#ffd97a', 18);
  strokeLine(ctx, 58, 430, 58, 474, 3, '#2c1f14');
  strokeLine(ctx, 178, 430, 178, 474, 3, '#2c1f14');
  fillRoundRect(ctx, 44, 536, 152, 14, 4, '#6b4a2a'); // counter
  fillRoundRect(ctx, 52, 550, 136, 48, 4, '#54402c');
  // Teapots and cups on the counter, steam curls rising.
  for (const px of [76, 116, 156]) {
    ellipse(ctx, px, 528, 15, 11, '#c65d4e');
    circle(ctx, px, 518, 5, '#8a3b4f');
    ctx.beginPath();
    ctx.moveTo(px, 512);
    ctx.quadraticCurveTo(px - 7, 496, px + 2, 484 + Math.sin(t * 2 + px) * 2);
    ctx.strokeStyle = 'rgba(255,240,220,0.55)';
    ctx.lineWidth = 3;
    ctx.stroke();
  }
  paperLantern(ctx, 52, 512, 12, '#ff8fa3', true, t + 2);
  paperLantern(ctx, 190, 512, 12, '#ffb35c', true, t + 4);

  // Crates, barrels and the dock cat (present in A, gone in B).
  woodenCrate(ctx, 452, 548, 62, 52);
  woodenCrate(ctx, 462, 500, 52, 48, '#9a7040');
  woodenCrate(ctx, 516, 556, 58, 46, '#7a5636');
  barrel(ctx, 404, 540, 42, 60);
  barrel(ctx, 560, 528, 40, 58);
  if (!altered) sittingCat(ctx, 508, 532, 1.02, '#241832');
  // Fish drying rack and coiled rope.
  strokeLine(ctx, 238, 598, 238, 522, 5, '#4a3220');
  strokeLine(ctx, 330, 598, 330, 522, 5, '#4a3220');
  strokeLine(ctx, 232, 530, 336, 530, 4, '#4a3220');
  for (let i = 0; i < 5; i++) {
    const fx = 252 + i * 20;
    ellipse(ctx, fx, 552, 6, 15, i % 2 ? '#9db8c9' : '#7fa3b8');
    polygon(ctx, [[fx - 6, 540], [fx + 6, 540], [fx, 530]], '#5d7f96');
    circle(ctx, fx, 560, 2, '#241832');
  }
  ctx.beginPath();
  ctx.ellipse(372, 596, 34, 12, 0, 0, Math.PI * 2);
  ctx.strokeStyle = '#b08d57';
  ctx.lineWidth = 6;
  ctx.stroke();
  ctx.beginPath();
  ctx.ellipse(372, 596, 20, 7, 0, 0, Math.PI * 2);
  ctx.stroke();
}

export function drawHarborScene(ctx, variant, t) {
  const altered = variant === 1;
  drawSky(ctx, altered, t);
  drawTown(ctx, altered);
  drawWater(ctx, t);
  drawBoats(ctx, altered, t);
  drawDock(ctx, altered, t);
  // Foreground bulb string; bulb #7 is dark in B (difference).
  strokeLine(ctx, 16, 620, 16, 100, 7, '#33241a');
  strokeLine(ctx, 588, 620, 588, 84, 7, '#33241a');
  bulbString(ctx, 18, 104, 586, 88, 42, 11,
    ['#ffd97a', '#ff8fa3', '#7fe0d4', '#ffb35c'], altered ? 7 : -1, t);
}
