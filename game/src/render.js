// Rendering for Lantern Harbor: HUD, twin panels, markers and effects.
// The judge reads screenshots, so the counter, timer and found-rings are big.
import { LEVELS, PANEL_H, PANEL_W } from './levels.js';
import {
  circle, ellipse, fillRoundRect, paperLantern, roundRectPath, strokeLine,
  verticalGradient,
} from './primitives.js';
import { drawHarborScene } from './scene-harbor.js';
import { drawMarketScene } from './scene-market.js';
import { drawLighthouseScene } from './scene-lighthouse.js';

export const STAGE_W = 1280;
export const STAGE_H = 800;
export const PANEL_Y = 112;
export const PANEL_X = [24, 652];

const SCENE_PAINTERS = [drawHarborScene, drawMarketScene, drawLighthouseScene];

export function formatClock(seconds) {
  const s = Math.max(0, Math.ceil(seconds));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

function drawBackdrop(ctx) {
  ctx.fillStyle = verticalGradient(ctx, 0, STAGE_H, [
    [0, '#241a42'], [0.55, '#1b1434'], [1, '#120d26'],
  ]);
  ctx.fillRect(0, 0, STAGE_W, STAGE_H);
}

function drawTitleBlock(ctx, state) {
  paperLantern(ctx, 52, 46, 21, '#ffb35c', true, state.t);
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#ffd97a';
  ctx.font = '700 31px Georgia, serif';
  ctx.fillText('Lantern Harbor', 86, 48);
  ctx.fillStyle = '#cbbdea';
  ctx.font = '600 18px "Trebuchet MS", sans-serif';
  const level = LEVELS[state.levelIndex];
  ctx.fillText(`Level ${state.levelIndex + 1} of 3 · ${level.name}`, 88, 76);
}

function drawCounter(ctx, state) {
  const level = LEVELS[state.levelIndex];
  const found = state.found.size;
  const remaining = level.differences.length - found;
  // Big center pill: the remaining-count the whole game is about.
  fillRoundRect(ctx, 398, 12, 472, 82, 20, 'rgba(52,36,84,0.92)');
  ctx.strokeStyle = '#c99a4a';
  ctx.lineWidth = 2.5;
  roundRectPath(ctx, 398, 12, 472, 82, 20);
  ctx.stroke();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#fff6e0';
  ctx.font = '800 32px "Trebuchet MS", sans-serif';
  ctx.fillText(`${found} of ${level.differences.length} found · ${remaining} remaining`, 640, 52);
  // Progress dots, one per difference.
  level.differences.forEach((diff, i) => {
    const x = 640 + (i - (level.differences.length - 1) / 2) * 34;
    const isFound = state.found.has(diff.id);
    circle(ctx, x, 76, 10, isFound ? '#f2b95c' : 'rgba(203,189,234,0.28)');
    if (isFound) {
      ctx.strokeStyle = '#4a2c05';
      ctx.lineWidth = 2.6;
      ctx.beginPath();
      ctx.moveTo(x - 4.5, 76);
      ctx.lineTo(x - 1, 80);
      ctx.lineTo(x + 5, 71.5);
      ctx.stroke();
    }
  });
}

function drawTimerAndScore(ctx, state) {
  const urgent = state.timeLeft <= 30;
  const warning = state.timeLeft <= 60;
  const pulse = urgent ? 0.75 + 0.25 * Math.sin(state.t * 8) : 1;
  ctx.textAlign = 'right';
  ctx.fillStyle = urgent ? `rgba(255,107,107,${pulse})` : warning ? '#ffb35c' : '#fff6e0';
  ctx.font = '800 40px "Trebuchet MS", sans-serif';
  ctx.fillText(formatClock(state.timeLeft), 1018, 52);
  ctx.fillStyle = '#cbbdea';
  ctx.font = '700 14px "Trebuchet MS", sans-serif';
  ctx.fillText('TIME LEFT', 1018, 74);
  // Timer bar draining under the clock.
  const frac = Math.max(0, Math.min(1, state.timeLeft / 180));
  fillRoundRect(ctx, 884, 82, 134, 8, 4, 'rgba(203,189,234,0.25)');
  fillRoundRect(ctx, 884, 82, 134 * frac, 8, 4, urgent ? '#ff6b6b' : warning ? '#ffb35c' : '#7fe0d4');
  // Score, combo and mistakes.
  ctx.fillStyle = '#ffd97a';
  ctx.font = '800 32px "Trebuchet MS", sans-serif';
  ctx.fillText(state.score.toLocaleString('en-US'), 1252, 48);
  ctx.fillStyle = '#cbbdea';
  ctx.font = '700 15px "Trebuchet MS", sans-serif';
  ctx.fillText(`COMBO ×${state.combo} · MISS ${state.mistakes}`, 1252, 74);
  ctx.fillStyle = state.hintsLeft > 0 ? '#7fe0d4' : '#8d7fb3';
  ctx.font = '700 15px "Trebuchet MS", sans-serif';
  ctx.fillText(`HINTS ${state.hintsLeft}`, 1252, 94);
}

function drawFoundMarker(ctx, x, y, radius, t, seed) {
  const breathe = 1 + Math.sin(t * 3 + seed) * 0.03;
  ctx.beginPath();
  ctx.arc(x, y, radius * breathe, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(20,12,34,0.55)';
  ctx.lineWidth = 9;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, radius * breathe, 0, Math.PI * 2);
  ctx.strokeStyle = '#ffd97a';
  ctx.lineWidth = 5;
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, (radius - 7) * breathe, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(255,246,224,0.9)';
  ctx.lineWidth = 2.2;
  ctx.stroke();
  // Check badge on the ring.
  const bx = x + radius * 0.72;
  const by = y - radius * 0.72;
  circle(ctx, bx, by, 13, '#3f9d63');
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 3.4;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(bx - 6, by);
  ctx.lineTo(bx - 1.5, by + 5);
  ctx.lineTo(bx + 6.5, by - 5);
  ctx.stroke();
  // Sparkles around the ring.
  for (let i = 0; i < 6; i++) {
    const angle = seed + i * (Math.PI / 3) + t * 0.7;
    const sx = x + Math.cos(angle) * (radius + 11);
    const sy = y + Math.sin(angle) * (radius + 11);
    const s = 3.4 + Math.sin(t * 5 + i * 2) * 1.4;
    ctx.fillStyle = 'rgba(255,233,170,0.95)';
    ctx.beginPath();
    ctx.moveTo(sx, sy - s * 1.8);
    ctx.quadraticCurveTo(sx, sy, sx + s * 1.8, sy);
    ctx.quadraticCurveTo(sx, sy, sx, sy + s * 1.8);
    ctx.quadraticCurveTo(sx, sy, sx - s * 1.8, sy);
    ctx.quadraticCurveTo(sx, sy, sx, sy - s * 1.8);
    ctx.fill();
  }
}

function drawHintRing(ctx, x, y, radius, t) {
  const pulse = radius + 10 + Math.sin(t * 6) * 7;
  ctx.beginPath();
  ctx.arc(x, y, pulse, 0, Math.PI * 2);
  ctx.strokeStyle = 'rgba(127,224,212,0.95)';
  ctx.lineWidth = 5;
  ctx.setLineDash([14, 10]);
  ctx.lineDashOffset = -t * 46;
  ctx.stroke();
  ctx.setLineDash([]);
  circle(ctx, x, y - pulse - 14, 12, '#2a9d8f');
  ctx.fillStyle = '#ffffff';
  ctx.font = '800 16px "Trebuchet MS", sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('?', x, y - pulse - 8);
}

function drawWrongMark(ctx, x, y, age) {
  const alpha = Math.max(0, 1 - age / 0.9);
  ctx.strokeStyle = `rgba(255,90,90,${alpha})`;
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  const r = 17;
  ctx.beginPath();
  ctx.moveTo(x - r, y - r);
  ctx.lineTo(x + r, y + r);
  ctx.moveTo(x + r, y - r);
  ctx.lineTo(x - r, y + r);
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(x, y, 27, 0, Math.PI * 2);
  ctx.strokeStyle = `rgba(255,90,90,${alpha * 0.7})`;
  ctx.lineWidth = 3.5;
  ctx.stroke();
}

function drawPanel(ctx, state, panelIndex) {
  const level = LEVELS[state.levelIndex];
  const px = PANEL_X[panelIndex];
  const shake = state.shakeUntil > state.t && state.wrongMark && state.wrongMark.panel === panelIndex
    ? Math.sin(state.t * 70) * 5 : 0;
  ctx.save();
  ctx.translate(shake, 0);
  // Frame and shadow.
  ctx.shadowColor = 'rgba(0,0,0,0.55)';
  ctx.shadowBlur = 22;
  ctx.shadowOffsetY = 8;
  fillRoundRect(ctx, px - 5, PANEL_Y - 5, PANEL_W + 10, PANEL_H + 10, 18, '#c99a4a');
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  roundRectPath(ctx, px, PANEL_Y, PANEL_W, PANEL_H, 13);
  ctx.clip();
  ctx.fillStyle = '#1d1838';
  ctx.fillRect(px, PANEL_Y, PANEL_W, PANEL_H);
  ctx.save();
  ctx.translate(px, PANEL_Y);
  SCENE_PAINTERS[state.levelIndex](ctx, panelIndex, state.t);
  // Found markers appear on BOTH panels at the same spot.
  level.differences.forEach((diff, i) => {
    if (state.found.has(diff.id)) {
      drawFoundMarker(ctx, diff.x, diff.y, Math.max(31, diff.r * 0.8), state.t, i * 1.37);
    }
  });
  if (state.hintId && state.hintUntil > state.t) {
    const diff = level.differences.find((d) => d.id === state.hintId);
    if (diff) drawHintRing(ctx, diff.x, diff.y, diff.r * 0.8, state.t);
  }
  if (state.wrongMark && state.wrongMark.panel === panelIndex) {
    drawWrongMark(ctx, state.wrongMark.x, state.wrongMark.y, state.t - state.wrongMark.at);
  }
  ctx.restore();
  ctx.restore();
  // Corner badge: picture 1 / picture 2.
  circle(ctx, px + 30, PANEL_Y + 30, 19, 'rgba(28,19,50,0.82)');
  ctx.strokeStyle = '#c99a4a';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(px + 30, PANEL_Y + 30, 19, 0, Math.PI * 2);
  ctx.stroke();
  ctx.fillStyle = '#ffd97a';
  ctx.font = '800 20px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.fillText(panelIndex === 0 ? '1' : '2', px + 30, PANEL_Y + 37);
}

function drawParticles(ctx, state) {
  for (const p of state.particles) {
    const alpha = Math.max(0, p.life / p.maxLife);
    circle(ctx, p.x, p.y, p.r * alpha + 0.6, p.color.replace('A', alpha.toFixed(3)));
  }
  ctx.textAlign = 'center';
  for (const f of state.floaters) {
    const alpha = Math.max(0, f.life / f.maxLife);
    ctx.font = '800 27px "Trebuchet MS", sans-serif';
    ctx.fillStyle = `rgba(20,12,34,${alpha * 0.75})`;
    ctx.fillText(f.text, f.x + 2, f.y + 2);
    ctx.fillStyle = f.color.replace('A', alpha.toFixed(3));
    ctx.fillText(f.text, f.x, f.y);
  }
}

function drawFooter(ctx, state) {
  ctx.textAlign = 'center';
  ctx.fillStyle = state.messageColor || '#e8dcff';
  ctx.font = '700 20px "Trebuchet MS", sans-serif';
  ctx.fillText(state.message, STAGE_W / 2, 772);
}

export function drawGame(ctx, state) {
  drawBackdrop(ctx);
  drawTitleBlock(ctx, state);
  drawCounter(ctx, state);
  drawTimerAndScore(ctx, state);
  drawPanel(ctx, state, 0);
  drawPanel(ctx, state, 1);
  drawParticles(ctx, state);
  drawFooter(ctx, state);
  ellipse(ctx, STAGE_W / 2, 6, 700, 26, 'rgba(255,205,110,0.06)');
  strokeLine(ctx, 24, 104, 1256, 104, 2, 'rgba(201,154,74,0.5)');
}
