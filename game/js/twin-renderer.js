// Threadline Twins — canvas renderer. One 1280x720 logical stage, scaled to fit.
// Layout: HUD strip on top, the two twin panels filling the middle, a rule/help
// strip at the bottom. Everything is drawn from engine state; nothing is a mock.

import { drawProp } from './prop-painter.js';
import { SCENES, CHANGE_TYPES, FEATS, MODES } from './scene-catalog.js';
import { PANEL_W, PANEL_H } from './thread-engine.js';

export const STAGE_W = 1280;
export const STAGE_H = 720;
export const PANEL_LEFT = { x: 24, y: 100 };
export const PANEL_RIGHT = { x: 660, y: 100 };

const INK = '#141828';
const PAPER = '#fff7e6';
const GOLD = '#ffb703';
const GOLD_DARK = '#b97e04';

function rr(c, x, y, w, h, r, fill, stroke) {
  c.beginPath();
  if (c.roundRect) c.roundRect(x, y, w, h, r); else c.rect(x, y, w, h);
  if (fill) { c.fillStyle = fill; c.fill(); }
  if (stroke) { c.strokeStyle = stroke; c.lineWidth = 3; c.stroke(); }
}
function text(c, str, x, y, size, fill, align = 'left', weight = 800) {
  c.font = `${weight} ${size}px "Segoe UI", system-ui, sans-serif`;
  c.textAlign = align;
  c.textBaseline = 'middle';
  c.fillStyle = fill;
  c.fillText(str, x, y);
}
function pill(c, str, x, y, size, bg, fg) {
  c.font = `800 ${size}px "Segoe UI", system-ui, sans-serif`;
  const w = c.measureText(str).width + 26;
  rr(c, x, y - size * 0.85, w, size * 1.7, size * 0.85, bg);
  text(c, str, x + w / 2, y + 1, size, fg, 'center');
  return w;
}

// Layered backdrop per scene style: sky gradient, distant shapes, ground band.
// Identical on both panels — only the 6 differences break the twin symmetry.
function drawBackdrop(c, scene, ox, oy) {
  const g = c.createLinearGradient(0, oy, 0, oy + PANEL_H);
  g.addColorStop(0, scene.sky[0]);
  g.addColorStop(1, scene.sky[1]);
  c.fillStyle = g;
  c.fillRect(ox, oy, PANEL_W, PANEL_H);

  c.save();
  c.beginPath(); c.rect(ox, oy, PANEL_W, PANEL_H); c.clip();
  const horizon = oy + PANEL_H * 0.78;
  // distant silhouettes, seeded by scene name so twins match exactly
  let seed = 0;
  for (const ch of scene.name) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };

  if (scene.bg === 'night' || scene.bg === 'dusk' || scene.bg === 'market') {
    for (let i = 0; i < 70; i++) {
      c.fillStyle = `rgba(255,255,255,${0.35 + rnd() * 0.6})`;
      c.beginPath(); c.arc(ox + rnd() * PANEL_W, oy + rnd() * PANEL_H * 0.55, 1.6 + rnd() * 2.2, 0, 7); c.fill();
    }
    c.fillStyle = '#fef9c3';
    c.beginPath(); c.arc(ox + PANEL_W - 84, oy + 74, 34, 0, 7); c.fill();
    c.fillStyle = scene.sky[0];
    c.beginPath(); c.arc(ox + PANEL_W - 64, oy + 62, 30, 0, 7); c.fill();
  } else if (scene.bg !== 'library' && scene.bg !== 'castle' && scene.bg !== 'arcade') {
    c.fillStyle = 'rgba(255,244,190,0.95)';
    c.beginPath(); c.arc(ox + 82, oy + 72, 38, 0, 7); c.fill();
    c.fillStyle = 'rgba(255,255,255,0.75)';
    for (const [cx, cy, cr] of [[220, 66, 30], [262, 56, 38], [452, 84, 28], [492, 74, 34]]) {
      c.beginPath(); c.arc(ox + cx, oy + cy, cr, 0, 7); c.fill();
    }
  }
  if (scene.bg === 'library' || scene.bg === 'castle' || scene.bg === 'market' || scene.bg === 'arcade') {
    // wall panels / shelves behind the props
    c.fillStyle = 'rgba(20,24,40,0.13)';
    for (let i = 0; i < 4; i++) c.fillRect(ox + 26 + i * 146, oy + 44, 118, PANEL_H - 130);
    c.fillStyle = 'rgba(255,255,255,0.16)';
    for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) {
      c.fillRect(ox + 26 + i * 146, oy + 150 + j * 104, 118, 7);
    }
  } else {
    // rolling hills / dunes / waves along the horizon
    c.fillStyle = 'rgba(255,255,255,0.20)';
    c.beginPath();
    c.moveTo(ox, horizon);
    for (let x = 0; x <= PANEL_W; x += 74) {
      c.quadraticCurveTo(ox + x + 37, horizon - 44 - rnd() * 30, ox + x + 74, horizon);
    }
    c.lineTo(ox + PANEL_W, oy + PANEL_H); c.lineTo(ox, oy + PANEL_H); c.closePath(); c.fill();
  }
  c.fillStyle = scene.ground;
  c.fillRect(ox, horizon + 26, PANEL_W, PANEL_H - (horizon + 26 - oy));
  c.fillStyle = 'rgba(255,255,255,0.22)';
  c.fillRect(ox, horizon + 26, PANEL_W, 6);
  if (scene.bg === 'harbor' || scene.bg === 'reef') {
    c.strokeStyle = 'rgba(255,255,255,0.5)'; c.lineWidth = 3; c.lineCap = 'round';
    for (let i = 0; i < 9; i++) {
      const wx = ox + 40 + rnd() * (PANEL_W - 120);
      const wy = horizon + 52 + rnd() * 62;
      c.beginPath(); c.arc(wx, wy, 17, Math.PI * 1.12, Math.PI * 1.88); c.stroke();
    }
  }
  c.restore();
}

