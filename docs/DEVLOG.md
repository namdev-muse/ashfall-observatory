# Devlog — The Ashfall Observatory

## v1.0.0 — M6: release (2026-12-23)

The journal closes at twelve fields. Release-only bump from the
playtested v0.5.0 build — no gameplay, feel or UI changes. The
PEAK gate: visual scorecard average 2.5 with no category below 2
(art direction, hero, rewards, lighting and UI at 3), every
milestone playtested live for FUN, and a final live playthrough
of The Observatory's Eye on the pushed build before the tag.
Drift, burial and the pressure pulse all bind; no-input, spam
and seeded random bots clear no field above ~7%.

## v0.5.0 — M5: the PEAK pass (2026-12-23)

The board takes the frame now: camera pulled in until the survey
ground fills most of the width, coordinates stamped along the
brass rails, and hovering a plot names it (`Plot 4,2`) while its
row and column light — the M4 playtest's row-aiming misses were
the first defect fixed. Rings are continuous coloured ribbons
(one hue per stake, matching its gem and dish number) with brass
beads only on true lattice plots; the pulse's inner ring is
dashed so the pair can be told apart. Lava cracks are jagged
fissures with a thin ember core instead of bright bars.

The world layers up: ash drifts and wind-streaked ash texture
(the saturated red plain is gone), basalt column clusters frame
the ground, lantern posts flank it, distant ridges and first
stars close the sky, the cone wears an ash cap with gullied lava
channels off to the left, and the observatory hut — lit window,
telescope, door — stands on the right. The menu tablet shrinks
and turns translucent over the live dusk, cards lose their
stripes for stamped parchment with wax-seal ranks, and the two
mode buttons are a proper segmented pair (**1** stakes, **2**
drill) instead of a toggle that could arm the drill by accident.

## v0.4.0 — M4: the rules unsealed (2026-12-23)

Ash drift, burial and the pressure pulse leave their "?" chips.
Taught alone, then combined: VII bends every reading east (rings
agree downwind of the vent; the falling ash blows east with it),
VIII lets only three rings listen at once (a fourth stake buries
the oldest under a growing mound, ring and number gone), IX pairs
every reading into two rings. X binds drift south with burial, XI
drift east with pulse, XII all three — paired rings bent north,
four stakes, a fourth silencing the oldest.

The pulse needed a redesign before it could ship: a symmetric
band one plot either side of the truth destroyed the deduction
(solver par above four, the adaptive bot stranded with five
suspects), and a one-sided band secretly encoded the exact
distance at its low end. The shipped pulse rounds the distance up
to an even count and reports the pair below it — two rings, the
vent on one of them, neither end exact. Pars VII–XII are
2/2/3/2/2/2; the sawtooth satchels 5/6/5/6/5/4 stand.

Every rule is ablation-tested on its fields: turning it off must
change par, shift the candidates a rule-ignoring reader deduces
from the true readings, change single-stake candidate totals, or
(burial) let a filler sequence keep a proof the ash destroys. An
ignore-rules bot fails VII, IX, X, XI and XII; a fixed-pair bot
fails every drift/pulse field. The adaptive bot, reading the
rules correctly, deduces all twelve within par + 1.

## v0.3.0 — M3: the full journal (2026-12-23)

Fields VII–XII complete the twelve. The pacing is a sawtooth:
VII The Ember Stair cracks the rim itself, so the easy edge pair
is refused; VIII The Quiet Shelf is a rest beat at first light
(six stakes, three bits); IX The Split Caldera walls a ten-wide
rim in two; X The Listening Hollow rests again under a sage
dusk; XI The Ashen Labyrinth braids crack walls across 10×7;
XII The Observatory's Eye closes the journal at 10×7 with a
four-stake satchel. Solver pars stay 2 (exact rings always admit
a proving pair — escalation is scarcer identifying pairs, wider
walled grounds and a tighter satchel, not a bigger par); seeded
random bots clear VII–XII at 4.80/6.22/4.03/5.97/3.67/3.72%.

Each ground now relights sky and ash together — twelve distinct
dusks, from ember copper to the summit's deep indigo. Ring beads
sit twice as dense so long diamonds read as one ring. The journal
menu carries all twelve field cards without scrolling, desktop
and portrait alike.

## v0.2.0 — M2: decoy corners (2026-12-23)

Fields IV–VI join the journal. The grounds widen (8×6, 8×6, 9×6)
and relight — ember rose on the Glassy Apron, violet twilight on
the Riven Terrace, deep indigo on the Summit Apron. From Field IV
every corner is cracked glass, so the trivial corner pair that
solves the teaching fields is refused by name; crack walls split
the terrace and force stakes to opposite sides. Solver pars stay
2/2/2 (exact rings always admit a proving pair — the escalation
is scarcer identifying pairs on wider, walled grounds, not a
bigger par); seeded random bots clear 5.30/5.78/4.40%.

Also from the M1 live playtest: the camera now frames each ground
(closer on the teaching fields, pulled back for the nine-wide
apron), cold-hole grammar reads "1 plot out", and the round HUD
buttons carry journal letters instead of glyphs that rendered as
tofu in some browsers.

## v0.1.0 — M1: first tremor (2026-12-22)

The chain's sixty-first game opens on the ash fields. One readable
verb — listen: plant a brass stake, read its exact ring distance
to the hidden vent, deduce where the rings agree, then drill.
Suspects are never marked; the ring drawn is the reading itself,
not a solution. Three fields (pars 2/2/2, solver-certified),
named free refusals, cold holes that name their miss distance,
S/A/B rank against par.

Depth is seeded, not bolted on: ash drift, burial and the
pressure pulse are defined and ablation-tested in the pure sim,
sealed behind "?" chips until M4 unseals them one at a time.

Identity: dusk volcano, basalt plots with brass survey studs,
field-journal parchment UI, stake pips, an ember wax-seal rank
stamp, falling ash and a smoking cone behind every screen.

Next: M2 deploys to GitHub Pages, live FUN playtest, fields
IV–VI and relit grounds.
