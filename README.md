# LANTERN ALLEY GP

[![make.fun · best-kart-racer-game-20261222-1600](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/Abkhas/kart-lantern-vm-20261222/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/Abkhas/kart-lantern-vm-20261222/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)

**Lap 3, the lantern-keeper opens the giant floodgate
and the low alley floods: hold the teal TIDE LINE for
−2.4s with spin risk in the deep current, or climb the
dry HIGH LINE lantern stairs, safe at +1.1s — the
comeback P8→P3 (your old soup spun leader Madame Vex
+6s) ends in 1ST PLACE, tide line held, won by 0.4s.**
Drift tier 3 for +27 km/h, earn an item by play from the
24-item market table, discover the glowing hidden alleys
at Soup Hairpin and Market Chicane. 72 layouts (24
circuits × Dusk / Midnight / Dawn market dress) in 8
grand cups with 24 circuit cups, 72 hidden alleys (3
per circuit), 288 named corners (12 per circuit) with
gold/silver/bronze drift medals = 864 medals, 16
distinct named karts, 24 items, 6 alley champions, 192
trophies (8 per circuit), 3 laps. Every count is
enumerated in `game/js/track.js` / `karts.js` /
`items.js` and shown in-world: the huge 3-2-1 countdown
grid launching all 16 in 1.9s, the lap-3 floodgate split
cover (tide channel vs dry stairs, keeper on the beam,
standings with each line's consequence), the
floodgate-opens cell with named-corner minimap, and the
1ST PLACE podium under a bronze-to-gold medal arch.

A bright dawn lantern-festival kart racer in plain
HTML/CSS/JavaScript canvas: papercraft rooftops and hills,
striped market stalls and lantern strings line every
sunlit alley, karts large and legible at a glance.

## The mechanic — lantern tide, drift tiers, comeback

- **LANTERN TIDE — LAP 3 FLOODGATE** — at lap 3 the
  giant lantern-keeper opens the floodgate at Soup
  Hairpin and the low alley floods into a teal tide
  channel. Steering is the decision: **TIDE LINE
  −2.4s** if you hold the channel, but hug the deep
  current at the wall and it **spins you**; **HIGH LINE
  +1.1s** up the dry lantern stairs, safe and slower.
  Rivals choose live — a deep-tide rival visibly spins
  in the current, a high-line rival visibly loses the
  gap — and every choice, gain, loss and spin is
  written to the tide ledger. Holding the tide line to
  the finish is how the race is won: **1ST PLACE, won
  by 0.4s** on the podium.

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
  held item, spin state and lap-3 line choice live; the
  finish records your place and the **winning gap**
  (tide line held, won by 0.4s) onto the **1ST PLACE**
  results podium under its bronze-to-gold arch, with
  the 24-item market table and discovered alley mouths
  in the world along the way.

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
game/js/chase.js  tide cover, grid, floodgate, 1st podium
game/js/main.js   tide + comeback ledgers, drift, slicks
main.ts           dossier entrypoint — summary + screenshots
screenshots/      01 tide vs high lap 3 · 02 grid ·
                  03 floodgate opens · 04 1ST PLACE podium
```

Staged screenshot scenes are built in: open
`game/index.html?shot=1` … `?shot=4` for the four frames
above — the full loop arc, all in-world, no menus.

## License

MIT — see `LICENSE`.
