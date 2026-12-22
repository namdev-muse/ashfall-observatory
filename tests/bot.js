// The Ashfall Observatory v0.4.0 — solver + bot gates.
import * as P from '../physics.js';

let passed = 0, failed = 0;
function check(name, cond, extra) {
  if (cond) { passed++; console.log('  PASS ' + name); }
  else { failed++; console.error('  FAIL ' + name + (extra !== undefined ? ' — ' + extra : '')); }
}
function mulberry(seed) {
  return () => {
    seed |= 0; seed = seed + 0x6D2B79F5 | 0;
    let t = Math.imul(seed ^ seed >>> 15, 1 | seed);
    t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t;
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}

for (const level of P.LEVELS) {
  // solver bot: certified stakes, then drill the unique candidate
  {
    const g = P.createGame(level.n);
    for (const [x, y] of level.solutionStakes) P.plantStake(g, x, y);
    const cands = P.candidates(g);
    const d = cands.length === 1 ? P.drill(g, ...cands[0]) : { hit: false };
    check(`field ${level.n} solver bot clears at par rank S`,
      d.hit && d.rank === 'S' && P.stakesUsed(g) === level.par);
  }
  // adaptive bot: greedy information stakes (expected suspects,
  // spread tiebreak), reading the field's rules correctly — proves
  // the field is deducible without knowing the answer.
  {
    const g = P.createGame(level.n);
    let guard = 0;
    while (P.candidates(g).length > 1 && P.stakesUsed(g) < level.budget && guard++ < 20) {
      const cur = P.candidates(g);
      let best = null, bestScore = Infinity;
      for (let y = 0; y < level.h; y++) for (let x = 0; x < level.w; x++) {
        if (P.isBlocked(level, x, y)) continue;
        if (g.stakes.some((s) => s.x === x && s.y === y)) continue;
        const buckets = new Map();
        for (const [cx, cy] of cur) {
          const key = P.readingKey(P.readingFor(x, y, cx, cy, g.rules));
          buckets.set(key, (buckets.get(key) || 0) + 1);
        }
        const vals = [...buckets.values()];
        let score = vals.reduce((a, v) => a + v * v, 0) + Math.max(...vals) * 0.01;
        if (g.rules.burial && P.liveStakes(g).length >= g.rules.burial) {
          score += cur.length * 0.6; // planting now buries the oldest ring
        }
        if (g.stakes.length) {
          const spread = Math.min(...g.stakes.map((s) => P.dist(x, y, s.x, s.y)));
          score -= spread * 0.001;
        }
        if (score < bestScore) { bestScore = score; best = [x, y]; }
      }
      if (!best) break;
      P.plantStake(g, ...best);
    }
    const cands = P.candidates(g);
    const d = cands.length === 1 ? P.drill(g, ...cands[0]) : { hit: false };
    check(`field ${level.n} adaptive bot deduces and clears`,
      d.hit && P.stakesUsed(g) <= level.par + 2,
      `stakes ${P.stakesUsed(g)} cands ${cands.length}`);
    console.log(`  field ${level.n} adaptive stakes ${P.stakesUsed(g)} (par ${level.par}, budget ${level.budget})`);
  }
  // no-input bot never wins
  {
    const g = P.createGame(level.n);
    check(`field ${level.n} no-input bot cannot win`, !g.won && !g.lost);
  }
  // spam-one-plot bot: same stake, same drill
  {
    const g = P.createGame(level.n);
    // spam the first open plot (corners are cracked from field IV on)
    let sx = 0, sy = 0;
    outer: for (let y = 0; y < level.h; y++) for (let x = 0; x < level.w; x++) {
      if (!P.isBlocked(level, x, y) && !(x === level.vent[0] && y === level.vent[1])) { sx = x; sy = y; break outer; }
    }
    for (let i = 0; i < 12; i++) P.plantStake(g, sx, sy);
    let won = false;
    for (let i = 0; i < 4 && !g.lost && !g.won; i++) won = P.drill(g, sx, sy).hit || won;
    check(`field ${level.n} spam bot fails`, !won && P.stakesUsed(g) === 1);
  }
  // seeded random bot: random stakes, random drills
  {
    const rng = mulberry(1234 + level.n);
    let clears = 0; const trials = 4000;
    for (let t = 0; t < trials; t++) {
      const g = P.createGame(level.n);
      const cells = [];
      for (let y = 0; y < level.h; y++) for (let x = 0; x < level.w; x++)
        if (!P.isBlocked(level, x, y)) cells.push([x, y]);
      for (let i = cells.length - 1; i > 0; i--) {
        const j = Math.floor(rng() * (i + 1));
        [cells[i], cells[j]] = [cells[j], cells[i]];
      }
      for (let i = 0; i < level.budget; i++) P.plantStake(g, ...cells[i]);
      for (let i = 0; i < level.drills && !g.won && !g.lost; i++) {
        const c = cells[Math.floor(rng() * cells.length)];
        P.drill(g, ...c);
      }
      if (g.won) clears++;
    }
    const pct = (clears / trials) * 100;
    check(`field ${level.n} random bot clears <8%`, pct < 8, pct.toFixed(2) + '%');
    console.log(`  field ${level.n} random clear rate ${pct.toFixed(2)}% (${trials} trials)`);
  }
}


// One-strategy bots must fail the rule fields (M4 depth gate).
// The ignore-rules bot plays the plain game on every field: exact
// readings, no wind correction, band low taken as exact, buried
// rings remembered. It is the player who never learned the rules.
for (const level of P.LEVELS.slice(6)) {
  const g = P.createGame(level.n);
  const model = () => {
    // candidates under the bot's plain model of its readings
    const out = [];
    for (let y = 0; y < level.h; y++) for (let x = 0; x < level.w; x++) {
      if (P.isBlocked(level, x, y)) continue;
      const ok = g.stakes.every((s) => {
        const claimed = s.reading.exact !== undefined ? s.reading.exact : s.reading.band[0];
        return P.dist(s.x, s.y, x, y) === claimed;
      });
      if (ok) out.push([x, y]);
    }
    return out;
  };
  let guard = 0;
  while (model().length !== 1 && P.stakesUsed(g) < level.budget && guard++ < 20) {
    const cur = model().length ? model() : [[level.vent[0], level.vent[1]]];
    let best = null, bestScore = Infinity;
    for (let y = 0; y < level.h; y++) for (let x = 0; x < level.w; x++) {
      if (P.isBlocked(level, x, y)) continue;
      if (g.stakes.some((s) => s.x === x && s.y === y)) continue;
      const buckets = new Map();
      for (const [cx, cy] of cur) {
        const d = P.dist(x, y, cx, cy);
        buckets.set(d, (buckets.get(d) || 0) + 1);
      }
      const vals = [...buckets.values()];
      let score = vals.reduce((a, v) => a + v * v, 0);
      if (g.stakes.length) {
        score -= Math.min(...g.stakes.map((s) => P.dist(x, y, s.x, s.y))) * 0.001;
      }
      if (score < bestScore) { bestScore = score; best = [x, y]; }
    }
    if (!best) break;
    P.plantStake(g, ...best);
  }
  const suspects = model();
  let won = false;
  if (suspects.length >= 1) won = P.drill(g, ...suspects[0]).hit;
  // Burial alone (VIII) cannot stop a two-stake deduction — it binds
  // exploration, proven by ablation in smoke. Every field where
  // drift or pulse bends the readings must defeat this bot.
  if (level.n !== 8) {
    check(`field ${level.n} ignore-rules bot fails`, !won,
      `suspects ${JSON.stringify(suspects)}`);
  } else {
    console.log(`  field 8 ignore-rules bot won=${won} (burial binds exploration, not a par pair)`);
  }
}
// Fixed-pair bot: same two plots every field, drills their plain
// agreement. One strategy, no reading of the field.
{
  let clears = 0;
  for (const level of P.LEVELS.slice(6).filter((l) => l.n !== 8)) {
    const g = P.createGame(level.n);
    const pair = [[1, 0], [level.w - 2, 0]].filter(([x, y]) => !P.isBlocked(level, x, y));
    for (const [x, y] of pair) P.plantStake(g, x, y);
    // plain-model agreement: exact rings, band low taken as exact
    const cands = [];
    for (let y = 0; y < level.h; y++) for (let x = 0; x < level.w; x++) {
      if (P.isBlocked(level, x, y)) continue;
      if (g.stakes.every((st) => P.dist(st.x, st.y, x, y) ===
        (st.reading.exact !== undefined ? st.reading.exact : st.reading.band[0]))) {
        cands.push([x, y]);
      }
    }
    if (cands.length === 1 && P.drill(g, ...cands[0]).hit) clears++;
  }
  check('fixed-pair bot fails drift/pulse fields', clears === 0, `clears ${clears}/5`);
}

console.log(`bot: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
