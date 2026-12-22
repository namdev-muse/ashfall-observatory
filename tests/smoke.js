// The Ashfall Observatory v0.3.0 — sim smoke tests.
import * as P from '../physics.js';

let passed = 0, failed = 0;
function check(name, cond, extra) {
  if (cond) { passed++; console.log('  PASS ' + name); }
  else { failed++; console.error('  FAIL ' + name + (extra !== undefined ? ' — ' + extra : '')); }
}

check('version is 0.3.0', P.VERSION === '0.3.0', P.VERSION);
check('twelve fields', P.LEVELS.length === 12);
for (const level of P.LEVELS) {
  check(`field ${level.n} vent in field`, P.inField(level, ...level.vent));
  check(`field ${level.n} vent not blocked`, !P.isBlocked(level, ...level.vent));
  check(`field ${level.n} par certified`, level.par >= 2 && level.par <= 3, level.par);
  check(`field ${level.n} budget above par`, level.budget > level.par);
  // solution stakes uniquely identify the vent
  const g = P.createGame(level.n);
  for (const [x, y] of level.solutionStakes) {
    const r = P.plantStake(g, x, y);
    check(`field ${level.n} solution stake (${x},${y}) plants`, r.ok, r.message);
  }
  const cands = P.candidates(g);
  check(`field ${level.n} solution leaves one candidate`,
    cands.length === 1 && cands[0][0] === level.vent[0] && cands[0][1] === level.vent[1],
    JSON.stringify(cands));
  const d = P.drill(g, ...level.vent);
  check(`field ${level.n} solution drill wins rank S`, d.ok && d.hit && d.rank === 'S', JSON.stringify(d));
}

// readings are exact Manhattan distances
{
  const g = P.createGame(1);
  const r = P.plantStake(g, 0, 0);
  check('reading exact', r.stake.reading.exact === P.dist(0, 0, ...g.level.vent), r.stake.reading.exact);
  const dup = P.plantStake(g, 0, 0);
  check('duplicate stake denied by name', !dup.ok && /already listens/.test(dup.message), dup.message);
  check('denial costs nothing', P.stakesUsed(g) === 1);
  const crack = P.plantStake(g, 1, 2);
  check('lava crack stake denied', !crack.ok && /lava crack/.test(crack.message), crack.message);
  const off = P.plantStake(g, 99, 0);
  check('off-field stake denied', !off.ok && /off the surveyed/.test(off.message), off.message);
}
// stake on vent reads zero
{
  const g = P.createGame(1);
  const r = P.plantStake(g, ...g.level.vent);
  check('stake on vent reads zero', r.ok && r.stake.reading.exact === 0);
}
// budget exhaustion named
{
  const g = P.createGame(1);
  let planted = 0;
  for (let y = 0; y < g.level.h && planted < g.level.budget; y++)
    for (let x = 0; x < g.level.w && planted < g.level.budget; x++)
      if (P.plantStake(g, x, y).ok) planted++;
  check('budget fills', planted === g.level.budget, planted);
  let denied = null;
  outer: for (let y = 0; y < g.level.h; y++) for (let x = 0; x < g.level.w; x++) {
    if (!g.stakes.some((s) => s.x === x && s.y === y) && !P.isBlocked(g.level, x, y)) {
      denied = P.plantStake(g, x, y); break outer;
    }
  }
  check('empty satchel denied by name', denied && !denied.ok && /satchel is empty/.test(denied.message), denied && denied.message);
}
// cold drill names miss distance, costs a bit, can lose
{
  const g = P.createGame(2);
  const before = g.drillsLeft;
  const miss = P.drill(g, 6, 0);
  check('cold drill misses with distance', miss.ok && !miss.hit && miss.near === P.dist(6, 0, ...g.level.vent), JSON.stringify(miss));
  check('cold drill costs a bit', g.drillsLeft === before - 1);
  const crack = P.drill(g, 3, 1);
  check('crack drill denied free', !crack.ok && g.drillsLeft === before - 1, crack.message);
  const miss2 = P.drill(g, 6, 4);
  check('last bit lost ends field', miss2.ok && miss2.lost && g.lost);
  const after = P.plantStake(g, 0, 0);
  check('settled field refuses stakes', !after.ok && /settled/.test(after.message), after.message);
}
// ranks
{
  const g = P.createGame(1);
  for (const [x, y] of g.level.solutionStakes) P.plantStake(g, x, y);
  P.plantStake(g, 0, 3);
  const d = P.drill(g, ...g.level.vent);
  check('par+1 stakes rank A', d.rank === 'A', d.rank);
}
// sealed rules: defined + ablation differs from plain readings
{
  const level = P.levelByN(3);
  const plain = P.readingAt(level, 0, 0);
  const drift = P.readingAt(level, 0, 0, { ashDrift: [1, 0] });
  check('ash drift bends reading', drift.exact !== plain.exact, `${plain.exact} vs ${drift.exact}`);
  const pulse = P.readingAt(level, 0, 0, { pulse: true });
  check('pulse widens to band', Array.isArray(pulse.band) && pulse.band[0] < plain.exact && pulse.band[1] > plain.exact);
  const g = P.createGame(3);
  P.plantStake(g, 0, 0, { burial: 2 });
  P.plantStake(g, 1, 0, { burial: 2 });
  P.plantStake(g, 5, 0, { burial: 2 });
  check('burial swallows oldest stake', g.stakes[0].buried === true && g.stakes[2].buried === false);
  check('rules named', P.RULES.ashDrift && P.RULES.burial && P.RULES.pulse);
}
// candidates shrink as stakes land (never shown, solver truth)
{
  const g = P.createGame(3);
  const before = P.candidates(g).length;
  P.plantStake(g, 0, 0);
  const after = P.candidates(g).length;
  check('one ring narrows suspects', after < before && after > 1, `${before} -> ${after}`);
}