function drawMarker(c, x, y, r, phase) {
  c.save();
  c.strokeStyle = '#16a34a'; c.lineWidth = 6;
  c.beginPath(); c.arc(x, y, r, 0, Math.PI * 2); c.stroke();
  c.strokeStyle = 'rgba(255,255,255,0.9)'; c.lineWidth = 2;
  c.beginPath(); c.arc(x, y, r + 4, 0, Math.PI * 2); c.stroke();
  // check badge at the ring's top-right
  const bx = x + r * 0.78, by = y - r * 0.78;
  c.fillStyle = '#16a34a';
  c.beginPath(); c.arc(bx, by, 15 + Math.sin(phase) * 1.5, 0, Math.PI * 2); c.fill();
  c.strokeStyle = '#fff'; c.lineWidth = 4; c.lineCap = 'round'; c.lineJoin = 'round';
  c.beginPath();
  c.moveTo(bx - 7, by); c.lineTo(bx - 2, by + 6); c.lineTo(bx + 8, by - 6);
  c.stroke();
  c.restore();
}

function drawThread(c, game, ox, oy, phase) {
  const th = game.thread;
  if (!th) return;
  const x1 = ox + th.fromX, y1 = oy + th.fromY;
  const x2 = ox + th.knotX, y2 = oy + th.knotY;
  const mx = (x1 + x2) / 2, my = (y1 + y2) / 2 - 46; // gentle arc, like a held string
  c.save();
  if (game.snapped) {
    // broken thread: two drooping stubs with a gap, no knot, no label
    c.strokeStyle = 'rgba(185,28,28,0.9)'; c.lineWidth = 5; c.lineCap = 'round';
    c.setLineDash([10, 9]);
    c.beginPath(); c.moveTo(x1, y1);
    c.quadraticCurveTo(x1 + (x2 - x1) * 0.22, y1 + (y2 - y1) * 0.22 + 26, x1 + (x2 - x1) * 0.4, y1 + (y2 - y1) * 0.4 + 40);
    c.stroke();
    c.beginPath(); c.moveTo(x2, y2);
    c.quadraticCurveTo(x2 - (x2 - x1) * 0.14, y2 - (y2 - y1) * 0.14 + 22, x2 - (x2 - x1) * 0.3, y2 - (y2 - y1) * 0.3 + 34);
    c.stroke();
    c.setLineDash([]);
    pill(c, 'SNAPPED', (x1 + x2) / 2 - 62, (y1 + y2) / 2 + 34, 21, '#b91c1c', '#fff');
  } else {
    c.strokeStyle = 'rgba(20,24,40,0.55)'; c.lineWidth = 9; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(mx, my, x2, y2); c.stroke();
    c.strokeStyle = GOLD; c.lineWidth = 5;
    c.setLineDash([14, 8]); c.lineDashOffset = -phase * 26;
    c.beginPath(); c.moveTo(x1, y1); c.quadraticCurveTo(mx, my, x2, y2); c.stroke();
    c.setLineDash([]);
    // clue knot: a pulsing spool where the thread stops short of the answer
    const kr = 17 + Math.sin(phase * 3) * 2.5;
    c.fillStyle = GOLD;
    c.beginPath(); c.arc(x2, y2, kr, 0, Math.PI * 2); c.fill();
    c.strokeStyle = GOLD_DARK; c.lineWidth = 4; c.stroke();
    c.strokeStyle = INK; c.lineWidth = 3;
    c.beginPath(); c.arc(x2, y2, kr * 0.52, 0.4, Math.PI * 1.65); c.stroke();
    c.beginPath(); c.arc(x2, y2, kr * 0.28, Math.PI * 0.9, Math.PI * 2.3); c.stroke();
    const label = `${th.label} · thread clue`;
    c.font = '800 21px "Segoe UI", system-ui, sans-serif';
    const w = c.measureText(label).width + 26;
    const lx = Math.min(Math.max(x2 - w / 2, ox + 8), ox + PANEL_W - w - 8);
    const ly = Math.max(y2 - 52, oy + 34);
    rr(c, lx, ly - 19, w, 38, 19, INK);
    text(c, label, lx + w / 2, ly + 1, 21, GOLD, 'center');
  }
  c.restore();
}

