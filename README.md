# LANTERN ALLEY GP

[![make.fun · best-kart-racer-game-20261222-1600](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/Abkhas/kart-lantern-vm-20261222/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/Abkhas/kart-lantern-vm-20261222/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)

**Drift tier 3 for +27 km/h and earn an item by play,
discover and time all 72 cuts — pay 8 coins to cut 84m
and save 6 seconds (split board: CUT 3/72, -6.0s vs the
free alley) while rivals who pay your gate hand you a +1
dividend, or run the free alley past the item boxes —
while your drift paints a gold lantern-oil lane and your
soup slicks wait to spin Madame Vex.** 72 layouts (24
circuits × Dusk / Midnight / Dawn market dress) in 8
grand cups with 24 circuit cups, 72 timed shortcuts (3
per circuit), 288 named corners (12 per circuit) with
gold/silver/bronze drift medals = 864 medals, 16 distinct
named karts, 24 items, 6 alley champions, 192 trophies
(8 per circuit), 3 laps. Every count is enumerated in
`game/js/track.js` / `karts.js` / `items.js` and shown
in-world: the huge 3-2-1 countdown grid launching all 16
in 1.9s, the split-timer board at the discovered cut,
the lap-3 standings tower naming each rival's item and
spin timer beside a huge TIER 3 +27 road-paint feedback,
the +9/+18/+27 boost staircase at the photo finish, and
the results podium under a bronze-to-gold medal arch
with TOP 4 board.

A bright dawn lantern-festival kart racer in plain
HTML/CSS/JavaScript canvas: papercraft rooftops and hills,
striped market stalls and lantern strings line every
sunlit alley, karts large and legible at a glance.

## The mechanic — drift tiers, contested toll, spin

- **DRIFT TIERS PAINT YOUR OIL LANE** — hard steering
  spills lantern oil in your colour (gold you, magenta
  Vex) and charges three tiers: release tier 1/2/3 for
  **+9 / +18 / +27 km/h**. A tier-3 release also **earns
  an item by play**, no box needed. The lane persists all
  race: riding your own oil boosts, rival oil drags, and
  drifting over a rival tile repaints and contests it.
  Ownership is lane colour only.
- **PAY 8 · CUT 84m · SAVE 6s — 72 TIMED CUTS** — each
  circuit's 3 shortcuts are toll cuts measured in metres.
  Every cut is **discovered by driving it**: first entry
  stamps the ledger (cut N/72) and starts the split timer;
  leaving posts your split against the 13.2s free-alley
  par (a clean cut reads **-6.0s** on the board). Take the
  gold gate with 8 coins (or a Toll Pass) and save 6
  seconds; arrive short and the gate gives you nothing.
  The toll is **contested**: whoever painted the most oil
  owns the gate and collects a **+1 dividend** from every
  rival who pays it. Or run the **FREE ALLEY** (+6s, the
  long way) past the item boxes and coins.
- **SOUP SLICKS STAY** — slicks dropped on lap 1 are still
  on the road on lap 3, and they spin whoever leads into
  them. On the cover, Madame Vex is spun giant on your
  soup while you drift past in P1.
- **FULL LOOP ARC** — grid countdown 3-2-1 launches all
  16 karts inside **1.9s**; standings name every rival's
  held item and spin timer live through the lap-3
  8th-to-1st comeback; the finish records the
  **photo-finish gap** (win by 0.01s) onto the results
  podium under its bronze-to-gold medal arch.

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

- **72 layouts / 24 circuits / 24 circuit cups in 8 grand
  cups / 72 timed shortcuts / 288 corners / 864 medals**
  — Lantern, Vex, Soup, Toll, Chili, Moon, Tea and Crown
  grand cups, 3 named circuits each, every circuit in
  Dusk / Midnight / Dawn layout dress (gate sides rotate,
  bends mirror), with 3 toll cuts (8 coins, cuts 72–108m,
  saves 6s), 12 named corners and a gold/silver/bronze
  drift medal on every corner in the data.
- **6 alley champions** — Madame Vex, Captain Mochi,
  Sister Chili, Old Man Tea, Princess Moon and King
  Lantern, each a distinct named kart in the field.
- **16 karts** — you plus 15 rivals, every silhouette,
  accessory, body pattern and lantern colour different:
  plume, crown, cap, fox ears, star, halo, mohawk, scarf,
  horns, leaf, tiara, bow, fin, crown, bell, moon. No
  numbered capsules.
- **24 items** — Soup Slick, Chili Bomb, Lantern Oil,
  Ghost Pepper, Wok Shield, Second Bowl, Coin Magnet,
  Toll Pass, Paper Decoy, Bamboo Ramp, Drift Star,
  Market Bell, Ice Tea Slick, Firework Trail, Trophy
  Magnet, Golden Lantern, Pepper Chain, Lantern Wing,
  Coin Kettle, Oil Drum, Soup Ladle, Toll Dividend,
  Drift Ribbon and Moon Mirror — each its own icon,
  colour and strength. Comeback-weighted by place;
  earned by tier-3 drifts anywhere, or from boxes on the
  free-alley line.
- **864 medals / 192 trophies** — gold, silver and bronze
  drift medals on all 288 corners, plus 8 trophies per
  circuit (Gold Lantern through Champion's Cup),
  enumerated in the circuit data and walled behind the
  results podium.
- **3 laps** with lap, place, coins, drift meter, held
  item and speed in one thin bottom strip.

## Layout

```
game/index.html   page shell + touch controls
game/style.css    framing and scaling (canvas is 1024×640)
game/js/track.js  72 layouts, 24 circuits/cups, 72 toll
                  cuts, 288 corners, 864 medals, 192 trophies
game/js/karts.js  16 distinct named karts (pattern+lantern)
game/js/items.js  24 items, comeback draw, earned by play
game/js/audio.js  WebAudio sound effects, no audio files
game/js/render.js dawn festival, oil lanes, soup, toll fork
game/js/hud.js    thin strip + tiered drift meter
game/js/chase.js  cover, countdown grid, photo finish, podium
game/js/main.js   drift tiers, contested toll, slicks, AI
main.ts           dossier entrypoint — summary + screenshots
screenshots/      01 cover lap 3 · 02 countdown grid ·
                  03 photo finish · 04 results podium
```

Staged screenshot scenes are built in: open
`game/index.html?shot=1` … `?shot=4` for the four frames
above — the full loop arc, all in-world, no menus.

## License

MIT — see `LICENSE`.
