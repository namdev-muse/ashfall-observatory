// The Ashfall Observatory v0.4.0 — headless render check.
import path from 'node:path';
import { launchGame, makeChecker, GAME_DIR } from './browser-harness.js';

const { check, summary } = makeChecker('render-check');
const SHOTS = path.join(GAME_DIR, 'docs', 'screenshots');
const game = await launchGame({ width: 1280, height: 720 });
const { page } = game;
const state = () => page.evaluate(() => window.__ashfall.state());

try {
  await game.goto('?unlock=1');
  let s = await state();
  check('hook reports version 0.4.0', s.version === '0.4.0', s.version);
  check('menu first', s.screen === 'menu', s.screen);
  check('menu title visible', await page.locator('.title').isVisible());
  check('twelve field cards', await page.locator('.field-card').count() === 12);
  const menuScroll = await page.evaluate(() => {
    const t = document.querySelector('.tablet');
    return { scroll: t.scrollHeight, client: t.clientHeight };
  });
  check('twelve cards fit menu without scrolling', menuScroll.scroll <= menuScroll.client + 1,
    JSON.stringify(menuScroll));
  await page.waitForTimeout(600);
  await game.shot(path.join(SHOTS, 'menu-1280x720.png'));

  // start field 1 via card
  await page.locator('.field-card').first().click();
  await page.waitForTimeout(500);
  s = await state();
  check('field 1 starts in play', s.screen === 'play' && s.level === 1, JSON.stringify(s));
  await game.shot(path.join(SHOTS, 'field1-1280x720.png'));

  // plant solution stakes through the hook, rings narrow to one
  const sol = await page.evaluate(() => window.__ashfall.solution());
  for (const st of sol.stakes) {
    await page.evaluate(([x, y]) => window.__ashfall.plant(x, y), [st.x, st.y]);
    await page.waitForTimeout(450);
  }
  s = await state();
  check('solution stakes planted at par', s.stakesUsed === s.par, JSON.stringify(s));
  check('rings leave one candidate', s.candidates === 1, s.candidates);
  await game.shot(path.join(SHOTS, 'field1-rings-1280x720.png'));

  // duplicate + crack denials are named, free
  const dup = await page.evaluate(([x, y]) => window.__ashfall.plant(x, y), [sol.stakes[0].x, sol.stakes[0].y]);
  check('duplicate stake denied', dup.ok === false && /already listens/.test(dup.message), dup.message);

  // drill the vent, win rank S
  const res = await page.evaluate(([x, y]) => window.__ashfall.drill(x, y), [sol.vent.x, sol.vent.y]);
  check('drill hits vent rank S', res.ok && res.hit && res.rank === 'S', JSON.stringify(res));
  await page.waitForTimeout(1600);
  s = await state();
  check('win screen shows', s.screen === 'win' && s.won, s.screen);
  await game.shot(path.join(SHOTS, 'win-1280x720.png'));

  // next field, cold drill names distance
  await page.locator('#next-btn').click();
  await page.waitForTimeout(500);
  s = await state();
  check('field 2 starts', s.level === 2 && s.screen === 'play', JSON.stringify(s));
  const miss = await page.evaluate(() => window.__ashfall.drill(6, 0));
  check('cold drill names miss', miss.ok && !miss.hit && miss.near > 0, JSON.stringify(miss));
  await page.waitForTimeout(500);
  await game.shot(path.join(SHOTS, 'field2-1280x720.png'));

  // keyboard: arrows + space plant, D arms drill, R restarts
  await page.keyboard.press('r');
  await page.waitForTimeout(400);
  await page.keyboard.press('ArrowRight');
  await page.keyboard.press('ArrowDown');
  await page.keyboard.press(' ');
  await page.waitForTimeout(450);
  s = await state();
  check('keyboard plants a stake', s.stakesUsed === 1, JSON.stringify(s));
  await page.keyboard.press('d');
  s = await state();
  check('D arms drill mode', s.mode === 'drill', s.mode);
  await page.keyboard.press('p');
  await page.waitForTimeout(300);
  s = await state();
  check('pause overlay', s.screen === 'pause', s.screen);
  await page.locator('#resume-btn').click();
  await page.waitForTimeout(300);

  // field 12 via deep link, solution line (climax ground)
  await game.goto('?level=12&unlock=1');
  await page.waitForTimeout(500);
  const sol3 = await page.evaluate(() => window.__ashfall.solution());
  for (const st of sol3.stakes) {
    await page.evaluate(([x, y]) => window.__ashfall.plant(x, y), [st.x, st.y]);
    await page.waitForTimeout(450);
  }
  s = await state();
  check('field 12 rings leave one candidate', s.candidates === 1, s.candidates);
  check('field 12 satchel is four', s.budget === 4, s.budget);
  await game.shot(path.join(SHOTS, 'field12-rings-1280x720.png'));

  // size sweep: plaque/controls/menu not clipped
  for (const [w, h, tag] of [[2560, 1080, '2560x1080'], [1080, 2340, '1080x2340']]) {
    await page.setViewportSize({ width: w, height: h });
    await page.waitForTimeout(600);
    const clip = await page.evaluate(() => {
      const out = {};
      for (const [name, sel] of [['journal', '#journal'], ['controls', '#controls']]) {
        const r = document.querySelector(sel).getBoundingClientRect();
        out[name] = r.left >= -1 && r.top >= -1 && r.right <= innerWidth + 1 && r.bottom <= innerHeight + 1;
      }
      return out;
    });
    check(`journal not clipped at ${tag}`, clip.journal);
    check(`controls not clipped at ${tag}`, clip.controls);
    await game.shot(path.join(SHOTS, `field12-${tag}.png`));
    await page.evaluate(() => document.querySelector('#menu-btn').click());
    await page.waitForTimeout(500);
    const menuClip = await page.evaluate(() => {
      const r = document.querySelector('.tablet').getBoundingClientRect();
      return r.left >= -1 && r.right <= innerWidth + 1;
    });
    check(`menu panel not clipped at ${tag}`, menuClip);
    const noScroll = await page.evaluate(() => {
      const t = document.querySelector('.tablet');
      return t.scrollHeight <= t.clientHeight + 1;
    });
    check(`menu needs no scroll at ${tag}`, noScroll);
    await game.shot(path.join(SHOTS, `menu-${tag}.png`));
    await page.evaluate(() => window.__ashfall.start(12));
    await page.waitForTimeout(400);
  }


  // M4: depth rules live — drift VII, pulse IX, burial VIII/XII
  await page.setViewportSize({ width: 1280, height: 720 });
  await game.goto('?level=7&unlock=1');
  await page.waitForTimeout(500);
  const chip7 = await page.locator('#rule-chips .chip.active').first().textContent();
  check('field 7 drift chip lit', /Ash drift: east/.test(chip7), chip7);
  const sol7 = await page.evaluate(() => window.__ashfall.solution());
  for (const st of sol7.stakes) {
    await page.evaluate(([x, y]) => window.__ashfall.plant(x, y), [st.x, st.y]);
    await page.waitForTimeout(450);
  }
  s = await state();
  check('field 7 drift rings leave one candidate', s.candidates === 1, s.candidates);
  await game.shot(path.join(SHOTS, 'field7-rings-1280x720.png'));

  await game.goto('?level=9&unlock=1');
  await page.waitForTimeout(500);
  const sol9 = await page.evaluate(() => window.__ashfall.solution());
  for (const st of sol9.stakes) {
    await page.evaluate(([x, y]) => window.__ashfall.plant(x, y), [st.x, st.y]);
    await page.waitForTimeout(450);
  }
  s = await state();
  check('field 9 pulse readings are bands',
    s.stakes.every((st) => Array.isArray(st.reading.band)), JSON.stringify(s.stakes));
  check('field 9 paired rings leave one candidate', s.candidates === 1, s.candidates);
  await game.shot(path.join(SHOTS, 'field9-rings-1280x720.png'));

  await game.goto('?level=12&unlock=1');
  await page.waitForTimeout(500);
  s = await state();
  check('field 12 carries all three rules',
    !!(s.rules.ashDrift && s.rules.burial && s.rules.pulse), JSON.stringify(s.rules));
  for (const [x, y] of [[2, 0], [7, 0], [3, 0], [5, 0]]) {
    await page.evaluate(([px, py]) => window.__ashfall.plant(px, py), [x, y]);
    await page.waitForTimeout(450);
  }
  s = await state();
  check('field 12 fourth stake buries the oldest',
    s.liveStakes === 3 && s.stakes[0].buried === true, JSON.stringify(s.stakes));
  const readout12 = await page.locator('#readout').textContent();
  check('burial named in journal readout', /oldest ring is buried/.test(readout12), readout12);
  await game.shot(path.join(SHOTS, 'field12-burial-1280x720.png'));

  check('no console errors', game.errors.length === 0, game.errors.join(' | '));
} finally {
  await game.close();
}
process.exit(summary() ? 1 : 0);
