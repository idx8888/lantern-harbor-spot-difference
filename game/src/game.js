// Lantern Harbor game state: screens, timer, scoring, hints and input.
// Three hand-painted scenes, seven differences each, click either panel.
import { HINTS_PER_LEVEL, LEVELS, LEVEL_SECONDS, PANEL_H, PANEL_W } from './levels.js';
import { PANEL_X, PANEL_Y, STAGE_H, STAGE_W, drawGame, formatClock } from './render.js';
import {
  isMuted, playFindChime, playGameFanfare, playHintSparkle, playLevelFanfare,
  playTimeWarning, playWrongThud, setMuted,
} from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = STAGE_W * 2;
canvas.height = STAGE_H * 2;

const overlay = document.getElementById('overlay');
const overlayKicker = document.getElementById('overlayKicker');
const overlayTitle = document.getElementById('overlayTitle');
const overlayText = document.getElementById('overlayText');
const overlayStats = document.getElementById('overlayStats');
const overlayBtn = document.getElementById('overlayBtn');
const hintBtn = document.getElementById('hintBtn');
const hintCount = document.getElementById('hintCount');
const muteBtn = document.getElementById('muteBtn');
const statusEl = document.getElementById('status');
const levelButtons = [...document.querySelectorAll('#levelNav button')];

const params = new URLSearchParams(location.search);
const shotMode = params.get('shot');

const state = {
  screen: 'title', // title | playing | levelComplete | gameComplete | timeUp
  levelIndex: 0,
  found: new Set(),
  score: 0,
  levelStartScore: 0,
  combo: 1,
  mistakes: 0,
  totalMistakes: 0,
  totalFound: 0,
  hintsLeft: HINTS_PER_LEVEL,
  timeLeft: LEVEL_SECONDS,
  elapsed: 0,
  t: 0,
  message: 'Click a difference in either picture.',
  messageColor: '#e8dcff',
  hintId: null,
  hintUntil: 0,
  wrongMark: null,
  shakeUntil: 0,
  particles: [],
  floaters: [],
  lastWarnSecond: -1,
};

function announce(text) {
  statusEl.textContent = text;
}

function setMessage(text, color = '#e8dcff') {
  state.message = text;
  state.messageColor = color;
  announce(text);
}

function syncChrome() {
  hintCount.textContent = String(state.hintsLeft);
  hintBtn.disabled = state.screen !== 'playing' || state.hintsLeft <= 0;
  levelButtons.forEach((btn, i) => btn.classList.toggle('active', i === state.levelIndex));
}

function showOverlay({ kicker, title, text, stats = [], button }) {
  overlayKicker.textContent = kicker;
  overlayTitle.textContent = title;
  overlayText.textContent = text;
  overlayStats.replaceChildren(...stats.map(([value, label]) => {
    const box = document.createElement('div');
    box.className = 'stat';
    const strong = document.createElement('b');
    strong.textContent = value;
    const span = document.createElement('span');
    span.textContent = label;
    box.append(strong, span);
    return box;
  }));
  overlayBtn.textContent = button;
  overlay.hidden = false;
}

function hideOverlay() {
  overlay.hidden = true;
}

function startLevel(index, { resetRun = false } = {}) {
  if (resetRun) {
    state.score = 0;
    state.totalMistakes = 0;
    state.totalFound = 0;
    state.elapsed = 0;
  }
  state.levelIndex = index;
  state.levelStartScore = state.score;
  state.found = new Set();
  state.combo = 1;
  state.mistakes = 0;
  state.hintsLeft = HINTS_PER_LEVEL;
  state.timeLeft = LEVEL_SECONDS;
  state.hintId = null;
  state.wrongMark = null;
  state.particles = [];
  state.floaters = [];
  state.lastWarnSecond = -1;
  state.screen = 'playing';
  hideOverlay();
  const level = LEVELS[index];
  setMessage('Find all 7 differences before the lanterns dim.');
  syncChrome();
}

