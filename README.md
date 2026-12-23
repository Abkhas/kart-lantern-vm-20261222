# MAGNET PIER GP

[![make.fun · best-kart-racer-game-20261222-1600](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/Abkhas/kart-lantern-vm-20261222/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/Abkhas/kart-lantern-vm-20261222/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)

**Latch the harbour crane, swing two-wheels-up over the water and cut
in the green for the slingshot — cut late and eat the crate stack.**
24 circuits in 8 cups, 72 crane swings (3 per circuit), 16 karts,
16 items, 6 crane captains, 3 laps. Every count is enumerated in
`game/js/track.js` / `karts.js` / `items.js` and shown on a screen:
cup-select wall with 24 circuit thumbnails, 16-kart grid, 16-item
strip, 16-kart results.

A bright harbour kart racer in plain HTML/CSS/JavaScript canvas.
Gantry cranes span three corners of every circuit. The magnet shadow
arc is painted on the road off the safe line: committing wide to it
is the racing-line decision, every lap, three times a lap.

## The mechanic — latch, swing, cut

- **LATCH** — drive through the yellow magnet shadow and press
  `Space`. The magnet drops onto your roof plate, sparks fly, and
  the cable lifts your kart two-wheels-up.
- **SWING** — the crane trolley hauls you on a pendulum arc over
  the harbour water inside the corner, visibly shorter than the
  grounded pier road below, where **Captain Brine** loses the
  place by geometry. Tension builds on the gauge painted on the
  crane leg — needle sweeping green to red, never a HUD bar.
- **CUT GREEN → BOOST** — release in the green zone for a
  slingshot landing. **CUT RED → CRATES** — release late and you
  overswing into the crate stack, spin, and lose the place.
  Refuse the latch and you stay safe and slow on the grounded
  line — where the item boxes and coins are.
- **One magnet per crane.** First kart in the shadow takes it;
  the rival behind gets the grounded line. The leader's trolley
  runs slower, so P1's swing is visibly shorter.

## How to play

| Key | Action |
| --- | --- |
| `↑ ↓ ← →` / `W A S D` | Drive (gentle auto-throttle; steer your lane) |
| `Space` / `E` | Latch the magnet — press again to cut the cable |
| `Shift` | Use held item |
| `Enter` | Cup select / start |
| `C` | Cycle circuit on the cover |
| `1`–`8` | Jump to a cup |
| `R` | Restart race |

Touch buttons appear automatically on phones and tablets.

## What's in the race

- **24 circuits / 8 cups / 72 crane swings** — Brine, Gull, Anchor,
  Lantern, Tide, Crate, Harbour and Magnet cups, 3 named circuits
  each, every circuit with 3 defined cranes (shadow-arc position,
  swing length, green cut window, captain on the gantry).
- **6 crane captains** — Brine, Gull, Anchor, Lantern, Tide and
  Crate, each in the booth on their gantry. Captain Brine is the
  fastest rival and the sharpest cutter.
- **16 karts** — you plus 15 rivals, every silhouette different:
  captain hat, barrel, lantern, anchor, sail, buoy, gull, crate,
  rope coil, lighthouse, fish, shell, ship wheel, flag, bell, net.
  No numbered capsules.
- **16 items** — oil can, diesel, spare magnet, anchor, gull squad,
  harbour wave, buoy shield, crate drop, tow rope, lantern,
  slippery fish, fog bell, tail sail, coin bag, chain link and
  compass star. Comeback-weighted by place; oil slicks stay on
  the pier all race.
- **3 laps** with live place, lap, coins, held item and speed in
  one thin bottom strip; results list all 16 finishers.
- Item boxes and coins sit on the **grounded line only** — swing
  for speed or stay grounded for items, never both.

## Layout

```
game/index.html   page shell + touch controls
game/style.css    framing and scaling (canvas is 1024×640)
game/js/track.js  24 circuits, 8 cups, 72 crane definitions, 6 captains
game/js/karts.js  16 distinct karts (silhouette + accessory)
game/js/items.js  16 items, comeback draw, boxes and coins
game/js/audio.js  WebAudio sound effects, no audio files
game/js/render.js harbour, pier, crane, gauge, crates, signs
game/js/hud.js    thin strip, cup-select wall, grid, results, items
game/js/chase.js  cover swing, magnet contest, finish scenes
game/js/main.js   latch/swing/cut physics, AI, input, main loop
main.ts           dossier entrypoint — summary + embedded screenshots
screenshots/      01 cover swing · 02 cups+grid · 03 contest · 04 finish
```

Staged screenshot scenes are built in: open `game/index.html?shot=1`
… `?shot=4` for the four frames above.

## License

MIT — see `LICENSE`.
