// Threadline Twins — scene catalog: every number in the title is counted from this data.
// 14 named scenes, 6 differences each (84 total), 6 change types, 18 feats, 4 modes.

export const CHANGE_TYPES = [
  { id: 'vanished', label: 'Vanished', blurb: 'present on the left, gone on the right' },
  { id: 'recolored', label: 'Recolored', blurb: 'same prop, a clearly different colour' },
  { id: 'shifted', label: 'Shifted', blurb: 'the prop moved to a new spot' },
  { id: 'resized', label: 'Resized', blurb: 'the prop grew or shrank' },
  { id: 'extra', label: 'Extra', blurb: 'only on the right, never on the left' },
  { id: 'flipped', label: 'Flipped', blurb: 'the prop is mirrored left-to-right' },
];

// Prop kinds the painter knows. `asym` kinds look visibly different when mirrored,
// so a "flipped" difference is always drawn from those.
export const PROP_KINDS = [
  'flag', 'teapot', 'bird', 'key', 'shoe', 'umbrella', 'fish', 'snail', 'signpost',
  'mug', 'kite', 'sailboat', 'lamp', 'mushroom', 'tree', 'flower', 'star', 'moon',
  'sun', 'cloud', 'house', 'castle', 'rocket', 'balloon', 'book', 'clock', 'gem',
  'crown', 'anchor', 'shell', 'leaf', 'apple', 'pear', 'cupcake', 'lantern', 'bell',
  'hat', 'scissors', 'guitar', 'telescope',
];
export const ASYM_KINDS = [
  'flag', 'teapot', 'bird', 'key', 'shoe', 'umbrella', 'fish', 'snail', 'signpost',
  'mug', 'kite', 'sailboat', 'scissors', 'guitar', 'telescope', 'hat',
];

// Each scene: a backdrop style, a five-colour prop palette, and the prop pool it draws from.
// The engine seeds placement per scene, so twins are near-identical but never a rigid shelf grid.
export const SCENES = [
  { name: 'Harbor Dawn', bg: 'harbor', sky: ['#ffd9a0', '#ff9e7d'], ground: '#2e6f8e',
    palette: ['#e4572e', '#f2a541', '#2a9d8f', '#e9c46a', '#9b5de5'],
    pool: ['sailboat', 'anchor', 'flag', 'shell', 'fish', 'lantern', 'bird', 'sun', 'cloud', 'mug'] },
  { name: 'Mushroom Hollow', bg: 'forest', sky: ['#cdeac0', '#7fb069'], ground: '#386641',
    palette: ['#d90429', '#f4d35e', '#43aa8b', '#90be6d', '#f3722c'],
    pool: ['mushroom', 'tree', 'snail', 'leaf', 'flower', 'lantern', 'hat', 'apple', 'bird', 'bell'] },
  { name: 'Night Market', bg: 'market', sky: ['#2b2d5c', '#574b90'], ground: '#3a2e5c',
    palette: ['#ffbe0b', '#fb5607', '#ff006e', '#8338ec', '#3a86ff'],
    pool: ['lantern', 'umbrella', 'cupcake', 'mug', 'teapot', 'bell', 'kite', 'gem', 'hat', 'book'] },
  { name: 'Cloud Atelier', bg: 'sky', sky: ['#aee7ff', '#e0f7ff'], ground: '#b8e3f0',
    palette: ['#ef476f', '#ffd166', '#06d6a0', '#118ab2', '#9b5de5'],
    pool: ['cloud', 'kite', 'balloon', 'bird', 'star', 'umbrella', 'rocket', 'flower', 'flag', 'sun'] },
  { name: 'Desert Caravan', bg: 'desert', sky: ['#ffe5b4', '#ffb26b'], ground: '#e09f3e',
    palette: ['#9e2a2b', '#e09f3e', '#335c67', '#fff3b0', '#540b0e'],
    pool: ['sun', 'signpost', 'hat', 'key', 'gem', 'lantern', 'mug', 'shoe', 'telescope', 'book'] },
  { name: 'Coral Garden', bg: 'reef', sky: ['#90e0ef', '#0077b6'], ground: '#023e8a',
    palette: ['#ff70a6', '#ffd670', '#70d6ff', '#ff9770', '#e9ff70'],
    pool: ['fish', 'shell', 'anchor', 'star', 'gem', 'snail', 'flower', 'balloon', 'leaf', 'crown'] },
  { name: 'Clockwork Library', bg: 'library', sky: ['#f4e1c1', '#deb887'], ground: '#8b5e34',
    palette: ['#6a040f', '#9d0208', '#dc2f02', '#e85d04', '#370617'],
    pool: ['book', 'clock', 'key', 'lamp', 'teapot', 'mug', 'telescope', 'bell', 'hat', 'scissors'] },
  { name: 'Snowcap Village', bg: 'snow', sky: ['#dbeafe', '#93c5fd'], ground: '#f8fafc',
    palette: ['#dc2626', '#2563eb', '#059669', '#d97706', '#7c3aed'],
    pool: ['house', 'tree', 'lantern', 'mug', 'hat', 'bell', 'star', 'shoe', 'mushroom', 'signpost'] },
  { name: 'Star Observatory', bg: 'night', sky: ['#0f172a', '#312e81'], ground: '#1e293b',
    palette: ['#facc15', '#38bdf8', '#f472b6', '#a78bfa', '#34d399'],
    pool: ['star', 'moon', 'rocket', 'telescope', 'gem', 'lantern', 'kite', 'cloud', 'crown', 'book'] },
  { name: 'Orchard Picnic', bg: 'meadow', sky: ['#fef9c3', '#bbf7d0'], ground: '#65a30d',
    palette: ['#dc2626', '#f59e0b', '#16a34a', '#ec4899', '#8b5cf6'],
    pool: ['apple', 'pear', 'cupcake', 'flower', 'tree', 'umbrella', 'teapot', 'bird', 'leaf', 'mug'] },
  { name: 'Castle Treasury', bg: 'castle', sky: ['#e0e7ff', '#a5b4fc'], ground: '#64748b',
    palette: ['#b45309', '#dc2626', '#2563eb', '#059669', '#7c3aed'],
    pool: ['castle', 'crown', 'gem', 'key', 'bell', 'lantern', 'book', 'flag', 'clock', 'guitar'] },
  { name: 'Rainy Arcade', bg: 'arcade', sky: ['#cbd5e1', '#94a3b8'], ground: '#475569',
    palette: ['#e11d48', '#f59e0b', '#0ea5e9', '#22c55e', '#a855f7'],
    pool: ['umbrella', 'shoe', 'hat', 'mug', 'lamp', 'signpost', 'bell', 'book', 'scissors', 'guitar'] },
  { name: 'Firefly Meadow', bg: 'dusk', sky: ['#312e81', '#7c3aed'], ground: '#14532d',
    palette: ['#fde047', '#4ade80', '#f472b6', '#38bdf8', '#fb923c'],
    pool: ['flower', 'mushroom', 'lantern', 'leaf', 'snail', 'bird', 'star', 'tree', 'gem', 'moon'] },
  { name: 'Twin Lighthouse', bg: 'harbor', sky: ['#bae6fd', '#38bdf8'], ground: '#0369a1',
    palette: ['#ef4444', '#f8fafc', '#f59e0b', '#10b981', '#6366f1'],
    pool: ['sailboat', 'anchor', 'flag', 'shell', 'fish', 'lantern', 'bird', 'sun', 'cloud', 'telescope'] },
];