function showTitle() {
  state.screen = 'title';
  state.levelIndex = 0;
  state.found = new Set();
  state.score = 0;
  state.combo = 1;
  state.mistakes = 0;
  state.hintsLeft = HINTS_PER_LEVEL;
  state.timeLeft = LEVEL_SECONDS;
  setMessage('Three scenes · seven differences each.');
  showOverlay({
    kicker: 'Lantern Harbor',
    title: 'Spot the Difference',
    text: 'Two harbor scenes, seven quiet changes. Click a difference in either picture and it is marked in both. ' +
      'Chain finds to raise your combo, spend hints wisely, and beat the clock across the harbor, the night market and the lighthouse cove.',
    stats: [['3', 'scenes'], ['21', 'differences'], ['3:00', 'per scene']],
    button: 'Start hunting',
  });
  syncChrome();
}

function accuracyPercent() {
  const attempts = state.totalFound + state.totalMistakes;
  return attempts === 0 ? 100 : Math.round((state.totalFound / attempts) * 100);
}

function completeLevel() {
  const timeBonus = Math.round(state.timeLeft) * 5;
  state.score += timeBonus;
  const level = LEVELS[state.levelIndex];
  if (state.levelIndex === LEVELS.length - 1) {
    state.screen = 'gameComplete';
    if (!shotMode) playGameFanfare();
    setMessage('Every difference found. Harbor Master!', '#ffd97a');
    showOverlay({
      kicker: 'All three scenes clear',
      title: 'Harbor Master!',
      text: 'You spotted all 21 differences across the harbor, the night market and the lighthouse cove.',
      stats: [
        [state.score.toLocaleString('en-US'), 'final score'],
        [formatClock(state.elapsed), 'total time'],
        [`${accuracyPercent()}%`, 'accuracy'],
        [String(state.totalMistakes), 'mistakes'],
      ],
      button: 'Play again',
    });
  } else {
    state.screen = 'levelComplete';
    if (!shotMode) playLevelFanfare();
    setMessage(`${level.name} clear! Time bonus +${timeBonus}.`, '#ffd97a');
    showOverlay({
      kicker: `Level ${state.levelIndex + 1} clear`,
      title: `${level.name} — done!`,
      text: `All 7 differences found with ${formatClock(state.timeLeft)} to spare. Next: ${LEVELS[state.levelIndex + 1].name}. ${LEVELS[state.levelIndex + 1].tagline}`,
      stats: [
        [state.score.toLocaleString('en-US'), 'score'],
        [`+${timeBonus}`, 'time bonus'],
        [String(state.mistakes), 'mistakes'],
      ],
      button: `Next: ${LEVELS[state.levelIndex + 1].name}`,
    });
  }
  syncChrome();
}

function timeUp() {
  state.screen = 'timeUp';
  playWrongThud();
  const remaining = LEVELS[state.levelIndex].differences.length - state.found.size;
  setMessage(`Time up — ${remaining} difference${remaining === 1 ? '' : 's'} still hiding.`, '#ff9d9d');
  showOverlay({
    kicker: 'The lanterns dimmed',
    title: 'Time up!',
    text: `You found ${state.found.size} of 7 in ${LEVELS[state.levelIndex].name}; ${remaining} stayed hidden. Retry the scene — your score rewinds to where the level began.`,
    stats: [
      [`${state.found.size} / 7`, 'found'],
      [state.levelStartScore.toLocaleString('en-US'), 'score kept'],
    ],
    button: 'Retry scene',
  });
  syncChrome();
}

function burstParticles(panelIndex, x, y) {
  const colors = ['rgba(255,217,122,A)', 'rgba(127,224,212,A)', 'rgba(255,143,163,A)', 'rgba(255,246,224,A)'];
  for (let i = 0; i < 26; i++) {
    const angle = (i / 26) * Math.PI * 2 + Math.random() * 0.4;
    const speed = 55 + Math.random() * 130;
    state.particles.push({
      x: PANEL_X[panelIndex] + x,
      y: PANEL_Y + y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 45,
      r: 2.4 + Math.random() * 3.2,
      life: 0.85,
      maxLife: 0.85,
      color: colors[i % colors.length],
    });
  }
}

