// The Ashfall Observatory v0.3.0 — pure deterministic sim.
// No DOM, no randomness: stake readings, drill verdicts, ranks and
// the sealed depth rules live here; the browser only animates them.
export const VERSION = '0.3.0';

// A field is a grid of basalt plots. One plot hides the magma vent.
// The keeper plants listening stakes; each stake reports the exact
// Manhattan distance to the vent (its ring). Deduce the vent, then
// drill. The candidate set is never shown — reading the rings is
// the game.
export const LEVELS = [
  {
    n: 1, name: 'First Tremor', field: 'The Ash Flats', w: 7, h: 5,
    vent: [5, 2], blocked: [[1, 2], [2, 2], [3, 4]], drills: 2,
    hint: 'Plant a stake: its ring counts plots to the vent. Two rings cross in few places.',
    sky: [0x2b1d2e, 0xc97a52], fog: 0x9a7460, sun: 0xffb37a, ground: 0xc4ab92,
  },
  {
    n: 2, name: 'The Cracked Shelf', field: 'The Basalt Shelf', w: 7, h: 5,
    vent: [1, 3], blocked: [[3, 1], [3, 2], [4, 2], [5, 4]], drills: 2,
    hint: 'Lava cracks take no stake and no drill. Ring the shelf from its corners.',
    sky: [0x1f1a33, 0xb96a58], fog: 0x8a6558, sun: 0xff9a66, ground: 0xbfa08e,
  },
  {
    n: 3, name: 'Under the Cone', field: 'The Cone Foot', w: 8, h: 5,
    vent: [6, 3], blocked: [[2, 0], [3, 1], [4, 1], [4, 3], [1, 4]], drills: 2,
    hint: 'A wide field lies with two rings. A third stake, placed to split the suspects, tells truth.',
    sky: [0x171226, 0xa85a5e], fog: 0x7a5a5e, sun: 0xff8a5e, ground: 0xb2948a,
  },
  {
    n: 4, name: 'The Decoy Corners', field: 'The Glassy Apron', w: 8, h: 6,
    vent: [6, 1], blocked: [[0, 0], [7, 0], [0, 5], [7, 5], [3, 0], [3, 1], [3, 2], [3, 3], [5, 4], [1, 4]], drills: 2,
    hint: 'The corners are cracked glass and take no stake. Ring from the edges they guard.',
    sky: [0x241631, 0xd98a5a], fog: 0x8f6258, sun: 0xffa06a, ground: 0xc9a184,
  },
  {
    n: 5, name: 'The Crack Maze', field: 'The Riven Terrace', w: 8, h: 6,
    vent: [2, 4], blocked: [[0, 0], [7, 0], [0, 5], [7, 5], [4, 0], [4, 1], [4, 2], [2, 2], [3, 2], [6, 3], [1, 1]], drills: 2,
    hint: 'Cracks wall the terrace in two. A stake on each side hears more than two together.',
    sky: [0x1a1c38, 0xb4656b], fog: 0x74606e, sun: 0xff8f6e, ground: 0xa89096,
  },
  {
    n: 6, name: 'The Long Dusk', field: 'The Summit Apron', w: 9, h: 6,
    vent: [7, 4], blocked: [[0, 0], [8, 0], [0, 5], [8, 5], [2, 1], [3, 1], [4, 1], [4, 2], [4, 3], [6, 0], [1, 4], [7, 2]], drills: 2,
    hint: 'Nine plots wide and the light failing. Spread stakes far apart; close rings agree too easily.',
    sky: [0x12142c, 0x9e5560], fog: 0x665468, sun: 0xff7f5e, ground: 0x9a8a9c,
  },
  {
    n: 7, name: 'The Ember Stair', field: 'The Cinder Stair', w: 9, h: 6,
    vent: [4, 2], blocked: [[0, 0], [8, 0], [0, 5], [8, 5], [1, 0], [7, 0], [0, 2], [8, 3], [1, 5], [7, 5], [2, 3], [3, 2], [5, 4]], drills: 2,
    hint: 'The rim is cracked where you would ring from. Listen from the stair itself.',
    sky: [0x20142c, 0xe08a4e], fog: 0x8f5f4a, sun: 0xffa668, ground: 0xc79a76,
  },
  {
    n: 8, name: 'The Quiet Shelf', field: 'The Pale Shelf', w: 9, h: 6,
    vent: [6, 3], blocked: [[0, 0], [8, 0], [0, 5], [8, 5], [3, 1], [3, 2]], drills: 3, budget: 6,
    hint: 'A quiet shelf at first light, stakes to spare. Spend one to be certain.',
    sky: [0x2c2a44, 0xe8b07a], fog: 0xa8876e, sun: 0xffc98a, ground: 0xd6bd9c,
  },
  {
    n: 9, name: 'The Split Caldera', field: 'The Caldera Rim', w: 10, h: 6,
    vent: [8, 4], blocked: [[0, 0], [9, 0], [0, 5], [9, 5], [4, 0], [4, 1], [4, 2], [4, 3], [5, 3], [5, 4], [5, 5], [2, 3], [7, 1]], drills: 2,
    hint: 'A crack splits the caldera rim to rim. One stake each side, or the rings lie together.',
    sky: [0x1a1430, 0xc96a52], fog: 0x7d5a56, sun: 0xff9660, ground: 0xb08a7c,
  },
  {
    n: 10, name: 'The Listening Hollow', field: 'The Hollow', w: 9, h: 6,
    vent: [3, 3], blocked: [[0, 0], [8, 0], [0, 5], [8, 5], [5, 2], [5, 3], [2, 1]], drills: 3, budget: 6,
    hint: 'The hollow holds its breath. Three bits, a full satchel — listen long, drill once.',
    sky: [0x14262e, 0x8aa87e], fog: 0x5f7268, sun: 0xffc98a, ground: 0xa8b096,
  },
  {
    n: 11, name: 'The Ashen Labyrinth', field: 'The Labyrinth Flats', w: 10, h: 7,
    vent: [2, 5], blocked: [[0, 0], [9, 0], [0, 6], [9, 6], [3, 0], [3, 1], [3, 2], [6, 2], [6, 3], [6, 4], [4, 5], [7, 5], [1, 3], [8, 1]], drills: 2,
    hint: 'Crack walls braid the flats. Stake the braid\'s ends, not its knots.',
    sky: [0x1c1a2e, 0x9a7a8a], fog: 0x6e6070, sun: 0xffa87e, ground: 0x9c94a4,
  },
  {
    n: 12, name: "The Observatory's Eye", field: 'The Summit Eye', w: 10, h: 7,
    vent: [5, 3], blocked: [[0, 0], [9, 0], [0, 6], [9, 6], [1, 0], [8, 0], [0, 2], [9, 4], [1, 6], [8, 6], [3, 3], [6, 3], [5, 1], [5, 5]], drills: 2, budget: 4,
    hint: 'Four stakes only, and the rim is cracked. Every ring must earn its place.',
    sky: [0x0e1026, 0xc25a4a], fog: 0x5e4a56, sun: 0xff8a5e, ground: 0x8f8296,
  },
];

