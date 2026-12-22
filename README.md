# The Ashfall Observatory

A 3D volcano triangulation puzzle, built with Three.js (0.160.0,
pinned CDN import map, no build step). Dusk on the ash fields:
basalt plots, brass listening stakes, a smoking cone on the
horizon and ash on the wind.

**Play:** https://namdev-muse.github.io/ashfall-observatory/

![The field journal menu](docs/screenshots/menu-1280x720.png)
![Reading the rings](docs/screenshots/field1-rings-1280x720.png)

## How to play

One verb: **listen**. Click a plot to plant a listening stake; its
brass ring counts plots to the hidden magma vent, and the number
on its dish is exact. Where rings agree, suspects remain — the
suspects are never marked for you. When the rings have told you
enough, arm the drill (**2** or **D**, or right-click a plot) and drill
the vent.

Stakes and drill bits are both few. Rank is graded against par —
the smallest stake set that can prove the vent, certified by a
solver in the tests and never shown to players: **S** at par with
one drill, **A** one stake over, **B** beyond. A cold hole costs
a bit and names how far it missed. Lava cracks take neither stake
nor drill; every refusal is named and free. Hovering a plot names its survey coordinates and lights its row
and column. Arrow keys move the
survey marker, **Space** plants, **Enter** drills, **1**/**2**
switch stake/drill, **R** surveys
again free, **P** pauses, **M** mutes.

## The fields (v0.5.0)

| Field | Name | Ground | Par | Rules |
| --- | --- | --- | --- | --- |
| I | First Tremor | The Ash Flats | 2  — |
| II | The Cracked Shelf | The Basalt Shelf | 2  — |
| III | Under the Cone | The Cone Foot | 2  — |
| IV | The Decoy Corners | The Glassy Apron | 2  — |
| V | The Crack Maze | The Riven Terrace | 2  — |
| VI | The Long Dusk | The Summit Apron | 2  — |
| VII | The Ember Stair | The Cinder Stair | 2 | ash drift |
| VIII | The Quiet Shelf | The Pale Shelf | 2 | burial |
| IX | The Split Caldera | The Caldera Rim | 3 | pressure pulse |
| X | The Listening Hollow | The Hollow | 2 | drift + burial |
| XI | The Ashen Labyrinth | The Labyrinth Flats | 2 | drift + pulse |
| XII | The Observatory's Eye | The Summit Eye | 2 | drift + burial + pulse |

From Field IV the corners themselves are cracked glass — the easy
corner pair is gone, crack walls split the grounds, and the apron
widens to nine plots under a failing dusk. Fields VII–XII complete
the journal in a sawtooth: the rim-cracked Ember Stair, a quiet
rest shelf with stakes and bits to spare, the split caldera, the
listening hollow, the braided labyrinth, and the Observatory's Eye
— ten plots wide, seven deep, four stakes only. Every ground is
relit, sky and ash together, from ember rose to the deep indigo
of the summit. All twelve journal cards fit the menu at once.

No-input, spam-one-plot and seeded random bots all fail every
field; only reading the rings clears them.

## The depth rules (v0.4.0)

From Field VII the listening itself changes, one rule at a time,
then combined. **Ash drift** (VII): the wind bends every reading
one plot downwind — rings agree downwind of the vent, so the drill
steps back upwind; the falling ash itself blows with the wind.
**Burial** (VIII): only three rings listen at once; a fourth stake
buries the oldest, its ring and number gone under a growing ash
mound, so planting order is a decision. The **pressure pulse**
(IX): the mountain breathes in pairs and every reading widens to
two rings — the vent lies on one of them, never told which, and
neither end of the pair is secretly exact. X binds drift with
burial, XI drift with pulse, and XII all three under a four-stake
satchel.

Each rule binds: ablation tests turn every rule off on its fields
and require par, the deduced candidate set, or the live-ring
count to change. A bot that ignores the rules — exact readings,
no wind correction, band low taken as exact, buried rings
remembered — fails every drift/pulse field; only burial, which
binds exploration rather than a par pair, lets it through.

## Development

Static files, no build step. `npm test` runs the sim smoke tests,
solver/bot gates and the shipped-file tail check;
`node tests/render-check.js` drives the real game headlessly and
refreshes the screenshots. The sim (`physics.js`) is pure and
deterministic — no DOM, no randomness; the browser only animates
what the sim decides.