function registerFind(diff, panelIndex) {
  state.found.add(diff.id);
  state.totalFound += 1;
  const points = 100 * state.combo;
  state.score += points;
  playFindChime(state.combo);
  burstParticles(0, diff.x, diff.y);
  burstParticles(1, diff.x, diff.y);
  state.floaters.push({
    x: PANEL_X[panelIndex] + diff.x,
    y: PANEL_Y + diff.y - diff.r - 16,
    text: `+${points}`,
    color: 'rgba(255,217,122,A)',
    life: 1.15,
    maxLife: 1.15,
  });
  state.combo = Math.min(5, state.combo + 1);
  if (state.hintId === diff.id) state.hintId = null;
  const remaining = LEVELS[state.levelIndex].differences.length - state.found.size;
  if (remaining === 0) {
    setMessage(`Found: ${diff.label}! Scene clear.`, '#ffd97a');
    completeLevel();
  } else {
    setMessage(`Found: ${diff.label}! +${points}`, '#ffe9c4');
  }
  syncChrome();
}

function registerMistake(panelIndex, x, y) {
  state.mistakes += 1;
  state.totalMistakes += 1;
  state.combo = 1;
  state.score = Math.max(state.levelStartScore, state.score - 25);
  state.timeLeft = Math.max(0, state.timeLeft - 5);
  state.wrongMark = { panel: panelIndex, x, y, at: state.t };
  state.shakeUntil = state.t + 0.32;
  playWrongThud();
  setMessage('Not a difference — combo reset, −5 seconds.', '#ff9d9d');
  if (state.timeLeft <= 0) timeUp();
  syncChrome();
}

function handlePanelClick(panelIndex, localX, localY) {
  if (state.screen !== 'playing') return;
  const level = LEVELS[state.levelIndex];
  let nearest = null;
  let nearestDist = Infinity;
  for (const diff of level.differences) {
    const dist = Math.hypot(localX - diff.x, localY - diff.y);
    if (dist < nearestDist) {
      nearest = diff;
      nearestDist = dist;
    }
  }
  if (nearest && nearestDist <= nearest.r) {
    if (state.found.has(nearest.id)) {
      setMessage(`Already found: ${nearest.label}.`, '#cbbdea');
      return;
    }
    registerFind(nearest, panelIndex);
  } else {
    registerMistake(panelIndex, localX, localY);
  }
}

function useHint() {
  if (state.screen !== 'playing' || state.hintsLeft <= 0) return;
  const unfound = LEVELS[state.levelIndex].differences.filter((d) => !state.found.has(d.id));
  if (unfound.length === 0) return;
  const diff = unfound[Math.floor(Math.random() * unfound.length)];
  state.hintsLeft -= 1;
  state.score = Math.max(state.levelStartScore, state.score - 150);
  state.hintId = diff.id;
  state.hintUntil = state.t + 3.6;
  playHintSparkle();
  setMessage(`Hint: watch the pulsing ring (${state.hintsLeft} left).`, '#7fe0d4');
  syncChrome();
}

canvas.addEventListener('pointerdown', (event) => {
  const rect = canvas.getBoundingClientRect();
  const stageX = ((event.clientX - rect.left) / rect.width) * STAGE_W;
  const stageY = ((event.clientY - rect.top) / rect.height) * STAGE_H;
  for (let panel = 0; panel < 2; panel++) {
    const localX = stageX - PANEL_X[panel];
    const localY = stageY - PANEL_Y;
    if (localX >= 0 && localX <= PANEL_W && localY >= 0 && localY <= PANEL_H) {
      handlePanelClick(panel, localX, localY);
      return;
    }
  }
});

hintBtn.addEventListener('click', useHint);
document.getElementById('restartBtn').addEventListener('click', () => {
  state.score = state.levelStartScore;
  startLevel(state.levelIndex);
});
muteBtn.addEventListener('click', () => {
  const nowMuted = setMuted(!isMuted());
  muteBtn.textContent = nowMuted ? 'Sound off' : 'Sound on';
  muteBtn.setAttribute('aria-pressed', String(nowMuted));
});
levelButtons.forEach((btn, i) => btn.addEventListener('click', () => startLevel(i, { resetRun: true })));