// M2: decoy corners are cracked on fields IV-VI, grounds widen
for (const level of P.LEVELS.slice(3, 6)) {
  for (const [cx, cy] of [[0,0],[level.w-1,0],[0,level.h-1],[level.w-1,level.h-1]]) {
    check(`field ${level.n} corner (${cx},${cy}) cracked`, P.isBlocked(level, cx, cy));
  }
  check(`field ${level.n} wider ground`, level.w >= 8 && level.h === 6);
  const g = P.createGame(level.n);
  const r = P.plantStake(g, 0, 0);
  check(`field ${level.n} corner stake refused free`, !r.ok && P.stakesUsed(g) === 0, r.message);
}

// M3: fields VII-XII sawtooth — rest beats VIII/X, tight climax XII
{
  const budgets = P.LEVELS.slice(6).map((l) => l.budget);
  check('sawtooth budgets VII-XII', JSON.stringify(budgets) === '[5,6,5,6,5,4]', budgets.join(','));
  for (const n of [8, 10]) {
    const l = P.levelByN(n);
    check(`rest field ${n} spare stakes+bits`, l.budget === 6 && l.drills === 3);
  }
  check('climax field 12 four stakes', P.levelByN(12).budget === 4);
  for (const level of P.LEVELS.slice(6)) {
    for (const [cx, cy] of [[0,0],[level.w-1,0],[0,level.h-1],[level.w-1,level.h-1]]) {
      check(`field ${level.n} corner (${cx},${cy}) cracked`, P.isBlocked(level, cx, cy));
    }
  }
  const skies = new Set(P.LEVELS.map((l) => l.sky.join(',')));
  check('twelve distinct ground relights', skies.size === 12, skies.size);
  const grounds = new Set(P.LEVELS.map((l) => l.ground));
  check('twelve distinct ash tints', grounds.size === 12, grounds.size);
}

console.log(`smoke: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
