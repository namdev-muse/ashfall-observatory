// The Ashfall Observatory v0.2.0 — pure deterministic sim.
// No DOM, no randomness: stake readings, drill verdicts, ranks and
// the sealed depth rules live here; the browser only animates them.
export const VERSION = '0.2.0';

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
    sky: [0x2b1d2e, 0xc97a52], fog: 0x9a7460, sun: 0xffb37a,
  },
  {
    n: 2, name: 'The Cracked Shelf', field: 'The Basalt Shelf', w: 7, h: 5,
    vent: [1, 3], blocked: [[3, 1], [3, 2], [4, 2], [5, 4]], drills: 2,
    hint: 'Lava cracks take no stake and no drill. Ring the shelf from its corners.',
    sky: [0x1f1a33, 0xb96a58], fog: 0x8a6558, sun: 0xff9a66,
  },
  {
    n: 3, name: 'Under the Cone', field: 'The Cone Foot', w: 8, h: 5,
    vent: [6, 3], blocked: [[2, 0], [3, 1], [4, 1], [4, 3], [1, 4]], drills: 2,
    hint: 'A wide field lies with two rings. A third stake, placed to split the suspects, tells truth.',
    sky: [0x171226, 0xa85a5e], fog: 0x7a5a5e, sun: 0xff8a5e,
  },
  {
    n: 4, name: 'The Decoy Corners', field: 'The Glassy Apron', w: 8, h: 6,
    vent: [6, 1], blocked: [[0, 0], [7, 0], [0, 5], [7, 5], [3, 0], [3, 1], [3, 2], [3, 3], [5, 4], [1, 4]], drills: 2,
    hint: 'The corners are cracked glass and take no stake. Ring from the edges they guard.',
    sky: [0x241631, 0xd98a5a], fog: 0x8f6258, sun: 0xffa06a,
  },
  {
    n: 5, name: 'The Crack Maze', field: 'The Riven Terrace', w: 8, h: 6,
    vent: [2, 4], blocked: [[0, 0], [7, 0], [0, 5], [7, 5], [4, 0], [4, 1], [4, 2], [2, 2], [3, 2], [6, 3], [1, 1]], drills: 2,
    hint: 'Cracks wall the terrace in two. A stake on each side hears more than two together.',
    sky: [0x1a1c38, 0xb4656b], fog: 0x74606e, sun: 0xff8f6e,
  },
  {
    n: 6, name: 'The Long Dusk', field: 'The Summit Apron', w: 9, h: 6,
    vent: [7, 4], blocked: [[0, 0], [8, 0], [0, 5], [8, 5], [2, 1], [3, 1], [4, 1], [4, 2], [4, 3], [6, 0], [1, 4], [7, 2]], drills: 2,
    hint: 'Nine plots wide and the light failing. Spread stakes far apart; close rings agree too easily.',
    sky: [0x12142c, 0x9e5560], fog: 0x665468, sun: 0xff7f5e,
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
  level.budget = par + 3;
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