overlayBtn.addEventListener('click', () => {
  if (state.screen === 'title' || state.screen === 'gameComplete') startLevel(0, { resetRun: true });
  else if (state.screen === 'levelComplete') startLevel(state.levelIndex + 1);
  else if (state.screen === 'timeUp') {
    state.score = state.levelStartScore;
    startLevel(state.levelIndex);
  }
});

window.addEventListener('keydown', (event) => {
  const key = event.key.toLowerCase();
  if (key === 'h') useHint();
  else if (key === 'r' && state.screen === 'playing') {
    state.score = state.levelStartScore;
    startLevel(state.levelIndex);
  } else if (key === 'm') muteBtn.click();
  else if (['1', '2', '3'].includes(key)) startLevel(Number(key) - 1, { resetRun: true });
  else if (key === 'enter' && !overlay.hidden) overlayBtn.click();
});

// Deterministic screenshot states: ?shot=play|market|title|complete&seed=1
function applyShotMode() {
  state.t = 1.7;
  if (shotMode === 'play') {
    startLevel(0, { resetRun: true });
    state.found = new Set(['moon', 'sail', 'cat']);
    state.totalFound = 3;
    state.score = 1450;
    state.combo = 3;
    state.mistakes = 1;
    state.totalMistakes = 1;
    state.hintsLeft = 2;
    state.timeLeft = 132;
    setMessage('Found: the dock cat wandered off! +300', '#ffe9c4');
  } else if (shotMode === 'market') {
    startLevel(1, { resetRun: true });
    state.found = new Set(['lantern', 'fruit']);
    state.totalFound = 9;
    state.score = 2680;
    state.combo = 2;
    state.mistakes = 2;
    state.totalMistakes = 3;
    state.hintsLeft = 1;
    state.timeLeft = 54;
    state.hintId = 'cat';
    state.hintUntil = state.t + 999;
    setMessage('Hint: watch the pulsing ring (1 left).', '#7fe0d4');
  } else if (shotMode === 'lighthouse') {
    startLevel(2, { resetRun: true });
    state.found = new Set(['stripe', 'seal']);
    state.totalFound = 16;
    state.score = 4950;
    state.combo = 2;
    state.mistakes = 1;
    state.totalMistakes = 4;
    state.hintsLeft = 2;
    state.timeLeft = 98;
    setMessage('Found: the seal slipped into the sea! +200', '#ffe9c4');
  } else if (shotMode === 'complete' || shotMode === 'end') {
    startLevel(2, { resetRun: true });
    state.found = new Set(LEVELS[2].differences.map((d) => d.id));
    state.totalFound = 21;
    state.totalMistakes = 4;
    state.elapsed = 342;
    state.score = 6840;
    state.combo = 5;
    state.mistakes = 1;
    state.hintsLeft = 1;
    state.timeLeft = 71;
    completeLevel();
  } else {
    showTitle();
  }
  syncChrome();
}

let lastTimestamp = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - lastTimestamp) / 1000);
  lastTimestamp = now;
  if (!shotMode) {
    state.t += dt;
    if (state.screen === 'playing') {
      state.timeLeft -= dt;
      state.elapsed += dt;
      const whole = Math.ceil(state.timeLeft);
      if (whole <= 10 && whole > 0 && whole !== state.lastWarnSecond) {
        state.lastWarnSecond = whole;
        playTimeWarning();
      }
      if (state.timeLeft <= 0) {
        state.timeLeft = 0;
        timeUp();
      }
    }
    for (const p of state.particles) {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 190 * dt;
      p.life -= dt;
    }
    state.particles = state.particles.filter((p) => p.life > 0);
    for (const f of state.floaters) {
      f.y -= 42 * dt;
      f.life -= dt;
    }
    state.floaters = state.floaters.filter((f) => f.life > 0);
  }
  ctx.save();
  ctx.scale(2, 2);
  drawGame(ctx, state);
  ctx.restore();
  requestAnimationFrame(frame);
}

if (shotMode) applyShotMode();
else showTitle();
requestAnimationFrame(frame);
