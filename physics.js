// The Ashfall Observatory v1.0.0 — pure deterministic sim.
// No DOM, no randomness: stake readings, drill verdicts, ranks and
// the depth rules live here; the browser only animates them.
export const VERSION = '1.0.0';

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
    rules: { ashDrift: [1, 0] },
    hint: 'Ash drift: the wind bends every reading east. Rings agree one plot east of the vent — drill one plot west of the agreement.',
    sky: [0x20142c, 0xe08a4e], fog: 0x8f5f4a, sun: 0xffa668, ground: 0xc79a76,
  },
  {
    n: 8, name: 'The Quiet Shelf', field: 'The Pale Shelf', w: 9, h: 6,
    vent: [6, 3], blocked: [[0, 0], [8, 0], [0, 5], [8, 5], [3, 1], [3, 2]], drills: 3, budget: 6,
    rules: { burial: 3 },
    hint: 'Burial: only three rings listen at once. A fourth stake silences the oldest — plant in the order you mean to keep.',
    sky: [0x2c2a44, 0xe8b07a], fog: 0xa8876e, sun: 0xffc98a, ground: 0xd6bd9c,
  },
  {
    n: 9, name: 'The Split Caldera', field: 'The Caldera Rim', w: 10, h: 6,
    vent: [8, 4], blocked: [[0, 0], [9, 0], [0, 5], [9, 5], [4, 0], [4, 1], [4, 2], [4, 3], [5, 3], [5, 4], [5, 5], [2, 3], [7, 1]], drills: 2,
    rules: { pulse: true }, budget: 5,
    hint: 'Pressure pulse: the mountain breathes in pairs, so every reading widens to two rings. The vent lies on one of them — never told which.',
    sky: [0x1a1430, 0xc96a52], fog: 0x7d5a56, sun: 0xff9660, ground: 0xb08a7c,
  },
  {
    n: 10, name: 'The Listening Hollow', field: 'The Hollow', w: 9, h: 6,
    vent: [3, 3], blocked: [[0, 0], [8, 0], [0, 5], [8, 5], [5, 2], [5, 3], [2, 1]], drills: 3, budget: 6,
    rules: { ashDrift: [0, 1], burial: 3 },
    hint: 'Drift and burial together: readings bend south, and the fourth stake silences the oldest. Correct the wind before the ash takes your first ring.',
    sky: [0x14262e, 0x8aa87e], fog: 0x5f7268, sun: 0xffc98a, ground: 0xa8b096,
  },
  {
    n: 11, name: 'The Ashen Labyrinth', field: 'The Labyrinth Flats', w: 10, h: 7,
    vent: [2, 5], blocked: [[0, 0], [9, 0], [0, 6], [9, 6], [3, 0], [3, 1], [3, 2], [6, 2], [6, 3], [6, 4], [4, 5], [7, 5], [1, 3], [8, 1]], drills: 2,
    rules: { ashDrift: [1, 0], pulse: true },
    hint: 'Drift and pulse together: paired rings, bent east. Where the pairs agree, step one plot west before you drill.',
    sky: [0x1c1a2e, 0x9a7a8a], fog: 0x6e6070, sun: 0xffa87e, ground: 0x9c94a4,
  },
  {
    n: 12, name: "The Observatory's Eye", field: 'The Summit Eye', w: 10, h: 7,
    vent: [5, 3], blocked: [[0, 0], [9, 0], [0, 6], [9, 6], [1, 0], [8, 0], [0, 2], [9, 4], [1, 6], [8, 6], [3, 3], [6, 3], [5, 1], [5, 5]], drills: 2, budget: 4,
    rules: { ashDrift: [0, -1], burial: 3, pulse: true },
    hint: 'Every rule at once, four stakes only: paired rings bent north, and a fourth stake silences the oldest. Every ring must earn its place.',
    sky: [0x0e1026, 0xc25a4a], fog: 0x5e4a56, sun: 0xff8a5e, ground: 0x8f8296,
  },
];

