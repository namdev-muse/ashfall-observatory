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
enough, arm the drill (**D**, or right-click a plot) and drill
the vent.

Stakes and drill bits are both few. Rank is graded against par —
the smallest stake set that can prove the vent, certified by a
solver in the tests and never shown to players: **S** at par with
one drill, **A** one stake over, **B** beyond. A cold hole costs
a bit and names how far it missed. Lava cracks take neither stake
nor drill; every refusal is named and free. Arrow keys move the
survey marker, **Space** plants, **Enter** drills, **R** surveys
again free, **P** pauses, **M** mutes.

## The fields (v0.3.0)

| Field | Name | Ground | Par |
| --- | --- | --- | --- |
| I | First Tremor | The Ash Flats | 2 |
| II | The Cracked Shelf | The Basalt Shelf | 2 |
| III | Under the Cone | The Cone Foot | 2 |
| IV | The Decoy Corners | The Glassy Apron | 2 |
| V | The Crack Maze | The Riven Terrace | 2 |
| VI | The Long Dusk | The Summit Apron | 2 |
| VII | The Ember Stair | The Cinder Stair | 2 |
| VIII | The Quiet Shelf | The Pale Shelf | 2 |
| IX | The Split Caldera | The Caldera Rim | 2 |
| X | The Listening Hollow | The Hollow | 2 |
| XI | The Ashen Labyrinth | The Labyrinth Flats | 2 |
| XII | The Observatory's Eye | The Summit Eye | 2 |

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

## Sealed rules

Three deeper rules are defined and ablation-tested in the sim,
sealed behind "?" chips until the later fields unseal them:
**ash drift** (wind bends every reading downwind), **burial**
(ash swallows old stakes and their rings), and the **pressure
pulse** (readings widen to a band, never exact).

## Development

Static files, no build step. `npm test` runs the sim smoke tests,
solver/bot gates and the shipped-file tail check;
`node tests/render-check.js` drives the real game headlessly and
refreshes the screenshots. The sim (`physics.js`) is pure and
deterministic — no DOM, no randomness; the browser only animates
what the sim decides.
