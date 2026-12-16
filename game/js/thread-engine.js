// Threadline Twins — core engine. DOM-free: the browser renderer and the Node
// playthrough test drive exactly the same rules through this file.
//
// The signature rule: every correct find spins a golden THREAD from that marker
// toward the nearest still-hidden difference. The thread stops short at a clue
// knot (never on the answer) and carries a NEAR / MID / FAR distance label.
// Finding the thread's target next is "thread followed": +150 and the chain
// grows. A wrong click SNAPS the thread: the clue vanishes until the next
// find, 5 seconds burn, and streak + chain reset. So the order you hunt in
// is a real decision: follow the thread for the bonus, or jump to a difference
// you already spotted and let the chain go.

import { SCENES, CHANGE_TYPES, FEATS, MODES, ASYM_KINDS, DIFFS_PER_SCENE } from './scene-catalog.js';

export const PANEL_W = 596;
export const PANEL_H = 540;
export const FOLLOW_BONUS = 150;
export const MISS_SECONDS = 5;
export const HINT_COST = 150;
export const HINTS_PER_SCENE = 3;

// Small deterministic PRNG (mulberry32) so a seed always builds the same twins.
export function makeRng(seed) {
  let a = (seed >>> 0) || 1;
  return function next() {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

// Lay out one scene's props: loose rows with seeded jitter (never a rigid grid),
// then pick 6 well-spread props and give each exactly one of the 6 change types.
export function buildScene(sceneIndex, seed) {
  const scene = SCENES[sceneIndex % SCENES.length];
  const rng = makeRng(seed * 100003 + sceneIndex * 9176 + 41);
  const props = [];
  const rows = [118, 196, 274, 352, 430, 492];
  let id = 0;
  for (let r = 0; r < rows.length; r++) {
    const count = 5 + Math.floor(rng() * 3); // 5-7 per row, ~36 props a panel
    for (let i = 0; i < count; i++) {
      const x = 52 + (i + 0.5) * ((PANEL_W - 104) / count) + (rng() - 0.5) * 44;
      const y = rows[r] + (rng() - 0.5) * 40;
      props.push({
        id: id++,
        kind: scene.pool[Math.floor(rng() * scene.pool.length)],
        x: Math.round(x), y: Math.round(y),
        s: Math.round(30 + rng() * 26), // half-size 30-56
        color: Math.floor(rng() * scene.palette.length),
        flip: rng() < 0.5,
        phase: rng() * Math.PI * 2,
      });
    }
  }

  // Choose 6 targets, spread apart so markers never overlap.
  const shuffled = [...props].sort(() => rng() - 0.5);
  const targets = [];
  for (const p of shuffled) {
    if (targets.length >= DIFFS_PER_SCENE) break;
    if (targets.every((t) => dist(t.x, t.y, p.x, p.y) > 118)) targets.push(p);
  }
  for (const p of shuffled) { // relax spacing only if the pool was unlucky
    if (targets.length >= DIFFS_PER_SCENE) break;
    if (!targets.includes(p)) targets.push(p);
  }

  const types = CHANGE_TYPES.map((t) => t.id);
  // Rotate type order by seed so scene 1 is not always the same assignment.
  const rot = Math.floor(rng() * types.length);
  const ordered = types.slice(rot).concat(types.slice(0, rot));

  const left = props.map((p) => ({ ...p }));
  const right = props.map((p) => ({ ...p }));
  const diffs = [];

  targets.forEach((target, i) => {
    const type = ordered[i];
    const lp = left.find((p) => p.id === target.id);
    const rp = right.find((p) => p.id === target.id);
    const diff = { id: i, type, propId: target.id, x: target.x, y: target.y, r: Math.max(40, target.s + 12) };
    if (type === 'vanished') {
      rp.gone = true;
    } else if (type === 'extra') {
      lp.gone = true; // exists only on the right
    } else if (type === 'recolored') {
      rp.color = (rp.color + 2) % scene.palette.length;
      if (rp.color === lp.color) rp.color = (rp.color + 1) % scene.palette.length;
    } else if (type === 'shifted') {
      // Pick a direction whose clamped landing spot is still a clear move (>=44px),
      // so a prop near a panel edge never "shifts" by a barely-visible nudge.
      let bestX = rp.x, bestY = rp.y, bestD = -1;
      for (let k = 0; k < 12; k++) {
        const ang = rng() * Math.PI * 2;
        const cx = Math.round(Math.min(PANEL_W - 48, Math.max(48, lp.x + Math.cos(ang) * 56)));
        const cy = Math.round(Math.min(PANEL_H - 44, Math.max(84, lp.y + Math.sin(ang) * 48)));
        const dd = dist(lp.x, lp.y, cx, cy);
        if (dd > bestD) { bestD = dd; bestX = cx; bestY = cy; }
        if (dd >= 44) break;
      }
      rp.x = bestX; rp.y = bestY;
      diff.x = Math.round((lp.x + rp.x) / 2);
      diff.y = Math.round((lp.y + rp.y) / 2);
      diff.r = Math.max(52, dist(lp.x, lp.y, rp.x, rp.y) / 2 + 30);
    } else if (type === 'resized') {
      rp.s = Math.round(rp.s * (rng() < 0.5 ? 1.6 : 0.55));
      diff.r = Math.max(44, Math.max(lp.s, rp.s) + 12);
    } else if (type === 'flipped') {
      // A mirrored prop only reads as a difference if the kind is asymmetric.
      const kind = ASYM_KINDS[Math.floor(rng() * ASYM_KINDS.length)];
      lp.kind = kind; rp.kind = kind;
      lp.flip = false; rp.flip = true;
    }
    diffs.push(diff);
  });

  return { sceneIndex, scene, left, right, diffs };
}

export function threadLabel(distance) {
  if (distance < 170) return 'NEAR';
  if (distance < 320) return 'MID';
  return 'FAR';
}

export class ThreadlineGame {
  constructor({ mode = 'campaign', seed = 11 } = {}) {
    this.mode = MODES.some((m) => m.id === mode) ? mode : 'campaign';
    this.seed = seed;
    this.rng = makeRng(seed * 7919 + 13);
    this.score = 0;
    this.streak = 0;
    this.chain = 0;
    this.bestChain = 0;
    this.totalFinds = 0;
    this.totalMisses = 0;
    this.cleared = 0;
    this.typesFound = new Set();
    this.feats = new Set();
    this.log = []; // per-scene result rows
    this.sceneOrder = this.mode === 'endless'
      ? Array.from({ length: 64 }, () => Math.floor(this.rng() * SCENES.length))
      : SCENES.map((_, i) => i);
    this.orderPos = 0;
    this.banked = this.mode === 'endless' ? 90 : 0; // endless clock lives across scenes
    this.state = 'playing'; // playing | scene-clear | won | lost
    this.message = '';
    this.messageKind = '';
    this.lastMiss = null; // {x,y} panel coords of the latest wrong click
    this.hintRing = null; // {x,y,diffId} while a hint ring shows
    this.justSnapped = false;
    this.startScene();
  }

  sceneTimeLimit() {
    if (this.mode === 'zen') return Infinity;
    if (this.mode === 'rush') return 60;
    if (this.mode === 'endless') return this.banked;
    return Math.max(85, 150 - this.orderPos * 5); // campaign tightens scene by scene
  }

  startScene() {
    this.sceneIndex = this.sceneOrder[this.orderPos % this.sceneOrder.length];
    const built = buildScene(this.sceneIndex, this.seed + this.orderPos * 131);
    this.scene = built.scene;
    this.left = built.left;
    this.right = built.right;
    this.diffs = built.diffs;
    this.found = new Set();
    this.chain = 0; // the thread chain is per-scene: max x5 across 6 differences
    this.thread = null; // {fromId,toId,fromX,fromY,knotX,knotY,label,distance}
    this.snapped = false;
    this.hintsLeft = this.mode === 'zen' ? Infinity : HINTS_PER_SCENE;
    this.hintsUsed = 0;
    this.missesThisScene = 0;
    this.elapsed = 0;
    this.timeLeft = this.sceneTimeLimit();
    this.lastMiss = null;
    this.hintRing = null;
    this.state = 'playing';
  }

  get leftCount() { return DIFFS_PER_SCENE - this.found.size; }
  get modeLabel() { return MODES.find((m) => m.id === this.mode).label; }

  // Spin (or re-spin) the golden thread from a found diff toward the nearest hidden one.
  spinThread(fromDiff) {
    const hidden = this.diffs.filter((d) => !this.found.has(d.id));
    if (hidden.length === 0) { this.thread = null; return null; }
    let nearest = hidden[0];
    let best = Infinity;
    for (const d of hidden) {
      const dd = dist(fromDiff.x, fromDiff.y, d.x, d.y);
      if (dd < best) { best = dd; nearest = d; }
    }
    // The knot stops at 62% of the way: direction + distance band, never the answer.
    const t = 0.62;
    this.thread = {
      fromId: fromDiff.id,
      toId: nearest.id,
      fromX: fromDiff.x, fromY: fromDiff.y,
      knotX: Math.round(fromDiff.x + (nearest.x - fromDiff.x) * t),
      knotY: Math.round(fromDiff.y + (nearest.y - fromDiff.y) * t),
      targetX: nearest.x, targetY: nearest.y,
      distance: Math.round(best),
      label: threadLabel(best),
    };
    this.snapped = false;
    return this.thread;
  }

  award(featId) {
    if (!this.feats.has(featId)) this.feats.add(featId);
  }

  checkFeats() {
    if (this.totalFinds >= 1) this.award('first-find');
    if (this.totalFinds >= 50) this.award('finds-50');
    if (this.typesFound.size >= CHANGE_TYPES.length) this.award('all-types');
    if (this.bestChain >= 3) this.award('chain-3');
    if (this.bestChain >= 5) this.award('chain-5');
    if (this.cleared >= 1) this.award('first-clear');
    if (this.cleared >= 5) this.award('five-clear');
    if (this.score >= 5000) this.award('score-5k');
    if (this.score >= 15000) this.award('score-15k');
    if (this.mode === 'endless' && this.cleared >= 3) this.award('endless-3');
  }

  // Click in panel coordinates (either panel maps to the same twin space).
  click(x, y) {
    if (this.state !== 'playing') return { result: 'ignored' };
    const hit = this.diffs.find(
      (d) => !this.found.has(d.id) && dist(x, y, d.x, d.y) <= d.r,
    );
    if (!hit) return this.miss(x, y);

    const followed = this.thread !== null && !this.snapped && this.thread.toId === hit.id;
    const wasSnapped = this.snapped;
    this.found.add(hit.id);
    this.totalFinds++;
    this.typesFound.add(hit.type);
    this.streak++;
    const multiplier = 1 + Math.min(this.streak - 1, 10) * 0.1;
    let points = Math.round(100 * multiplier);
    if (this.mode === 'zen') points = Math.round(points / 2);
    if (followed) {
      points += FOLLOW_BONUS;
      this.chain++;
      this.bestChain = Math.max(this.bestChain, this.chain);
      this.award('first-follow');
      this.message = `THREAD FOLLOWED +${FOLLOW_BONUS} · chain x${this.chain}`;
      this.messageKind = 'follow';
    } else {
      if (this.thread && !this.snapped) this.chain = 0; // jumped off the thread
      this.message = `${hit.type.toUpperCase()} FOUND +${points}`;
      this.messageKind = 'find';
    }
    if (wasSnapped) this.award('snap-recover');
    this.score += points;
    this.lastMiss = null;
    if (this.hintRing && this.hintRing.diffId === hit.id) this.hintRing = null;
    this.spinThread(hit);
    this.checkFeats();

    if (this.found.size >= DIFFS_PER_SCENE) return this.clearScene(points, followed);
    return { result: 'found', diff: hit, points, followed, thread: this.thread };
  }

  miss(x, y) {
    this.totalMisses++;
    this.missesThisScene++;
    this.streak = 0;
    this.chain = 0;
    const hadThread = this.thread !== null && !this.snapped;
    if (hadThread) {
      this.snapped = true; // clue gone until the next find re-spins it
      this.justSnapped = true;
    }
    this.lastMiss = { x: Math.round(x), y: Math.round(y) };
    if (this.mode !== 'zen') this.timeLeft = Math.max(0, this.timeLeft - MISS_SECONDS);
    this.message = hadThread
      ? `THREAD SNAPPED! -${MISS_SECONDS}s · clue lost until next find`
      : `MISS -${this.mode === 'zen' ? 0 : MISS_SECONDS}s · streak reset`;
    this.messageKind = 'snap';
    if (this.timeLeft <= 0 && this.mode !== 'zen') this.lose('time');
    return { result: 'miss', snapped: hadThread, timeLeft: this.timeLeft };
  }

  useHint() {
    if (this.state !== 'playing' || this.hintsLeft <= 0) return { result: 'no-hint' };
    const hidden = this.diffs.filter((d) => !this.found.has(d.id));
    if (hidden.length === 0) return { result: 'no-hint' };
    // Hint rings the thread's target when a thread is live, else the first hidden diff.
    const target = (this.thread && !this.snapped)
      ? hidden.find((d) => d.id === this.thread.toId) || hidden[0]
      : hidden[0];
    if (this.hintsLeft !== Infinity) this.hintsLeft--;
    this.hintsUsed++;
    this.score = Math.max(0, this.score - HINT_COST);
    this.hintRing = { x: target.x, y: target.y, diffId: target.id };
    this.message = `HINT -${HINT_COST} · ring marks one hidden twin`;
    this.messageKind = 'hint';
    return { result: 'hint', diff: target, hintsLeft: this.hintsLeft };
  }

  clearScene(lastPoints = 0, followed = false) {
    const timeBonus = this.mode === 'zen' ? 0 : Math.round(this.timeLeft) * 5;
    this.score += timeBonus;
    this.cleared++;
    if (this.missesThisScene === 0) this.award('clean-scene');
    if (this.hintsUsed === 0) this.award('hintless');
    if (this.elapsed < 35) this.award('swift');
    if (this.mode === 'zen') this.award('zen-clear');
    if (this.mode === 'rush') this.award('rush-clear');
    this.log.push({
      scene: this.scene.name,
      found: this.found.size,
      misses: this.missesThisScene,
      hints: this.hintsUsed,
      seconds: Math.round(this.elapsed),
      score: this.score,
    });
    this.thread = null;
    this.checkFeats();
    if (this.mode === 'campaign' && this.cleared >= SCENES.length) {
      this.state = 'won';
      this.award('campaign-clear');
      this.message = 'ALL 14 TWINS SEALED — CAMPAIGN CLEAR!';
    } else if (this.mode === 'rush' && this.cleared >= SCENES.length) {
      this.state = 'won';
      this.message = 'RUSH COMPLETE — ALL 14 SCENES CLEARED!';
    } else {
      this.state = 'scene-clear';
      this.message = `SCENE CLEAR! time bonus +${timeBonus}`;
    }
    this.messageKind = 'clear';
    return { result: 'clear', points: lastPoints, followed, timeBonus, state: this.state };
  }

  nextScene() {
    if (this.state === 'won' || this.state === 'lost') return false;
    if (this.mode === 'endless') this.banked = Math.max(0, this.timeLeft) + 25;
    this.orderPos++;
    this.startScene();
    this.message = '';
    return true;
  }

  lose(reason = 'time') {
    this.state = 'lost';
    this.message = reason === 'time' ? 'TIME UP — THE THREAD GOES DARK' : 'RUN OVER';
    this.messageKind = 'snap';
    this.log.push({
      scene: this.scene.name,
      found: this.found.size,
      misses: this.missesThisScene,
      hints: this.hintsUsed,
      seconds: Math.round(this.elapsed),
      score: this.score,
    });
  }

  tick(dt) {
    if (this.state !== 'playing') return;
    this.elapsed += dt;
    if (this.mode !== 'zen') {
      this.timeLeft -= dt;
      if (this.timeLeft <= 0) {
        this.timeLeft = 0;
        this.lose('time');
      }
    }
  }

  // Snapshot for renderers/tests: plain data, no engine internals leaking.
  summary() {
    return {
      mode: this.mode, state: this.state, score: this.score,
      scene: this.scene.name, sceneIndex: this.sceneIndex,
      found: this.found.size, left: this.leftCount,
      chain: this.chain, streak: this.streak, cleared: this.cleared,
      feats: this.feats.size, featsTotal: FEATS.length,
      timeLeft: this.mode === 'zen' ? null : Math.ceil(this.timeLeft),
      thread: this.thread && !this.snapped
        ? { toId: this.thread.toId, label: this.thread.label, distance: this.thread.distance }
        : null,
      snapped: this.snapped,
    };
  }
}

export { SCENES, CHANGE_TYPES, FEATS, MODES };