function drawPanel(c, game, props, origin, sideLabel, phase) {
  const { x: ox, y: oy } = origin;
  c.save();
  rr(c, ox - 4, oy - 4, PANEL_W + 8, PANEL_H + 8, 18, null, 'rgba(255,247,230,0.85)');
  c.beginPath();
  if (c.roundRect) c.roundRect(ox, oy, PANEL_W, PANEL_H, 14); else c.rect(ox, oy, PANEL_W, PANEL_H);
  c.clip();
  drawBackdrop(c, game.scene, ox, oy);
  for (const p of props) drawProp(c, { ...p, x: ox + p.x, y: oy + p.y }, game.scene.palette);
  if (game.hintRing && game.state === 'playing') {
    const hx = ox + game.hintRing.x, hy = oy + game.hintRing.y;
    c.strokeStyle = '#38bdf8'; c.lineWidth = 6;
    c.setLineDash([12, 9]); c.lineDashOffset = phase * 30;
    c.beginPath(); c.arc(hx, hy, 52 + Math.sin(phase * 4) * 5, 0, Math.PI * 2); c.stroke();
    c.setLineDash([]);
  }
  for (const d of game.diffs) {
    if (game.found.has(d.id)) drawMarker(c, ox + d.x, oy + d.y, Math.min(d.r, 58), phase + d.id);
  }
  drawThread(c, game, ox, oy, phase);
  if (game.lastMiss) {
    const mx = ox + game.lastMiss.x, my = oy + game.lastMiss.y;
    c.strokeStyle = '#dc2626'; c.lineWidth = 9; c.lineCap = 'round';
    c.beginPath();
    c.moveTo(mx - 20, my - 20); c.lineTo(mx + 20, my + 20);
    c.moveTo(mx + 20, my - 20); c.lineTo(mx - 20, my + 20);
    c.stroke();
    c.strokeStyle = 'rgba(255,255,255,0.85)'; c.lineWidth = 2.5;
    c.beginPath(); c.arc(mx, my, 30, 0, Math.PI * 2); c.stroke();
  }
  c.restore();
  pill(c, sideLabel, ox + 14, oy + 30, 20, 'rgba(20,24,40,0.82)', PAPER);
}

