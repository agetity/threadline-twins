// Threadline Twins — browser entry: input, keyboard cursor, mode switching,
// and deterministic screenshot staging (?shot=cover|album|snap|end&seed=11).
// Staging plays the real engine (real finds, real miss) — never a mock image.

import { ThreadlineGame, PANEL_W, PANEL_H } from './thread-engine.js';
import { drawGame, STAGE_W, STAGE_H, PANEL_LEFT, PANEL_RIGHT } from './twin-renderer.js';
import { ChimeAudio } from './chime-audio.js';
import { MODES } from './scene-catalog.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
const ctx = canvas.getContext('2d');
const params = new URLSearchParams(location.search);
const seed = Number(params.get('seed')) || 11;
const shot = params.get('shot');
const audio = new ChimeAudio();

let game = new ThreadlineGame({ mode: params.get('mode') || 'campaign', seed });
let overlay = null; // 'album' | 'help' | null
let cursor = null; // keyboard cursor in stage coords
let phase = 0;
let lastTs = 0;

function announce() {
  const s = game.summary();
  statusEl.textContent =
    `${s.scene}, ${s.mode}: ${s.found} of 6 found, ${s.left} left, score ${s.score}` +
    (s.thread ? `, thread clue ${s.thread.label}` : '') +
    (s.snapped ? ', thread snapped' : '') + `. ${game.message}`;
}

function resize() {
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  canvas.width = Math.round(window.innerWidth * dpr);
  canvas.height = Math.round(window.innerHeight * dpr);
}
window.addEventListener('resize', resize);
resize();

function stageTransform() {
  const scale = Math.min(canvas.width / STAGE_W, canvas.height / STAGE_H);
  return {
    scale,
    ox: (canvas.width - STAGE_W * scale) / 2,
    oy: (canvas.height - STAGE_H * scale) / 2,
  };
}
function toStage(clientX, clientY) {
  const rect = canvas.getBoundingClientRect();
  const px = (clientX - rect.left) * (canvas.width / rect.width);
  const py = (clientY - rect.top) * (canvas.height / rect.height);
  const { scale, ox, oy } = stageTransform();
  return { x: (px - ox) / scale, y: (py - oy) / scale };
}
// Map a stage point to twin-panel coordinates, or null outside both panels.
function toPanel(p) {
  for (const origin of [PANEL_LEFT, PANEL_RIGHT]) {
    const x = p.x - origin.x, y = p.y - origin.y;
    if (x >= 0 && x <= PANEL_W && y >= 0 && y <= PANEL_H) return { x, y };
  }
  return null;
}

function applyResult(res) {
  if (!res) return;
  if (res.result === 'found') audio.find(game.chain);
  else if (res.result === 'clear') audio.clear();
  else if (res.result === 'miss') audio.snap();
  else if (res.result === 'hint') audio.hint();
  if (game.state === 'lost') audio.lose();
  announce();
}

function handleStageClick(p) {
  audio.ensure();
  if (overlay) { overlay = null; return; }
  if (game.state === 'scene-clear') { game.nextScene(); announce(); return; }
  if (game.state === 'won' || game.state === 'lost') { restart(game.mode); return; }
  const panel = toPanel(p);
  if (panel) applyResult(game.click(panel.x, panel.y));
}

canvas.addEventListener('pointerdown', (ev) => {
  handleStageClick(toStage(ev.clientX, ev.clientY));
});

function restart(mode) {
  game = new ThreadlineGame({ mode, seed: seed + Math.floor(Math.random() * 100000) });
  overlay = null;
  announce();
}

