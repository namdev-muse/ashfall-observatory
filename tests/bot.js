// The Ashfall Observatory v0.3.0 — solver + bot gates.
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
  // adaptive bot: greedy information stakes, drill when unique —
  // proves the field is deducible without knowing the answer.
  {
    const g = P.createGame(level.n);
    let guard = 0;
    while (P.candidates(g).length > 1 && P.stakesUsed(g) < level.budget && guard++ < 20) {
      let best = null, bestScore = Infinity;
      for (let y = 0; y < level.h; y++) for (let x = 0; x < level.w; x++) {
        if (P.isBlocked(level, x, y)) continue;
        if (g.stakes.some((s) => s.x === x && s.y === y)) continue;
        // worst-case candidate count over possible readings
        const buckets = new Map();
        for (const [cx, cy] of P.candidates(g)) {
          const d = P.dist(x, y, cx, cy);
          buckets.set(d, (buckets.get(d) || 0) + 1);
        }
        const worst = Math.max(...buckets.values());
        if (worst < bestScore) { bestScore = worst; best = [x, y]; }
      }
      if (!best) break;
      P.plantStake(g, ...best);
    }
    const cands = P.candidates(g);
    const d = cands.length === 1 ? P.drill(g, ...cands[0]) : { hit: false };
    check(`field ${level.n} adaptive bot deduces and clears`,
      d.hit && P.stakesUsed(g) <= level.par + 2,
      `stakes ${P.stakesUsed(g)} cands ${cands.length}`);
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

console.log(`bot: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