function fmtTime(sec) {
  if (sec === null || !isFinite(sec)) return '∞';
  const s = Math.max(0, Math.ceil(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export function drawGame(c, game, ui) {
  const phase = ui.phase || 0;
  c.fillStyle = '#1b2138';
  c.fillRect(0, 0, STAGE_W, STAGE_H);
  const grad = c.createLinearGradient(0, 0, 0, STAGE_H);
  grad.addColorStop(0, '#232a4a'); grad.addColorStop(1, '#141828');
  c.fillStyle = grad; c.fillRect(0, 0, STAGE_W, STAGE_H);

  // ---- HUD strip ----
  text(c, 'THREADLINE TWINS', 26, 34, 30, PAPER);
  text(c, `${game.scene.name} · ${game.modeLabel} · scene ${Math.min(game.cleared + 1, 14)}/14`,
    26, 68, 21, '#a5b4fc', 'left', 700);

  const counter = `${game.leftCount} LEFT · ${game.found.size}/6 found`;
  c.font = '900 40px "Segoe UI", system-ui, sans-serif';
  const cw = c.measureText(counter).width + 44;
  rr(c, STAGE_W / 2 - cw / 2, 14, cw, 62, 16, GOLD);
  text(c, counter, STAGE_W / 2, 46, 40, INK, 'center', 900);

  const timeStr = game.mode === 'zen' ? 'ZEN ∞' : `⏱ ${fmtTime(game.timeLeft)}`;
  const danger = game.mode !== 'zen' && game.timeLeft <= 15 && game.state === 'playing';
  text(c, timeStr, STAGE_W - 26, 32, 32, danger ? '#f87171' : PAPER, 'right', 900);
  text(c, `SCORE ${game.score.toLocaleString('en-US')} · CHAIN x${game.chain} · STREAK ${game.streak}`,
    STAGE_W - 26, 68, 21, '#fde68a', 'right', 800);

  // ---- twin panels ----
  drawPanel(c, game, game.left, PANEL_LEFT, 'LEFT TWIN', phase);
  drawPanel(c, game, game.right, PANEL_RIGHT, 'RIGHT TWIN', phase);

  // thread spool badge between panels
  c.fillStyle = game.snapped ? '#b91c1c' : GOLD;
  c.beginPath(); c.arc(STAGE_W / 2, 100 + PANEL_H / 2, 26, 0, Math.PI * 2); c.fill();
  c.strokeStyle = INK; c.lineWidth = 4; c.stroke();
  text(c, game.snapped ? '✕' : '🧵', STAGE_W / 2, 100 + PANEL_H / 2 + 1, 24, INK, 'center');

  // ---- bottom strip: rule banner + message + controls ----
  const by = 656;
  rr(c, 24, by, STAGE_W - 48, 52, 14, 'rgba(255,247,230,0.08)', 'rgba(255,247,230,0.25)');
  const msgColor = game.messageKind === 'snap' ? '#f87171'
    : game.messageKind === 'follow' || game.messageKind === 'clear' ? GOLD
    : '#e2e8f0';
  const banner = game.message ||
    'RULE: each find threads a golden clue to the nearest hidden twin — follow it for +150, a miss snaps it (-5s)';
  const hints = game.hintsLeft === Infinity ? '∞' : game.hintsLeft;
  const controls = `HINT ${hints} (G) · ALBUM (L) · HELP (H) · ${ui.muted ? 'UNMUTE' : 'MUTE'} (M)`;
  c.font = '700 20px "Segoe UI", system-ui, sans-serif';
  const controlsW = c.measureText(controls).width;
  c.font = '800 23px "Segoe UI", system-ui, sans-serif';
  let bannerText = banner;
  const bannerMax = STAGE_W - 44 - controlsW - 70;
  while (bannerText.length > 8 && c.measureText(bannerText).width > bannerMax) {
    bannerText = bannerText.slice(0, -2).trimEnd() + '…';
  }
  text(c, bannerText, 44, by + 27, 23, msgColor, 'left', 800);
  text(c, controls, STAGE_W - 44, by + 27, 20, '#94a3b8', 'right', 700);

  if (ui.cursor && game.state === 'playing') {
    const { x, y } = ui.cursor;
    c.strokeStyle = '#38bdf8'; c.lineWidth = 4;
    c.beginPath(); c.arc(x, y, 24, 0, Math.PI * 2); c.stroke();
    c.beginPath();
    c.moveTo(x - 34, y); c.lineTo(x - 14, y); c.moveTo(x + 14, y); c.lineTo(x + 34, y);
    c.moveTo(x, y - 34); c.lineTo(x, y - 14); c.moveTo(x, y + 14); c.lineTo(x, y + 34);
    c.stroke();
  }

  if (game.state === 'scene-clear') drawSceneClear(c, game);
  if (ui.overlay === 'album') drawAlbum(c, game);
  if (ui.overlay === 'help') drawHelp(c);
  if (game.state === 'won' || game.state === 'lost') drawEnd(c, game);
}

function overlayBox(c, title, subtitle) {
  c.fillStyle = 'rgba(10,13,26,0.78)';
  c.fillRect(0, 0, STAGE_W, STAGE_H);
  rr(c, 90, 56, STAGE_W - 180, STAGE_H - 112, 22, '#232a4a', GOLD);
  text(c, title, STAGE_W / 2, 104, 40, PAPER, 'center', 900);
  if (subtitle) text(c, subtitle, STAGE_W / 2, 142, 22, '#a5b4fc', 'center', 700);
}

function drawSceneClear(c, game) {
  c.fillStyle = 'rgba(10,13,26,0.55)';
  c.fillRect(0, 0, STAGE_W, STAGE_H);
  rr(c, 340, 238, 600, 240, 22, '#232a4a', GOLD);
  text(c, '★ SCENE CLEAR ★', STAGE_W / 2, 292, 44, GOLD, 'center', 900);
  text(c, `${game.scene.name} sealed · score ${game.score.toLocaleString('en-US')}`,
    STAGE_W / 2, 344, 25, PAPER, 'center', 800);
  text(c, `feats ${game.feats.size}/18 · best chain x${game.bestChain}`,
    STAGE_W / 2, 384, 22, '#a5b4fc', 'center', 700);
  pill(c, 'NEXT SCENE — press N or click', STAGE_W / 2 - 190, 434, 23, GOLD, INK);
}

export function drawAlbum(c, game) {
  overlayBox(c, 'TWIN ALBUM', `14 scenes · 84 differences · feats ${game.feats.size}/18 · 6 change types`);
  // scene grid 7 x 2
  SCENES.forEach((scene, i) => {
    const col = i % 7, row = Math.floor(i / 7);
    const x = 126 + col * 150, y = 176 + row * 104;
    const done = game.log.some((r) => r.scene === scene.name && r.found === 6);
    const current = game.sceneIndex === i && game.state === 'playing';
    rr(c, x, y, 138, 90, 12, done ? '#14532d' : current ? '#7c2d12' : '#2e3560',
      current ? GOLD : 'rgba(255,247,230,0.3)');
    text(c, `${i + 1}`, x + 16, y + 22, 20, GOLD, 'left', 900);
    text(c, done ? '★ 6/6' : current ? `${game.found.size}/6` : '· · ·',
      x + 122, y + 22, 19, PAPER, 'right', 800);
    const words = scene.name.split(' ');
    words.forEach((w, wi) => text(c, w, x + 69, y + 50 + wi * 22, 19, PAPER, 'center', 800));
  });
  // change types row
  text(c, '6 CHANGE TYPES:', 126, 412, 21, GOLD, 'left', 900);
  let tx = 330;
  for (const t of CHANGE_TYPES) {
    const got = game.typesFound.has(t.id);
    tx += pill(c, `${got ? '✓' : '○'} ${t.label}`, tx, 412, 19,
      got ? '#14532d' : '#2e3560', PAPER) + 10;
  }
  // feats grid 6 x 3
  text(c, `FEATS ${game.feats.size}/18`, 126, 462, 21, GOLD, 'left', 900);
  FEATS.forEach((feat, i) => {
    const col = i % 6, row = Math.floor(i / 6);
    const x = 126 + col * 176, y = 486 + row * 48;
    const got = game.feats.has(feat.id);
    rr(c, x, y, 166, 42, 10, got ? GOLD : '#2e3560');
    text(c, `${got ? '★' : '☆'} ${feat.name}`, x + 83, y + 22, 17.5, got ? INK : '#cbd5e1', 'center', 800);
  });
  text(c, 'press L or click to close', STAGE_W / 2, 646, 19, '#94a3b8', 'center', 700);
}

export function drawHelp(c) {
  overlayBox(c, 'HOW TO PLAY', 'spot the 6 differences between the twin panels');
  const lines = [
    ['CLICK either panel', 'mark a difference — rings appear on BOTH twins'],
    ['🧵 GOLDEN THREAD', 'each find threads a clue toward the NEAREST hidden twin'],
    ['CLUE KNOT + NEAR/MID/FAR', 'the thread stops short — direction and distance, not the answer'],
    ['THREAD FOLLOWED +150', 'find the thread target next to grow your chain'],
    ['MISS = THREAD SNAPPED', 'clue lost until next find, -5 seconds, streak + chain reset'],
    ['HINT (G)', '3 per scene, -150 pts, rings one hidden twin (Zen: unlimited)'],
    ['6 CHANGE TYPES', 'vanished · recolored · shifted · resized · extra · flipped'],
    ['4 MODES (keys 1-4)', MODES.map((m) => m.label).join(' · ')],
    ['KEYBOARD', 'arrows/WASD move cursor · Enter click · N next · R restart · M mute'],
  ];
  lines.forEach(([a, b], i) => {
    const y = 196 + i * 52;
    text(c, a, 190, y, 23, GOLD, 'left', 900);
    text(c, b, 560, y, 22, PAPER, 'left', 700);
  });
  text(c, 'press H or click to close', STAGE_W / 2, 656, 19, '#94a3b8', 'center', 700);
}

export function drawEnd(c, game) {
  const won = game.state === 'won';
  overlayBox(c,
    won ? '★ ALL 14 TWINS SEALED ★' : 'THE THREAD GOES DARK',
    `${game.modeLabel} · final score ${game.score.toLocaleString('en-US')} · feats ${game.feats.size}/18 · best chain x${game.bestChain}`);
  // result log table
  const x0 = 190, y0 = 178;
  const cols = [['SCENE', 0], ['FOUND', 330], ['MISS', 440], ['HINTS', 540], ['TIME', 650], ['SCORE', 770]];
  for (const [label, dx] of cols) text(c, label, x0 + dx, y0, 19, GOLD, 'left', 900);
  game.log.slice(0, 14).forEach((row, i) => {
    const col = i < 7 ? 0 : 1;
    const r = i % 7;
    const x = col === 0 ? x0 : x0 + 0; // single column of 14 fits at 30px rows
    const y = y0 + 34 + i * 29;
    if (i % 2 === 0) rr(c, x - 14, y - 14, 920, 28, 8, 'rgba(255,247,230,0.06)');
    text(c, `${i + 1}. ${row.scene}`, x, y, 20, PAPER, 'left', 700);
    text(c, `${row.found}/6`, x + 330, y, 20, row.found === 6 ? '#4ade80' : '#f87171', 'left', 800);
    text(c, `${row.misses}`, x + 440, y, 20, PAPER, 'left', 700);
    text(c, `${row.hints}`, x + 540, y, 20, PAPER, 'left', 700);
    text(c, `${row.seconds}s`, x + 650, y, 20, PAPER, 'left', 700);
    text(c, row.score.toLocaleString('en-US'), x + 770, y, 20, '#fde68a', 'left', 800);
    void col; void r;
  });
  pill(c, 'PLAY AGAIN — press R or click', STAGE_W / 2 - 196, 634, 23, GOLD, INK);
}
