# LANTERN ALLEY GP

[![make.fun · best-kart-racer-game-20261222-1600](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/Abkhas/kart-lantern-vm-20261222/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/Abkhas/kart-lantern-vm-20261222/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)

**Comeback P8→P3 on lap 2: the gap to the leader closes
4.2s → 0.4s because the soup slick you dropped a lap ago
just spun leader Madame Vex (+6s) under the giant lantern
arch at Lantern Bend — drift tier 3 for +27 km/h, earn an
item by play, find the glowing hidden alleys at Soup
Hairpin and Market Chicane, and finish the climb.**
72 layouts (24 circuits × Dusk / Midnight / Dawn market
dress) in 8 grand cups with 24 circuit cups, 72 hidden
alleys (3 per circuit), 288 named corners (12 per
circuit) with gold/silver/bronze drift medals = 864
medals, 16 distinct named karts, 24 items, 6 alley
champions, 192 trophies (8 per circuit), 3 laps. Every
count is enumerated in `game/js/track.js` / `karts.js` /
`items.js` and shown in-world: the huge 3-2-1 countdown
grid launching all 16 in 1.9s, the lap-2 comeback cover
with named-corner minimap and standings tower beside a
huge TIER 3 +27 road-paint feedback, the +9/+18/+27 boost
staircase, and the results podium won by 0.01s under a
bronze-to-gold medal arch with TOP 4 board.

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
- **COMEBACK P8→P3 — SOUP SPINS THE LEADER** — your worst
  place, place history and live gap to the leader are
  tracked all race. Soup slicks dropped on lap 1 stay on
  the road; when the leader hits yours on lap 2/3 the spin
  is lap-scaled and costs her **6 seconds** — on the cover
  Vex is spun giant on your soup, the gap reads
  **4.2s → 0.4s**, and you have climbed P8→P3.
- **NAMED CORNERS + HIDDEN ALLEYS** — Lantern Bend (giant
  lantern arch), Soup Hairpin and Market Chicane are
  signposted in-world and dotted/labelled on the minimap
  racing line; each hides a glowing alley mouth. Drive it
  to discover it: pay 8 coins to cut 84m and save 6
  seconds (the gate's top oil painter collects a +1
  dividend), or run the free alley past the item boxes.
- **FULL LOOP ARC** — grid countdown 3-2-1 launches all
  16 karts inside **1.9s**; standings name every rival's
  held item and spin state live through the comeback; the
  finish records the **photo-finish gap** (won by 0.01s)
  onto the results podium under its bronze-to-gold arch.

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
  cups / 72 hidden alleys / 288 named corners / 864 medals**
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
game/js/track.js  72 layouts, 24 circuits/cups, 72 hidden
                  alleys, 288 named corners, 864 medals,
                  192 trophies
game/js/karts.js  16 distinct named karts (pattern+lantern)
game/js/items.js  24 items, comeback draw, earned by play
game/js/audio.js  WebAudio sound effects, no audio files
game/js/render.js dawn festival, lantern arch, minimap,
                  oil lanes, soup, checkered edges
game/js/hud.js    thin strip + drift-release instrument
game/js/chase.js  comeback cover, grid, comeback, podium
game/js/main.js   comeback ledger, drift tiers, slicks, AI
main.ts           dossier entrypoint — summary + screenshots
screenshots/      01 comeback lap 2 · 02 countdown grid ·
                  03 P8→P3 comeback · 04 podium won by 0.01s
```

Staged screenshot scenes are built in: open
`game/index.html?shot=1` … `?shot=4` for the four frames
above — the full loop arc, all in-world, no menus.

## License

MIT — see `LICENSE`.
