# CANYON POST — Vermilion Gorge

[![make.fun](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/c/best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/heron-forge/aurora-courier-canyon-post/rank.svg)](https://make.fun/c/best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/heron-forge/aurora-courier-canyon-post/reward.svg)](https://make.fun/c/best-flight-game-20261220-1200)

**18 contracts · 3 storm fronts · 18 refits · 28 feats · 9 instruments · 5 routes · 8 blessings**

![Canyon Post — on the wind road, burn divided by three, XWIND and BINGO live](screenshots/1-cover.jpg)
![Lit cockpit — four dials, warning matrix, ring ahead](screenshots/2-cockpit.jpg)
![Storm front — detour through the lit gap or pay in fuel](screenshots/3-storm-front.jpg)
![Final approach — gear down, flaps 2, PAPI, crosswind graded](screenshots/4-landing.jpg)

Fly the last mail before the monsoon seals Vermilion Gorge. You are the gorge's
postal courier in a little hand-painted plane: sign a contract at the post
office, ride the canyon wind between cliff villages, drop parcels on painted
targets, out-fly the rival courier, thread the storm fronts — and land like a
professional, because the touchdown is graded.

An original flight game built for the [make.fun best flight game competition](https://make.fun/c/best-flight-game-20261220-1200):
raw WebGL, zero dependencies, works offline from `game/index.html` (plain
script tags, no build step, no modules — it opens from `file://`).

## The signature: the wind is the road, and it pays your fuel bill

No other courier flies like this. Pale ribbons stream down the gorge marking
the **wind road** — the canyon's slipstream. Fly the ribbon line low and
aligned and fuel burn falls to a third. Circle inside a thermal and rising air
does the engine's work: the **thermal dividend** slowly refills your tank.
Boost everywhere, climb on throttle alone, or punch through a storm-front core
and you pay full price — or worse. Every flight ends with a fuel-saved tally,
and several of the eighteen contracts are won or lost on the fuel gauge alone.
Depots refuel, patch wing/engine/tail damage, and load the next parcel, so
route choice is always a decision: detour to the depot, or trust the wind?

## The job

- **18 contracts** on the board — deliveries, ring runs, bullseyes, clean
  wings, front-threading, crosswind landings, bingo-fuel discipline, an S-grade storm landing — each pays stamps when its
  condition is met on landing. Signed and completed contracts are recorded.
- **3 storm fronts** bar every route: dark gouache cloud walls with rain teeth
  and one calm, lit gap. The route chart shows each front and its gap. Detour
  through the gap, or punch the core and pay in fuel, shake and wing damage.
- **18 refits** in the hangar, all real: engine, hull, feather wings,
  long-range tank, lean carburettor, barn-door flaps, sprung gear legs, gorge
  radio, cargo net, ink pump, thermal sailcloth, storm vanes, carved propeller,
  trim tabs, depot beacon, patch kit, brass compass, ballast keel — plus 6 paints.
- **28 feats** and a **career log** persist in `localStorage`, alongside best
  grades, contracts and refits.
- **Flight recorder** debrief after every route: route trace with front lines,
  fuel curve, max altitude/speed, landing grade and touchdown numbers.

## Nine instruments, two views

Attitude indicator, compass tape, radio altimeter, fuel gauge, throttle bar,
flap indicator, gear lamp, crosswind readout and a live bingo-fuel computer
(fuel needed to reach the strip vs fuel aboard — divert or trust the wind?) — plus a live route chart (fronts, depots,
targets, rival), airspeed/altitude/heading readouts, and wing/engine/tail
damage numbers. Press **V** for the lit cockpit: four glowing dials over the
painted nose. Damage is per-part and cascades: a bent wing pulls, a hurt engine loses cruise
power AND burns up to 40% more fuel, a damaged tail makes pitch vague.
Crosswind on final approach is graded too — crab in or pay for it.

**Landing is graded S/A/B/C** on centreline, sink rate, speed, bank and
configuration: gear down (**G**), flaps (**F**), throttle eased (**− / =**),
PAPI lights beside the strip. Gear-up arrivals are graded C and hurt.

## The five routes of Vermilion Gorge

1. **Dusk Canyon** — golden thermals and sleepy villages; learn the wind road.
2. **Snowcap Post** — white pass, pine forests, thin gusty air.
3. **Ember Dunes** — boiling desert lift, cactus towns, dust.
4. **Lantern Night** — a festival gorge, and the Lantern Thief is stealing the post.
5. **Storm Aurora** — aurora fire, storm walls, the Thief at full sail, monsoon behind you.

Each route is a mission chain: thread rings, load parcels at depots, drop them
on targets (bullseyes pay triple stamps), climb thermals, race the rival to
the home strip, and earn an S/A/B/C route grade with stars.

## The eight Canyon Blessings

Fly through a wind-chime casket to pocket one; press **C** (or tap **ITEM**) to
release it. Each has its own colour, icon, song and trick — and the rival race
and the blessing gamble are one loop: blessings are how you steal back time,
fuel and altitude from the courier ahead of you.

- 🎀 **Tailwind Ribbon** — a ribbon of pure hurry
- 🫧 **Thermal Heart** — rising air anywhere (and the dividend with it)
- 🧲 **Magnet Postmark** — parcels home in, caskets drift to you
- 🛡 **Ink-Line Shield** — living ink swallows crashes
- 🔔 **Wind-Chime Shockwave** — spins the rival, stings the Thief
- 🌌 **Aurora Veil** — untouchable, double points
- 🏮 **Star Lantern Flare** — dazzles rival and Thief alike
- 🌀 **Canyon Echo** — time thickens for everyone but you

## Controls

- **Steer** — WASD / arrows, mouse drag, or finger drag
- **V** — cockpit / chase view · **F** — flaps · **G** — landing gear · **− / =** — throttle
- **Space / FIRE** — ink darts · **C / ITEM** — blessing · **X / DROP** — parcel
- **Shift / BOOST** — boost (burns fuel) · **Q/E / ROLL** — barrel roll · **P** pause · **M** mute · **R** restart

Canyon walls, pines and rooftops bite back: you bounce, spark and take
part damage — no passing through rock. Sound is fully synthesized WebAudio:
engine, wind, wind-chime blessings and a postal waltz.

## Source layout

`game/index.html` is the shell (HUD, cockpit dials, menus); the game lives in
`game/js/` by responsibility — `data` (routes, 18 contracts, 18 refits, 28
feats), `audio`, `render` (WebGL + mesh builder), `world` (gorge, fronts,
depots), `aircraft`, `missions`, `systems` (wind-road fuel economy, damage,
landing grades, recorder), `flight`, `scene`, `hud` (9 instruments + chart),
`menus`, `input`, `main` (shot staging, self-test, loop).

## Run it

Open `game/index.html` in any modern browser, or serve the folder:

```sh
python3 -m http.server -d game 8080
```

Self-test (demo flight, all 8 blessings, collision, fuel economy, cockpit,
landing grades): open `game/index.html?test=1` — the page title reads
`TEST OK`. Screenshot staging: `?shot=cover|cockpit|front|landing`.

Hand-in (copies `game/` + `screenshots/` to `/output` and writes the dossier):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed. Every mesh, note, name and blessing in this game is original and
generated in code — no borrowed art, music or levels.
