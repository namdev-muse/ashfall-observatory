// The Ashfall Observatory v1.0.0 — sim smoke tests.
import * as P from '../physics.js';

let passed = 0, failed = 0;
function check(name, cond, extra) {
  if (cond) { passed++; console.log('  PASS ' + name); }
  else { failed++; console.error('  FAIL ' + name + (extra !== undefined ? ' — ' + extra : '')); }
}

check('version is 1.0.0', P.VERSION === '1.0.0', P.VERSION);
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
// depth rules unsealed (M4): drift bends, pulse pairs, burial caps
{
  const level = P.levelByN(7);
  const drift = P.readingAt(level, 0, 0);
  check('ash drift bends reading east',
    drift.exact === P.dist(0, 0, level.vent[0] + 1, level.vent[1]), drift.exact);
  const pulseLevel = P.levelByN(9);
  const pulse = P.readingAt(pulseLevel, 0, 1);
  const trueD = P.dist(0, 1, ...pulseLevel.vent);
  check('pulse widens to a pair of rings',
    Array.isArray(pulse.band) && pulse.band[1] - pulse.band[0] === 1 &&
    trueD >= pulse.band[0] && trueD <= pulse.band[1],
    JSON.stringify(pulse) + ' true ' + trueD);
  check('pulse band ends are odd/even (neither secretly exact)',
    pulse.band[0] % 2 === 1 && pulse.band[1] % 2 === 0, JSON.stringify(pulse.band));
  const g = P.createGame(8);
  P.plantStake(g, 1, 0); P.plantStake(g, 7, 0); P.plantStake(g, 6, 0);
  const fourth = P.plantStake(g, 5, 1);
  check('burial swallows oldest stake at the fourth',
    fourth.buried && fourth.buried.x === 1 && g.stakes[0].buried === true &&
    P.liveStakes(g).length === 3);
  const replant = P.plantStake(g, 1, 0);
  check('buried plot refused by name', !replant.ok && /buried stake sleeps/.test(replant.message), replant.message);
  check('rules named with teaching fields',
    P.RULES.ashDrift.from === 7 && P.RULES.burial.from === 8 && P.RULES.pulse.from === 9);
  // satchel counts every stake planted, buried or not
  const g2 = P.createGame(8);
  let planted = 0;
  for (let y = 0; y < g2.level.h && planted < 99; y++)
    for (let x = 0; x < g2.level.w; x++)
      if (P.plantStake(g2, x, y).ok) planted++;
  check('burial never refills the satchel', planted === g2.level.budget, planted);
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


// M4: rules taught alone (VII/VIII/IX), then combined (X/XI/XII)
{
  const expect = {
    7: ['ashDrift'], 8: ['burial'], 9: ['pulse'],
    10: ['ashDrift', 'burial'], 11: ['ashDrift', 'pulse'],
    12: ['ashDrift', 'burial', 'pulse'],
  };
  const pars = P.LEVELS.slice(6).map((l) => l.par);
  check('M4 pars VII-XII', JSON.stringify(pars) === '[2,2,3,2,2,2]', pars.join(','));
  for (const level of P.LEVELS.slice(6)) {
    const keys = Object.keys(level.rules || {}).sort();
    check(`field ${level.n} rules ${expect[level.n].join('+')}`,
      JSON.stringify(keys) === JSON.stringify([...expect[level.n]].sort()), keys.join(','));
  }
  for (const level of P.LEVELS.slice(0, 6)) {
    check(`field ${level.n} still plain`, !level.rules);
  }
  // Ablation: every active rule binds. Turning it off must change
  // par, shift the candidates a rule-ignoring reader deduces from
  // the true readings, change single-stake candidate totals, or
  // (burial) let a filler sequence keep a proof the ash destroys.
  const singleTot = (level, rules) => {
    let t = 0;
    for (let y = 0; y < level.h; y++) for (let x = 0; x < level.w; x++) {
      if (P.isBlocked(level, x, y)) continue;
      const g = P.createGame(level.n, rules);
      P.plantStake(g, x, y);
      t += P.candidates(g).length;
    }
    return t;
  };
  for (const level of P.LEVELS.slice(6)) {
    for (const rule of Object.keys(level.rules)) {
      const abl = { ...level.rules };
      delete abl[rule];
      const ablPar = P.solvePar(level, abl).par;
      // true readings, misread under ablated rules
      const g = P.createGame(level.n, abl);
      g.stakes = level.solutionStakes.map(([x, y]) => ({
        x, y, buried: false, age: 0,
        reading: P.readingAt(level, x, y, level.rules),
      }));
      const misread = P.candidates(g);
      const misreadIsVent = misread.length === 1 &&
        misread[0][0] === level.vent[0] && misread[0][1] === level.vent[1];
      let burialBinds = false;
      if (rule === 'burial') {
        outer: for (let y1 = 0; y1 < level.h; y1++) for (let x1 = 0; x1 < level.w; x1++)
          for (let y2 = 0; y2 < level.h; y2++) for (let x2 = 0; x2 < level.w; x2++) {
            const seq = [...level.solutionStakes, [x1, y1], [x2, y2]];
            if (new Set(seq.map((p) => p.join(','))).size < 4) continue;
            if (seq.some(([x, y]) => P.isBlocked(level, x, y))) continue;
            const gb = P.createGame(level.n);
            const ga = P.createGame(level.n, abl);
            let ok = true;
            for (const [x, y] of seq) {
              if (!P.plantStake(gb, x, y).ok) ok = false;
              P.plantStake(ga, x, y);
            }
            if (ok && P.candidates(gb).length > 1 && P.candidates(ga).length === 1) {
              burialBinds = true; break outer;
            }
          }
      }
      const binds = ablPar !== level.par || !misreadIsVent ||
        singleTot(level, abl) !== singleTot(level, level.rules) || burialBinds;
      check(`field ${level.n} ${rule} binds (ablation)`, binds,
        `par ${level.par}->${ablPar} misread ${JSON.stringify(misread)}`);
      console.log(`  field ${level.n} ablate ${rule}: par ${level.par}->${ablPar}, ` +
        `misread candidates ${JSON.stringify(misread)}`);
    }
  }
}

console.log(`smoke: ${passed} passed, ${failed} failed`);
process.exit(failed ? 1 : 0);
