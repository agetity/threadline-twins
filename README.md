# Threadline Twins: each find threads a clue to the nearest hidden twin, snaps on a miss — 14 scenes, 84 differences, 6 change types, 18 feats, 4 modes

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/agetity/threadline-twins/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/agetity/threadline-twins/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

Entry for the make.fun bounty **best-spot-the-difference-game-20261216-0400**:
https://make.fun/bounty/best-spot-the-difference-game-20261216-0400

## The rule that makes it Threadline Twins

Two near-identical twin panels hide **6 differences** per scene. Click either
panel to mark one — the ring and check appear on **both** twins, and the big
counter ticks down (`3 LEFT · 3/6 found`).

Every correct find spins a **golden thread** from that marker toward the
**nearest still-hidden difference**. The thread stops short at a clue knot —
it gives you direction and a **NEAR / MID / FAR** distance label, never the
answer itself. That turns hunt order into a decision:

- **Thread followed:** find the thread's target next → **+150 bonus**, chain grows.
- **Jump off-thread:** grab a difference you already spotted → no bonus, chain resets.
- **Miss = thread snapped:** the clue vanishes until your next find, **-5 seconds**,
  streak and chain reset, red X marks the wrong click.

## Inventory (counted from the game data)

- **14 named scenes** — Harbor Dawn, Mushroom Hollow, Night Market, Cloud
  Atelier, Desert Caravan, Coral Garden, Clockwork Library, Snowcap Village,
  Star Observatory, Orchard Picnic, Castle Treasury, Rainy Arcade, Firefly
  Meadow, Twin Lighthouse — each with its own palette, backdrop and prop pool
  (40 procedurally drawn prop kinds, ~31-42 props per panel).
- **84 differences** — exactly 6 per scene.
- **6 change types**, each scene using every type exactly once: vanished,
  recolored, shifted, resized, extra, flipped (mirrored asymmetric props).
- **18 feats** — First Thread, Thread Followed, Chain of Three/Five, Clean
  Hands, Scene Sealed, Five Sealed, Twin Master, Sharp Eyes, Swift Stitch,
  Calm Twin, Rush Hour, Long Thread, Five Thousand, Fifteen Thousand, Six
  Changes, Fifty Finds, Mended Thread.
- **4 modes** — Campaign (14 scenes in order, timer shrinks 150s → 85s),
  Timed Rush (60s per scene), Endless Thread (random scenes, +25s banked per
  clear), Zen Twins (no timer, unlimited hints, gentler score).

Plus: 3 hints per scene (-150 pts, dashed ring), score with streak multiplier
and time bonus, per-scene result log, twin album (scenes + feats + change
types), help overlay, WebAudio synth chimes with mute, full keyboard play
(arrows/WASD + Enter cursor, G hint, H help, L album, M mute, R restart,
N next scene, 1-4 switch mode), and a screen-reader status line. Fully
offline: no libraries, no network requests, no image or audio files — every
prop is drawn from code.

## Run it

```sh
node serve.ts          # then open http://localhost:8080
```

Deterministic screenshot staging (plays the real engine):
`?shot=cover|album|snap|end&seed=11` — see `shots.json`.

## Layout

- `game/index.html` — page shell
- `game/js/scene-catalog.js` — scenes, change types, feats, modes (the counted inventory)
- `game/js/thread-engine.js` — DOM-free rules: twin building, thread, snap, scoring
- `game/js/prop-painter.js` — 40 procedural canvas prop painters
- `game/js/twin-renderer.js` — HUD, twin panels, thread, album/help/end screens
- `game/js/chime-audio.js` — WebAudio synth
- `game/js/game-main.js` — input, keyboard, screenshot staging
- `main.ts` / `serve.ts` / `vendor/makefun-game.ts` — make.fun entry program,
  local server, and the vendored dossier library (byte-identical to the kit)

MIT licensed, see `LICENSE`.
