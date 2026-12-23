# LANTERN ALLEY GP

[![make.fun · best-kart-racer-game-20261222-1600](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/Abkhas/kart-lantern-vm-20261222/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/Abkhas/kart-lantern-vm-20261222/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)

**Pay 8 coins for the toll-alley cut or lose 6s to Madame Vex on the hairpin** —
16 circuits in 4 cups, 64 route lines, 48 priced shortcuts, 192 named
corners, 12 karts, 12 comeback items, 104 trophies, local 2P, 3 laps,
24 item boxes, 72 coins, 36 daylight-market stalls and drift boost.
Press `C` on the cover to cycle circuits, `1`–`4` to jump cups, `T` for
local 2P (P2 drives Madame Vex). Trailing fills your comeback-soup bowl; the leader pays a
coin tax — P1 meets every consequence first.

A bright daylight market street-circuit kart racer in plain
HTML/CSS/JavaScript canvas, rendered in a true perspective chase-cam:
road, kerbs, stalls, crowd and distinct driver karts are projected from
live race state. Every toll anyone pays paints more of the golden lane in
their colour AND drops a soup slick / coin spill that stays on the road
all race, lap-flagged — any kart, leader included, can spin on a lap-1
toll on lap 3. Lane ownership and the slick counter persist in-scene.
No build step, no dependencies: open `game/index.html` and race.

## The decision

Every lap the street forks at the toll gate:

- **PAY 8 COINS** — the golden toll alley cuts straight through the market,
  saving about **6 seconds**. Press `E` to arm the toll before the gate;
  the 8 coins are deducted as you cross. With fewer than 8 coins the gate
  stays shut.
- **FREE HAIRPIN** — loop around the lantern tower and lose about
  **6 seconds**, but the hairpin is seeded with coins, so the free route
  pays you back toward next lap's toll.

You start with **4 coins**, so lap 1 is already a scramble: grab 4 more
before the gate, or eat the hairpin while **MADAME VEX** — the fastest AI
kart, crowned in lanterns — pays the toll every single lap.

## How to play

| Key | Action |
| --- | --- |
| `↑ ↓ ← →` / `W A S D` | Drive (gentle auto-throttle; brake and steer manually) |
| `E` | Arm / disarm the 8-coin toll alley |
| `Space` | Use held item |
| `Shift` | Drift through corners — release for a boost |
| `R` | Restart race |
| `Enter` / click | Start |

Touch buttons appear automatically on phones and tablets.

## What's in the race

- **16 circuits / 4 cups / 64 routes / 48 priced shortcuts / 192 corners** —
  every circuit has a stall-lane cut, the 8-coin toll alley and a rooftop
  ramp, each with a posted coin price; arm with `E` and pay to skip the
  section. The HUD names each corner as you pass it.
- **Persistent toll slicks** — every toll paid drops a lap-flagged soup
  slick that never expires; anyone hitting it spins, leader included.
- **12 karts** — you plus 11 AI rivals led by Madame Vex. AI follows a
  racing line, avoids traffic, drifts the hairpin, uses items, and decides
  on the toll by purse and position (trailing karts gamble on the cut).
- **3 laps** with live standings, lap timer, best lap, minimap (gold alley
  marked `8¢`), and a results panel with every finisher's time.
- **72 coins** in racing-line strings, a rich seam through the hairpin, and
  crumbs inside the alley. Coins respawn, so the toll economy never dries up.
- **24 item boxes** granting comeback-weighted items — leaders draw defence,
  trailers draw the big swings:
  - 🌶 **Chili boost** — dragon-breath surge of speed
  - 🏮 **Lantern shield** — absorbs one hit, then pops
  - 🥟 **Dumpling bomb** — dropped behind you; spins whoever eats it
  - 🧨 **Firecracker** — homing shot fired forward; spins the kart it catches
  - 🧲 **Coin magnet** · ⭐ **Mooncake star** · 🎆 **Firework rain** ·
    🪙 **Gold ingot** · 🐱 **Lucky cat** · 🪭 **Fan gust** ·
    🕸 **Silk net** · 🍵 **Tea steam** — the other eight of the 12
- **36 named daylight-market stalls** (Dumpling, Noodle, Tea … Charm) with
  striped awnings and swinging lanterns, plus lantern strings and a bobbing
  crowd around the whole circuit.
- **Drift boost** with charge meter, kart-to-kart bumping, off-street
  slowdown, spin-outs, floating event text, Madame Vex taunts, and a tiny
  WebAudio synth for coins, tolls, boosts and the finish fanfare.

## Layout

```
game/index.html   page shell + touch controls
game/style.css    framing and scaling (canvas is 1024×640)
game/js/track.js  circuit, toll alley vs hairpin, 36 stalls, 72 coins, 24 boxes
game/js/karts.js  roster (Madame Vex), physics, corner caps, AI drivers
game/js/items.js  comeback-weighted item draw and hit resolution
game/js/audio.js  WebAudio sound effects, no audio files
game/js/render.js daylight scene helpers, karts, pickups, minimap
game/js/hud.js    cover decision scene, HUD, standings, results
game/js/main.js   race state, toll/lap/pickup logic, input, main loop
main.ts           dossier entrypoint — summary + embedded screenshots
screenshots/      01 cover decision · 02 toll chase · 03 shield alley · 04 final lap
```

Staged screenshot scenes are built in: open `game/index.html?shot=1` …
`?shot=4` for the four frames above.

## License

MIT — see `LICENSE`.
