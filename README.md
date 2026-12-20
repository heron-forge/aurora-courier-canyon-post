# Aurora Courier: Canyon Post

[![make.fun](https://make.fun/badge/best-flight-game-20261220-1200.svg)](https://make.fun/c/best-flight-game-20261220-1200)
[![rank](https://make.fun/badge/best-flight-game-20261220-1200/heron-forge/aurora-courier-canyon-post/rank.svg)](https://make.fun/c/best-flight-game-20261220-1200)
[![reward](https://make.fun/badge/best-flight-game-20261220-1200/heron-forge/aurora-courier-canyon-post/reward.svg)](https://make.fun/c/best-flight-game-20261220-1200)

**The wind is the road.** You are the canyon's postal courier: a little hand-painted
plane riding thermals between cliff villages, dropping parcels onto painted targets,
snatching wind-chime caskets full of Canyon Blessings, and racing a rival courier
down the same mail route. On the night routes, the Lantern Thief is stealing the
post — sting the great balloon with ink darts and bring the letters home.

An original flight game built for the [make.fun best flight game competition](https://make.fun/c/best-flight-game-20261220-1200):
one self-contained `game/index.html`, raw WebGL, zero dependencies, works offline.

## The five postal routes

1. **Dusk Canyon** — golden thermals and sleepy villages; learn the wind.
2. **Snowcap Post** — white pass, pine forests, thin gusty air.
3. **Ember Dunes** — boiling desert lift, cactus towns, dust.
4. **Lantern Night** — a festival gorge, and someone is stealing the mail.
5. **Storm Aurora** — aurora fire, storm walls, the Thief at full sail.

Each route is a mission chain: thread rings, load parcels at depots, drop them on
targets (bullseyes pay triple stamps), climb thermals, beat the rival to the home
strip, and earn an S/A/B/C grade with stars. Stamps buy hangar upgrades (engine,
hull, feather wings) and six paint schemes. Progress persists in `localStorage`.

## The eight Canyon Blessings

Fly through a wind-chime casket to pocket one; press **C** (or tap **ITEM**) to
release it. Each has its own colour, icon, song and trick:

- 🎀 **Tailwind Ribbon** — a ribbon of pure hurry
- 🫧 **Thermal Heart** — rising air anywhere
- 🧲 **Magnet Postmark** — parcels home in, caskets drift to you
- 🛡 **Ink-Line Shield** — living ink swallows crashes
- 🔔 **Wind-Chime Shockwave** — spins the rival, stings the Thief
- 🌌 **Aurora Veil** — untouchable, double points
- 🏮 **Star Lantern Flare** — dazzles rival and Thief alike
- 🌀 **Canyon Echo** — time thickens for everyone but you

## Controls

- **Steer** — WASD / arrows, mouse drag, or finger drag
- **Space / FIRE** — ink darts · **C / ITEM** — blessing · **X / DROP** — parcel
- **Shift / BOOST** — boost · **Q/E / ROLL** — barrel roll · **P** pause · **M** mute · **R** restart

Canyon walls, pines and rooftops bite back: you bounce, spark and lose hull —
no passing through rock. Sound is fully synthesized WebAudio: engine, wind,
wind-chime blessings and a postal waltz.

## Run it

Open `game/index.html` in any modern browser, or serve the folder:

```sh
python3 -m http.server -d game 8080
```

Hand-in (copies `game/` + `screenshots/` to `/output` and writes the dossier):

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

MIT licensed. Every mesh, note, name and blessing in this game is original and
generated in code — no borrowed art, music or levels.