// Sealed depth rules (M4 unseals): defined + ablation-tested now,
// shown in the UI as "?" chips.
export const RULES = {
  ashDrift: { name: 'Ash drift', blurb: 'Wind bends every reading one plot downwind.' },
  burial: { name: 'Burial', blurb: 'Ash buries a stake after a few more are planted; its ring fades.' },
  pulse: { name: 'Pressure pulse', blurb: 'The mountain breathes: readings widen to a band, never exact.' },
};

export const key = (x, y) => x + ',' + y;
export const dist = (ax, ay, bx, by) => Math.abs(ax - bx) + Math.abs(ay - by);

export function levelByN(n) {
  return LEVELS.find((l) => l.n === n) || LEVELS[0];
}

export function isBlocked(level, x, y) {
  return level.blocked.some(([bx, by]) => bx === x && by === y);
}

export function inField(level, x, y) {
  return x >= 0 && y >= 0 && x < level.w && y < level.h;
}

// Solver (tests + par only, never shown): smallest stake set whose
// readings uniquely identify the vent. Brute force by subset size.
export function solvePar(level) {
  const cells = [];
  for (let y = 0; y < level.h; y++) for (let x = 0; x < level.w; x++) {
    if (!isBlocked(level, x, y) && !(x === level.vent[0] && y === level.vent[1])) cells.push([x, y]);
  }
  const identifies = (set) => {
    const want = set.map(([x, y]) => dist(x, y, level.vent[0], level.vent[1]));
    let matches = 0;
    const all = [];
    for (let y = 0; y < level.h; y++) for (let x = 0; x < level.w; x++)
      if (!isBlocked(level, x, y)) all.push([x, y]);
    for (const [cx, cy] of all) {
      if (set.every(([x, y], i) => dist(x, y, cx, cy) === want[i])) matches++;
    }
    return matches === 1;
  };
  for (let k = 1; k <= 4; k++) {
    const idx = Array.from({ length: k }, (_, i) => i);
    for (;;) {
      const set = idx.map((i) => cells[i]);
      if (identifies(set)) return { par: k, stakes: set };
      let i = k - 1;
      while (i >= 0 && idx[i] === cells.length - k + i) i--;
      if (i < 0) break;
      idx[i]++;
      for (let j = i + 1; j < k; j++) idx[j] = idx[j - 1] + 1;
    }
  }
  return { par: 5, stakes: cells.slice(0, 5) };
}

