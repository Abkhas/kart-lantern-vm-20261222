# LANTERN ALLEY GP

[![make.fun · best-kart-racer-game-20261222-1600](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/Abkhas/kart-lantern-vm-20261222/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/Abkhas/kart-lantern-vm-20261222/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)

**Pay 8 coins for the toll cut and save 6 seconds, or run
the free alley past the item boxes — while your drift
paints a gold lantern-oil lane and your soup slicks wait
to spin Madame Vex.** 24 circuits in 8 cups, 72 priced
shortcuts (3 per circuit), 288 named corners (12 per
circuit), 16 distinct named karts, 16 items, 6 alley
champions, 192 trophies (8 per circuit), 3 laps. Every
count is enumerated in `game/js/track.js` / `karts.js` /
`items.js` and shown in-world: cup banners and the 16-kart
grid, the lap-3 standings tower naming each rival's item
and spin timer, the minimap's 3 gold toll chords, the
trophy arch and TOP 6 results board.

A dense illustrated night-market kart racer in plain
HTML/CSS/JavaScript canvas: striped market stalls, lantern
strings, rooftops and crowd heads line every alley.

## The mechanic — drift, pay, spin

- **DRIFT PAINTS YOUR OIL LANE** — hard steering spills
  lantern oil in your colour (gold you, magenta Vex). The
  lane persists all race: riding your own oil boosts,
  rival oil drags, and drifting over a rival tile repaints
  and contests it. Ownership is lane colour only. The
  segmented drift meter fills pink → orange → gold; let go
  in the gold zone for the boost.
- **PAY 8 COINS · SAVE 6 SECONDS** — each circuit's 3
  shortcuts are toll cuts. Take the gold gate with 8 coins
  (or a Toll Pass) and save 6 seconds; arrive short and
  the gate gives you nothing. Or run the **FREE ALLEY**
  (+6s, the long way) past the item boxes and coins.
- **SOUP SLICKS STAY** — slicks dropped on lap 1 are still
  on the road on lap 3, and they spin whoever leads into
  them. On the cover, Madame Vex is spun giant on your
  soup while you drift past in P1.
- **LAP 3 COMEBACK** — standings name every rival's held
  item and spin timer live, so an 8th-to-1st charge on
  your own oil lane is read off the tower as it happens.

## How to play

| Key | Action |
| --- | --- |
| `← →` / `A D` | Steer (hard steer = drift, paints oil) |
| `Shift` / `Space` | Use held item |
| `Enter` / click | Start race |
| `C` | Cycle circuit on the cover |
| `1`–`8` | Jump to a cup |
| `R` | Restart race |

Touch buttons appear automatically on phones and tablets.

## What's in the race

- **24 circuits / 8 cups / 72 priced shortcuts / 288
  corners** — Lantern, Vex, Soup, Toll, Chili, Moon, Tea
  and Crown cups, 3 named circuits each, every circuit
  with 3 toll cuts (8 coins, saves 6s) and 12 named
  corners in the data.
- **6 alley champions** — Madame Vex, Captain Mochi,
  Sister Chili, Old Man Tea, Princess Moon and King
  Lantern, each a distinct named kart in the field.
- **16 karts** — you plus 15 rivals, every silhouette,
  accessory, body pattern and lantern colour different:
  plume, crown, cap, fox ears, star, halo, mohawk, scarf,
  horns, leaf, tiara, bow, fin, crown, bell, moon. No
  numbered capsules.
- **16 items** — Soup Slick, Chili Bomb, Lantern Oil,
  Ghost Pepper, Wok Shield, Second Bowl, Coin Magnet,
  Toll Pass, Paper Decoy, Bamboo Ramp, Drift Star,
  Market Bell, Ice Tea Slick, Firework Trail, Trophy
  Magnet and Golden Lantern. Comeback-weighted by place;
  boxes sit on the free-alley line only.
- **192 trophies** — 8 per circuit (Gold Lantern through
  Champion's Cup), enumerated in the circuit data.
- **3 laps** with lap, place, coins, drift meter, held
  item and speed in one thin bottom strip.

## Layout

```
game/index.html   page shell + touch controls
game/style.css    framing and scaling (canvas is 1024×640)
game/js/track.js  24 circuits, 8 cups, 72 toll cuts, 288
                  corners, 6 champions, 192 trophies
game/js/karts.js  16 distinct named karts (pattern+lantern)
game/js/items.js  16 items, comeback draw, free-line boxes
game/js/audio.js  WebAudio sound effects, no audio files
game/js/render.js night market, oil lanes, soup, toll fork
game/js/hud.js    thin strip + segmented drift meter
game/js/chase.js  cover, grid launch, comeback, finish
game/js/main.js   oil painting, toll, slicks, AI, input
main.ts           dossier entrypoint — summary + screenshots
screenshots/      01 cover lap 3 · 02 grid · 03 comeback ·
                  04 finish ahead of Vex
```

Staged screenshot scenes are built in: open
`game/index.html?shot=1` … `?shot=4` for the four frames
above — all in-world live race moments, no menus.

## License

MIT — see `LICENSE`.