// Depth rules, unsealed at M4: taught alone on VII/VIII/IX, then
// combined on X/XI/XII. Each binds — ablation (rule off) changes
// par, the candidate set, or the live-ring count on its fields.
export const RULES = {
  ashDrift: { name: 'Ash drift', from: 7, blurb: 'Wind bends every reading one plot downwind; rings agree downwind of the vent.' },
  burial: { name: 'Burial', from: 8, blurb: 'Only three rings listen at once; a fourth stake buries the oldest and its ring is gone.' },
  pulse: { name: 'Pressure pulse', from: 9, blurb: 'The mountain breathes in pairs: every reading widens to two rings, never exact.' },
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

// A reading is measured to the vent shifted downwind (ash drift),
// then widened by the pressure pulse to a pair of rings: the true
// distance is one of the two, never told which. Pulse rounds the
// distance up to an even count r and reports the band [r-1, r], so
// neither end of the band is secretly exact.
export function readingFor(x, y, vx, vy, rules = {}) {
  let tx = vx, ty = vy;
  if (rules.ashDrift) { tx += rules.ashDrift[0]; ty += rules.ashDrift[1]; }
  const d = dist(x, y, tx, ty);
  if (rules.pulse) {
    const r = Math.ceil(d / 2) * 2;
    return { band: [Math.max(0, r - 1), r] };
  }
  return { exact: d };
}

export function readingAt(level, x, y, rules = level.rules || {}) {
  return readingFor(x, y, level.vent[0], level.vent[1], rules);
}

export function readingKey(reading) {
  return reading.exact !== undefined ? 'e' + reading.exact : 'b' + reading.band.join('-');
}

// Is candidate vent (cx, cy) consistent with a stake's reading?
export function consistentWith(stake, cx, cy, rules = {}) {
  let tx = cx, ty = cy;
  if (rules.ashDrift) { tx += rules.ashDrift[0]; ty += rules.ashDrift[1]; }
  const d = dist(stake.x, stake.y, tx, ty);
  return stake.reading.exact !== undefined
    ? d === stake.reading.exact
    : d >= stake.reading.band[0] && d <= stake.reading.band[1];
}

function openCells(level) {
  const cells = [];
  for (let y = 0; y < level.h; y++) for (let x = 0; x < level.w; x++) {
    if (!isBlocked(level, x, y)) cells.push([x, y]);
  }
  return cells;
}

// Solver (tests + par only, never shown): smallest stake set whose
// readings uniquely identify the vent under the field's rules.
// Stakes on the vent — or on the downwind plot the rings agree on —
// are excluded: a zero reading there is a giveaway, not a proof.
// Burial caps a proving set at the live-ring limit.
export function solvePar(level, rules = level.rules || {}) {
  const drift = rules.ashDrift || [0, 0];
  const target = [level.vent[0] + drift[0], level.vent[1] + drift[1]];
  const cells = openCells(level).filter(([x, y]) =>
    !(x === level.vent[0] && y === level.vent[1]) &&
    !(x === target[0] && y === target[1]));
  const all = openCells(level);
  const identifies = (set) => {
    const stakes = set.map(([x, y]) => ({ x, y, reading: readingAt(level, x, y, rules) }));
    let matches = 0;
    for (const [cx, cy] of all) {
      if (stakes.every((s) => consistentWith(s, cx, cy, rules))) {
        matches++;
        if (matches > 1) return false;
      }
    }
    return matches === 1;
  };
  const maxK = rules.burial ? Math.min(4, rules.burial) : 4;
  for (let k = 1; k <= maxK; k++) {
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

export function createGame(levelN, rulesOverride) {
  const level = levelByN(levelN);
  return {
    level, rules: rulesOverride || level.rules || {},
    stakes: [], drillsLeft: level.drills, drillsUsed: 0,
    won: false, lost: false, lastEvent: null,
  };
}

export function liveStakes(game) {
  return game.stakes.filter((s) => !s.buried);
}

export function plantStake(game, x, y, rulesOverride) {
  const { level } = game;
  const rules = rulesOverride || game.rules;
  if (game.won || game.lost) return deny(game, 'The field is settled. Survey it again with R.');
  if (!inField(level, x, y)) return deny(game, 'That is off the surveyed field.');
  if (isBlocked(level, x, y)) return deny(game, 'A lava crack takes no stake.');
  const existing = game.stakes.find((s) => s.x === x && s.y === y);
  if (existing && !existing.buried) return deny(game, 'A stake already listens there.');
  if (existing && existing.buried) {
    return deny(game, 'A buried stake sleeps there. Its ring is gone; choose fresh ash.');
  }
  if (game.stakes.length >= level.budget) {
    return deny(game, 'The stake satchel is empty. Drill, or survey again.');
  }
  const stake = { x, y, reading: readingAt(level, x, y, rules), buried: false, age: 0 };
  game.stakes.push(stake);
  let buried = null;
  if (rules.burial) {
    for (const s of game.stakes) if (s !== stake && !s.buried) s.age++;
    // Only `burial` rings listen at once: the oldest is swallowed.
    while (liveStakes(game).length > rules.burial) {
      buried = liveStakes(game)[0];
      buried.buried = true;
    }
  }
  game.lastEvent = { type: 'stake', x, y, reading: stake.reading, buried };
  return { ok: true, stake, buried };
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

// Candidate plots consistent with all live stake readings under
// the field's rules. Solver/bot use only — the UI never paints
// these, and buried rings no longer constrain anyone.
export function candidates(game) {
  const { level } = game;
  const live = liveStakes(game);
  return openCells(level).filter(([cx, cy]) =>
    live.every((s) => consistentWith(s, cx, cy, game.rules)));
}