for (const level of LEVELS) {
  const { par, stakes } = solvePar(level);
  level.par = par;
  level.solutionStakes = stakes;
  if (level.budget === undefined) level.budget = par + 3;
}

export function createGame(levelN) {
  const level = levelByN(levelN);
  return {
    level, stakes: [], drillsLeft: level.drills, drillsUsed: 0,
    won: false, lost: false, lastEvent: null,
  };
}

export function readingAt(level, x, y, rules = {}) {
  let [vx, vy] = level.vent;
  if (rules.ashDrift) { vx += rules.ashDrift[0]; vy += rules.ashDrift[1]; }
  const d = dist(x, y, vx, vy);
  if (rules.pulse) return { band: [Math.max(0, d - 1), d + 1] };
  return { exact: d };
}

export function plantStake(game, x, y, rules = {}) {
  const { level } = game;
  if (game.won || game.lost) return deny(game, 'The field is settled. Survey it again with R.');
  if (!inField(level, x, y)) return deny(game, 'That is off the surveyed field.');
  if (isBlocked(level, x, y)) return deny(game, 'A lava crack takes no stake.');
  if (game.stakes.some((s) => s.x === x && s.y === y && !s.buried)) {
    return deny(game, 'A stake already listens there.');
  }
  if (game.stakes.filter((s) => !s.buried).length >= level.budget) {
    return deny(game, 'The stake satchel is empty. Drill, or survey again.');
  }
  const stake = { x, y, reading: readingAt(level, x, y, rules), buried: false, age: 0 };
  game.stakes.push(stake);
  if (rules.burial) {
    for (const s of game.stakes) {
      if (s !== stake && !s.buried) { s.age++; if (s.age >= rules.burial) s.buried = true; }
    }
  }
  game.lastEvent = { type: 'stake', x, y, reading: stake.reading };
  return { ok: true, stake };
}

export function drill(game, x, y) {
  const { level } = game;
  if (game.won || game.lost) return deny(game, 'The field is settled. Survey it again with R.');
  if (!inField(level, x, y)) return deny(game, 'That is off the surveyed field.');
  if (isBlocked(level, x, y)) return deny(game, 'The drill would melt in a lava crack.');
  if (game.drillsLeft <= 0) return deny(game, 'No drill bits remain.');
  game.drillsLeft--; game.drillsUsed++;
  if (x === level.vent[0] && y === level.vent[1]) {
    game.won = true;
    game.lastEvent = { type: 'win', x, y, rank: rankFor(game) };
    return { ok: true, hit: true, rank: game.lastEvent.rank };
  }
  const near = dist(x, y, level.vent[0], level.vent[1]);
  if (game.drillsLeft <= 0) game.lost = true;
  game.lastEvent = { type: 'miss', x, y, near, lost: game.lost };
  return { ok: true, hit: false, near, lost: game.lost };
}

function deny(game, message) {
  game.lastEvent = { type: 'deny', message };
  return { ok: false, message };
}

export function stakesUsed(game) {
  return game.stakes.length;
}

export function rankFor(game) {
  const used = stakesUsed(game);
  if (used <= game.level.par && game.drillsUsed <= 1) return 'S';
  if (used <= game.level.par + 1 && game.drillsUsed <= 1) return 'A';
  return 'B';
}

// Candidate plots consistent with all live stake readings.
// Solver/bot use only — the UI never paints these.
export function candidates(game) {
  const { level } = game;
  const out = [];
  for (let y = 0; y < level.h; y++) for (let x = 0; x < level.w; x++) {
    if (isBlocked(level, x, y)) continue;
    const ok = game.stakes.filter((s) => !s.buried).every((s) => {
      const d = dist(s.x, s.y, x, y);
      return s.reading.exact !== undefined
        ? d === s.reading.exact
        : d >= s.reading.band[0] && d <= s.reading.band[1];
    });
    if (ok) out.push([x, y]);
  }
  return out;
}
