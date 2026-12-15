// Twin Hunt — scene definitions. Every picture is drawn from code: a seeded
// scatter of hand-shaped objects over a themed backdrop. A level's right
// panel is the same scene with a few objects quietly mutated.
export const PANEL_W = 560;
export const PANEL_H = 420;

function mulberry(seed) {
  let a = seed >>> 0;
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export const LEVELS = [
  {
    name: 'Harbor at Dawn', seed: 1103, diffs: 5, time: 150, subtle: 0,
    sky: ['#ffd9a0', '#ff9e7d', '#7ec8e3'], ground: '#2e7d9b', groundY: 300,
    hill: '#5b8e7d', hill2: '#3d6b5c', sun: [462, 74, 34, '#fff3b0'], backdrop: 'sea',
    kinds: ['boat', 'cloud', 'bird', 'lamp', 'house', 'tree', 'flag', 'flower'],
    palette: ['#e63946', '#f4a261', '#2a9d8f', '#e9c46a', '#457b9d', '#ef476f', '#06d6a0', '#ffd166'],
    blurb: 'Fishing boats, gulls and lamplight. Five things are not quite right.',
  },
  {
    name: 'The Clockwork Conservatory', seed: 2207, diffs: 6, time: 150, subtle: 0.25,
    sky: ['#d8f3dc', '#95d5b2', '#40916c'], ground: '#1b4332', groundY: 318,
    hill: '#2d6a4f', hill2: '#1b4332', sun: [84, 66, 28, '#fefae0'], backdrop: 'glasshouse',
    kinds: ['tree', 'flower', 'mushroom', 'lantern', 'bird', 'cloud', 'teapot', 'cat'],
    palette: ['#ff5d8f', '#ffb703', '#8ecae6', '#90e0a8', '#f15bb5', '#fee440', '#00bbf9', '#9b5de5'],
    blurb: 'Brass, glass and very suspicious topiary.',
  },
  {
    name: 'Night Market on Lantern Row', seed: 3311, diffs: 7, time: 140, subtle: 0.45,
    sky: ['#1d3557', '#3a2e6b', '#7b2d8b'], ground: '#241b3a', groundY: 322,
    hill: '#2b2d5c', hill2: '#1a1b3d', sun: [486, 62, 26, '#f1fa8c'], backdrop: 'city',
    kinds: ['lantern', 'house', 'umbrella', 'teapot', 'star', 'cat', 'flag', 'bottle'],
    palette: ['#ffbe0b', '#fb5607', '#ff006e', '#8338ec', '#3a86ff', '#06d6a0', '#ffd166', '#ef476f'],
    blurb: 'Steam, neon and one stall that changed its sign.',
  },
  {
    name: 'Alpine Observatory', seed: 4417, diffs: 8, time: 140, subtle: 0.6,
    sky: ['#0b1d3a', '#274690', '#7fb3d5'], ground: '#dfe9f5', groundY: 330,
    hill: '#5d7fa3', hill2: '#3c5a7d', sun: [96, 70, 24, '#eaf6ff'], backdrop: 'mountains',
    kinds: ['pine', 'tent', 'star', 'lantern', 'snowman', 'bird', 'house', 'flag'],
    palette: ['#e63946', '#f4a261', '#2a9d8f', '#ffd166', '#ef476f', '#4cc9f0', '#f72585', '#90e0a8'],
    blurb: 'Thin air, thick snow, telescopes pointing at secrets.',
  },
  {
    name: 'The Coral Library', seed: 5521, diffs: 9, time: 135, subtle: 0.8,
    sky: ['#073b4c', '#118ab2', '#06d6a0'], ground: '#0a4d5c', groundY: 336,
    hill: '#0e6b7a', hill2: '#084c61', sun: [470, 58, 22, '#caf0f8'], backdrop: 'reef',
    kinds: ['fish', 'coral', 'shell', 'book', 'bottle', 'star', 'lantern', 'flower'],
    palette: ['#ffd166', '#ef476f', '#06d6a0', '#4cc9f0', '#f15bb5', '#fee440', '#ff8fa3', '#90e0a8'],
    blurb: 'Every book is waterproof. Not every fish is honest.',
  },
  {
    name: 'Skyport Festival', seed: 6637, diffs: 10, time: 130, subtle: 1,
    sky: ['#ffe5ec', '#ffc2d1', '#a2d2ff'], ground: '#6a8eae', groundY: 340,
    hill: '#8ecae6', hill2: '#5e8ca8', sun: [280, 60, 30, '#fff8d6'], backdrop: 'clouds',
    kinds: ['balloon', 'cloud', 'bird', 'flag', 'umbrella', 'lantern', 'star', 'teapot'],
    palette: ['#ff5d8f', '#ffb703', '#3a86ff', '#06d6a0', '#8338ec', '#fb5607', '#00bbf9', '#ef476f'],
    blurb: 'Ten differences hiding in the bunting. Good luck, spotter.',
  },
];

const SKY_KINDS = new Set(['cloud', 'bird', 'star', 'balloon', 'flag', 'lantern']);
const ASYMMETRIC = new Set(['boat', 'bird', 'cat', 'fish', 'teapot', 'flag', 'umbrella', 'house']);

export function buildLevel(index) {
  const cfg = LEVELS[index];
  const rnd = mulberry(cfg.seed);
  const objects = [];
  const cols = 7, rows = 5;
  let id = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (rnd() < 0.16) continue;
      const kind = cfg.kinds[Math.floor(rnd() * cfg.kinds.length)];
      const x = 44 + c * 78 + (rnd() - 0.5) * 34;
      const skyBand = SKY_KINDS.has(kind);
      const y = skyBand
        ? 46 + rnd() * (cfg.groundY - 130)
        : cfg.groundY - 96 + r * 26 + (rnd() - 0.5) * 18;
      objects.push({
        id: id++, kind,
        x: Math.max(30, Math.min(PANEL_W - 30, x)),
        y: Math.max(34, Math.min(PANEL_H - 30, y)),
        s: 17 + rnd() * 15,
        c: cfg.palette[Math.floor(rnd() * cfg.palette.length)],
        c2: cfg.palette[Math.floor(rnd() * cfg.palette.length)],
        flip: rnd() < 0.5 ? 1 : -1,
        detail: rnd() < 0.55,
        rot: (rnd() - 0.5) * 0.14,
      });
    }
  }
  // Choose differences spread across the panel, never two neighbours.
  const shuffled = [...objects].sort(() => rnd() - 0.5);
  const picked = [];
  for (const o of shuffled) {
    if (picked.length >= cfg.diffs) break;
    if (picked.some((p) => Math.hypot(p.x - o.x, p.y - o.y) < 105)) continue;
    picked.push(o);
  }
  for (const o of shuffled) {
    if (picked.length >= cfg.diffs) break;
    if (!picked.includes(o)) picked.push(o);
  }
  const mutations = ['color', 'vanish', 'detail', 'grow', 'flip', 'color2', 'shrink', 'shift', 'detail', 'color'];
  const diffs = picked.map((o, i) => {
    let type = mutations[i % mutations.length];
    if (type === 'flip' && !ASYMMETRIC.has(o.kind)) type = 'color2';
    if (cfg.subtle >= 0.8 && type === 'vanish') type = 'shrink';
    return { id: o.id, x: o.x, y: o.y, r: Math.max(30, o.s + 15), type, kind: o.kind };
  });
  const right = objects.map((o) => {
    const d = diffs.find((q) => q.id === o.id);
    if (!d) return { ...o };
    const m = { ...o };
    if (d.type === 'vanish') m.hidden = true;
    if (d.type === 'color') m.c = cfg.palette[(cfg.palette.indexOf(o.c) + 3) % cfg.palette.length];
    if (d.type === 'color2') m.c2 = cfg.palette[(cfg.palette.indexOf(o.c2) + 4) % cfg.palette.length];
    if (d.type === 'detail') m.detail = !o.detail;
    if (d.type === 'grow') m.s = o.s * (1.42 - cfg.subtle * 0.18);
    if (d.type === 'shrink') m.s = o.s * (0.58 + cfg.subtle * 0.14);
    if (d.type === 'flip') m.flip = -o.flip;
    if (d.type === 'shift') { m.x = o.x + 17; d.x = o.x + 8; }
    return m;
  });
  return { cfg, objects, right, diffs };
}