export const MODES = [
  { id: 'campaign', label: 'Campaign', blurb: '14 scenes in order, timer shrinks each scene' },
  { id: 'rush', label: 'Timed Rush', blurb: '60 seconds per scene, clear as many as you can' },
  { id: 'endless', label: 'Endless Thread', blurb: 'random scenes, +25s banked per clear' },
  { id: 'zen', label: 'Zen Twins', blurb: 'no timer, endless hints, gentler score' },
];

// 18 feats. Every one is reachable in normal play; the engine checks them from run stats.
export const FEATS = [
  { id: 'first-find', name: 'First Thread', how: 'Find your first difference' },
  { id: 'first-follow', name: 'Thread Followed', how: 'Follow a golden thread to its target' },
  { id: 'chain-3', name: 'Chain of Three', how: 'Reach a thread chain of 3' },
  { id: 'chain-5', name: 'Chain of Five', how: 'Reach a thread chain of 5' },
  { id: 'clean-scene', name: 'Clean Hands', how: 'Clear a scene with no wrong click' },
  { id: 'first-clear', name: 'Scene Sealed', how: 'Clear any one scene' },
  { id: 'five-clear', name: 'Five Sealed', how: 'Clear 5 scenes in one run' },
  { id: 'campaign-clear', name: 'Twin Master', how: 'Clear all 14 Campaign scenes' },
  { id: 'hintless', name: 'Sharp Eyes', how: 'Clear a scene without a hint' },
  { id: 'swift', name: 'Swift Stitch', how: 'Clear a scene in under 35 seconds' },
  { id: 'zen-clear', name: 'Calm Twin', how: 'Clear a Zen Twins scene' },
  { id: 'rush-clear', name: 'Rush Hour', how: 'Clear a Timed Rush scene' },
  { id: 'endless-3', name: 'Long Thread', how: 'Clear 3 Endless Thread scenes' },
  { id: 'score-5k', name: 'Five Thousand', how: 'Reach 5,000 points in a run' },
  { id: 'score-15k', name: 'Fifteen Thousand', how: 'Reach 15,000 points in a run' },
  { id: 'all-types', name: 'Six Changes', how: 'Find all 6 change types' },
  { id: 'finds-50', name: 'Fifty Finds', how: 'Find 50 differences in a run' },
  { id: 'snap-recover', name: 'Mended Thread', how: 'Find a difference right after a snap' },
];

export const DIFFS_PER_SCENE = 6;
export const TITLE =
  'Threadline Twins: each find threads a clue to the nearest hidden twin, snaps on a miss — ' +
  '14 scenes, 84 differences, 6 change types, 18 feats, 4 modes';