window.addEventListener('keydown', (ev) => {
  const key = ev.key.toLowerCase();
  audio.ensure();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) ev.preventDefault();
  const step = ev.shiftKey ? 42 : 20;
  if (!cursor) cursor = { x: PANEL_LEFT.x + PANEL_W / 2, y: PANEL_LEFT.y + PANEL_H / 2 };
  if (key === 'arrowleft' || key === 'a') cursor.x -= step;
  else if (key === 'arrowright' || key === 'd') cursor.x += step;
  else if (key === 'arrowup' || key === 'w') cursor.y -= step;
  else if (key === 'arrowdown' || key === 's') cursor.y += step;
  else if (key === 'enter' || key === ' ') handleStageClick(cursor);
  else if (key === 'g') applyResult(game.useHint());
  else if (key === 'h') overlay = overlay === 'help' ? null : 'help';
  else if (key === 'l') overlay = overlay === 'album' ? null : 'album';
  else if (key === 'm') audio.toggleMute();
  else if (key === 'r') restart(game.mode);
  else if (key === 'n' && game.state === 'scene-clear') { game.nextScene(); announce(); }
  else if (['1', '2', '3', '4'].includes(key)) restart(MODES[Number(key) - 1].id);
  cursor.x = Math.max(8, Math.min(STAGE_W - 8, cursor.x));
  cursor.y = Math.max(8, Math.min(STAGE_H - 8, cursor.y));
});

// ---- deterministic screenshot staging (real engine actions) ----
function findById(id) {
  const d = game.diffs.find((x) => x.id === id);
  return game.click(d.x, d.y);
}
function followThread() {
  return game.thread ? findById(game.thread.toId) : null;
}
function missFarFromDiffs() {
  // a genuinely wrong click: the panel point farthest from every difference
  let best = { x: 40, y: 40 }, bestDist = -1;
  for (let x = 30; x < PANEL_W; x += 22) {
    for (let y = 40; y < PANEL_H; y += 22) {
      const d = Math.min(...game.diffs.map((df) => Math.hypot(x - df.x, y - df.y) - df.r));
      if (d > bestDist) { bestDist = d; best = { x, y }; }
    }
  }
  return game.click(best.x, best.y);
}
function clearCurrentScene({ misses = 0, hints = 0, seconds = 26 } = {}) {
  for (let i = 0; i < hints; i++) game.useHint();
  for (let i = 0; i < misses; i++) missFarFromDiffs();
  game.elapsed = seconds;
  let guard = 0;
  while (game.state === 'playing' && guard++ < 12) {
    if (game.thread && !game.snapped) followThread();
    else {
      const hidden = game.diffs.find((d) => !game.found.has(d.id));
      if (hidden) findById(hidden.id);
    }
  }
}

function stageShot(name) {
  game = new ThreadlineGame({ mode: 'campaign', seed });
  if (name === 'cover') {
    // mid-run: 3 found by following the thread twice, 3 still hidden, clue live
    findById(game.diffs[3].id);
    followThread();
    followThread();
    game.tick(31);
    game.message = 'THREAD FOLLOWED +150 · follow the golden thread!';
    game.messageKind = 'follow';
  } else if (name === 'snap') {
    findById(game.diffs[3].id);
    followThread();
    missFarFromDiffs(); // real miss: thread snaps, -5s, red X
    game.tick(18);
  } else if (name === 'album') {
    clearCurrentScene({ seconds: 24 }); game.nextScene();
    clearCurrentScene({ misses: 1, seconds: 41 }); game.nextScene();
    clearCurrentScene({ hints: 1, seconds: 38 }); game.nextScene();
    findById(game.diffs[0].id);
    followThread();
    overlay = 'album';
  } else if (name === 'end') {
    for (let i = 0; i < 14; i++) {
      clearCurrentScene({
        misses: i % 4 === 2 ? 1 : 0,
        hints: i % 5 === 3 ? 1 : 0,
        seconds: 22 + ((i * 7) % 29),
      });
      if (game.state === 'scene-clear') game.nextScene();
    }
  }
  phase = 1.2; // frozen animation phase: identical render every run
  announce();
}
if (shot) stageShot(shot);

function frame(ts) {
  const dt = Math.min(0.05, lastTs ? (ts - lastTs) / 1000 : 0);
  lastTs = ts;
  if (!shot) {
    phase += dt;
    if (!overlay) game.tick(dt);
  }
  const { scale, ox, oy } = stageTransform();
  ctx.setTransform(1, 0, 0, 1, 0, 0);
  ctx.fillStyle = '#0d1020';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.setTransform(scale, 0, 0, scale, ox, oy);
  drawGame(ctx, game, { phase, overlay, cursor: shot ? null : cursor, muted: audio.muted });
  requestAnimationFrame(frame);
}
announce();
requestAnimationFrame(frame);

// Exposed for local verification (playthrough checks read live state).
window.__threadline = { get game() { return game; }, stageShot };
