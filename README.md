# LANTERN ALLEY GP — BREAKWALL

[![make.fun · best-kart-racer-game-20261222-1600](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/Abkhas/kart-lantern-vm-20261222/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/Abkhas/kart-lantern-vm-20261222/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)

**SMASH THE WALL −3.2s. RIVALS USE IT TOO.** Every
circuit has 3 cracked brick walls; ram one at speed and
you **create** the shortcut — impact costs 0.8s once,
the cut saves 3.2s every lap after, and the hole stays
open for everyone. On lap 3 Madame Vex takes **your**
cut and gains the same 3.2s against you, unless you
drop Rubble to re-block it. Your old soup still spins
the leader for 6s (comeback P8→P3), and the race ends
**1ST PLACE, won by 0.4s**. 72 breakable walls
(24 circuits × 3), 72 layouts, 24 items, 24 cups,
864 medals, 16 karts, 192 trophies — every count
enumerated in `game/js/track.js` / `karts.js` /
`items.js` and shown in-world: the grid launching all
16 in 1.9s, the hero mid-smash through the wall under
the giant lantern arch, Vex through your cut on lap 3,
and the 1ST PLACE podium. Clean HUD instruments in one
bottom strip: minimap with walls and your gold cut
line, lap/place, SOUP item slot, segmented drift bar,
gap to leader −0.4s.

A bright dawn lantern-festival kart racer in plain
HTML/CSS/JavaScript canvas: karts large, saturated and
distinct by colour, hat and silhouette — you red/gold
with a blue plume and the soup bowl in hand, Vex
pink/purple with a crown, Mochi teal with a cap.

## The mechanic — breakwall, drift tiers, soup comeback

- **BREAKWALL — YOU BUILD THE SHORTCUT** — 3 cracked
  walls per circuit block the wall lane at Lantern Bend,
  Soup Hairpin and Market Chicane. Steering into one at
  speed smashes it open permanently: **WALL INTACT →
  YOUR CUT OPEN −3.2s**, debris and rubble in-world,
  impact −0.8s recorded in the breakwall ledger. The
  cut is then the fast line for **everyone** — rivals
  who take a cut you made are recorded by name and lap
  (**VEX USED YOUR CUT −3.2s**), so breaking a wall a
  rival is positioned for is a decision with a loss.
  Counterplay: the **Rubble Drop** item re-blocks your
  cut for a lap; breaking a second wall only you reach
  first is the other answer.
- **DRIFT TIERS** — hard steering charges three tiers;
  release tier 1/2/3 for **+9 / +18 / +27 km/h**. A
  tier-3 release also **earns an item by play**, no box
  needed; item boxes sit on the free-alley line.
- **SOUP COMEBACK P8→P3** — your worst place, place
  history and live gap to the leader are tracked all
  race. Soup slicks dropped early stay on the road;
  when the leader hits yours the spin is lap-scaled and
  costs her **6 seconds**.
- **FULL LOOP ARC** — grid countdown 3-2-1 launches all
  16 karts inside **1.9s**; lap 1–2 you smash the wall;
  lap 3 Vex uses your cut; the finish records
  **1ST PLACE, won by 0.4s** on the podium. A lap-3
  lantern-tide floodgate (tide line −2.4s spin risk vs
  high line +1.1s safe) also runs in the race code.

## How to play

| Key | Action |
| --- | --- |
| `← →` / `A D` | Steer (wall lane = ram the wall; hard steer = drift) |
| `Shift` / `Space` | Use held item |
| `Enter` / click | Start race |
| `C` | Cycle circuit on the cover |
| `1`–`8` | Jump to a cup |
| `R` | Restart race |

Touch buttons appear automatically on phones and tablets.

## What's in the race

- **72 breakable walls / 72 layouts / 24 circuits /
  24 circuit cups in 8 grand cups / 288 named corners /
  864 medals** — Lantern, Vex, Soup, Toll, Chili, Moon,
  Tea and Crown grand cups, 3 named circuits each, every
  circuit in Dusk / Midnight / Dawn layout dress, with
  3 breakable walls (impact −0.8s, cut −3.2s), 12 named
  corners and a gold/silver/bronze drift medal on every
  corner in the data.
- **6 alley champions** — Madame Vex, Captain Mochi,
  Sister Chili, Old Man Tea, Princess Moon and King
  Lantern, each a distinct named kart in the field.
- **16 karts** — you plus 15 rivals, every colour, hat,
  accessory and pattern different: plume, crown, cap,
  fox ears, star, halo, mohawk, scarf, horns, leaf,
  tiara, bow, fin, crown, bell, moon.
- **24 items** — Soup Slick, Chili Bomb, Lantern Oil,
  Ghost Pepper, Wok Shield, Second Bowl, Coin Magnet,
  Toll Pass, Paper Decoy, Bamboo Ramp, Drift Star,
  Market Bell, Ice Tea Slick, Firework Trail, Trophy
  Magnet, Golden Lantern, Pepper Chain, Lantern Wing,
  Coin Kettle, Rubble Drop, Soup Ladle, Toll Dividend,
  Drift Ribbon and Moon Mirror — each its own icon,
  colour and strength, comeback-weighted by place.
- **864 medals / 192 trophies** — gold, silver and
  bronze drift medals on all 288 corners, plus 8
  trophies per circuit, enumerated in the circuit data.
- **3 laps** with minimap, lap, place, item slot, drift
  bar and gap to leader in one clean bottom strip.

## Layout

```
game/index.html   page shell + touch controls
game/style.css    framing and scaling (canvas is 1024×640)
game/js/track.js  72 layouts, 24 circuits/cups, 72 walls,
                  288 named corners, 864 medals,
                  192 trophies
game/js/karts.js  16 bright distinct named karts
game/js/items.js  24 items, comeback draw, earned by play
game/js/audio.js  WebAudio sound effects, no audio files
game/js/render.js dawn festival, arch, bright karts,
                  checkered edges, soup pools
game/js/hud.js    bottom-strip instruments only
game/js/chase.js  breakwall cover, grid, Vex cut, podium
game/js/main.js   breakwall + comeback + tide ledgers
main.ts           dossier entrypoint — summary + screenshots
screenshots/      01 smash · 02 grid · 03 Vex cut ·
                  04 1ST PLACE podium
```

Staged screenshot scenes are built in: open
`game/index.html?shot=1` … `?shot=4` for the four frames
above — the full loop arc, all in-world, no menus.

## License

MIT — see `LICENSE`.
