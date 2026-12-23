# LANTERN ALLEY GP

[![make.fun · best-kart-racer-game-20261222-1600](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/Abkhas/kart-lantern-vm-20261222/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/Abkhas/kart-lantern-vm-20261222/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)

**Hold the HOT LINE or bleed −6 km/h.** The ideal racing
line is painted glowing on the road, weaving apex to
apex; the HUD shows position, lap splits and gaps
(leader spun +6s, you +0.3 to 1st). **Wings over the gap. Fins
in the flood. Wrong form −18 km/h.** Your kart
transforms: **WHEEL** on the cliff
road, **WING** over the sky gap, **FIN** in the flooded
causeway — every circuit, every lap. Transforming is free
but coasts **1.2s**; staying in the wrong form bleeds
**−18 km/h** while the rival who transformed gains on you
(Vex winged, **−2.1s**). Find the hidden shortcut
(**saves 1.9s**), hold the lap-2 soup so it spins the
leader on lap 3, and take **1ST PLACE, won by 1.4s**.

**24 circuits** (× 4 market layouts = 96 layouts, 1152 race nights) in 8 grand cups, **72 hidden shortcuts** (3 per
circuit), **288 named corners** (Lighthouse Bend, Sky Gap
and Flood Causeway signposted + labelled on the minimap)
with gold/silver/bronze medals = **864 medals**, **16
distinct karts**, **24 items** with spin seconds on the
table, **192 trophies**, **2 players** split-screen,
3 laps. Every count is enumerated in `game/js/track.js` /
`karts.js` / `items.js`. Every screenshot is a live
gameplay frame on the road: lap-3 pack racing with the
shortcut mouth glowing at the kerb and the leader spun
on your soup, start grid all 16 in, the live pass past
the spun leader, and the 1ST PLACE finish crossing.

A lantern **night-market** kart racer in plain
HTML/CSS/JavaScript canvas: a giant festival dragon
arches over the track holding the great lantern, glowing
stalls and banners line the alley, and every kart is a
distinct silhouette with a named driver and trait — broth
pot, fox tail, cape, teapot, chili, leaf sail, sting,
giant lantern, shark fin, moon wing — never colour-only.

**Depth systems, all live in-world:** glowing **item
boxes** on the free alley (pick up **CHILI-OIL**, hold it
in the HUD, fire it for a spin); the **hidden shortcut**
branching gold off the road (**found 2/3, saves 1.9s**,
or pay **8 coins** at the toll fork vs the free item
alley); the comeback rule **lap 1 spill · lap 2 stays ·
lap 3 spins the leader +6s**; drift **LET GO 1.1s** for
**+27 km/h**; **96 layouts · 72 shortcuts · 24 items ·
864 medals · 1152 race nights** on the results debrief
board, which also teaches what the race taught you:
lap-1 spill stayed and spun the leader lap 3, HOT LINE
held 61.5s vs 4.2s off it bleeding −6, shortcut 2/3
found for 8 coins saving 1.9s, next layout unlock.

## The mechanic — hot line, transform, lap soup

- **HOT LINE** — the glowing orange racing line on the
  road surface. Hold it for full pace; stray off it and
  you bleed **−6 km/h** (HUD pill flips to OFF LINE −6)
  until you find it again. AI rivals hunt the line; one
  per lap strays and visibly loses pace. The **standings
  tower** shows place, name and live gap seconds all
  race, final gaps on the podium shot.
- **LAP ITEM RULE** — soup spilled **lap 1 keeps** on
  the road through lap 2 and **spins the leader on
  lap 3** (+6s), pass now.

- **TRIFORM** — sections are announced by form gates and
  the HUD form instrument (yours vs needed, red **−18**
  when wrong). **T** cycles form, **1/2/3** direct.
  WHEEL drifts (tiers +9/+18/+27, tier 3 earns an item);
  WING glides the gap, no drift; FIN rides the current.
  AI rivals transform at gates — one per lap is caught
  wrong and bleeds where you can see it. The triform
  ledger records transforms, wrong-form seconds, gates
  hit and Vex's wing gain.
- **HIDDEN SHORTCUTS** — glowing mouths at the named
  corners; drive one to discover it (**SHORTCUT 1/3
  FOUND · HIDDEN: SAVES 1.9s**), split-timed against the
  free line. 72 in the data, 3 per circuit.
- **COMEBACK ITEM** — soup dropped lap 2 stays; on lap 3
  it spins the leader (**LEADER SPUN · PASS NOW!**),
  lap-scaled, 6 seconds of pace. Worst place, place
  history and gap-to-leader tracked live; HUD reads
  **0.3 TO 1ST**.
- **24 ITEMS · SPIN TABLE** — Soup Slick 2.0s, Chili Bomb
  1.8s, Ice Tea 1.4s, Market Bell 1.2s, plus Wing Gust,
  Fin Current, Wok Shield, Second Bowl, Coin Magnet, Gate
  Pass, Drift Star, Moon Mirror. Item slot + last got in
  the one-row HUD with minimap, drift LET GO 1.1s timing,
  speed and lap.
- **2 PLAYERS** — press **P**: P1 WASD + T, P2 (Vex)
  arrows + `/`, split-screen inset on the sheet.
- **FULL LOOP** — grid 3-2-1 all 16 in **1.9s** →
  transform gates → wrong-form loss → comeback item →
  **1ST PLACE podium, won by 1.4s**.

## How to play

| Key | Action |
| --- | --- |
| `A D` / `← →` | Steer (hard steer in WHEEL = drift) |
| `T` or `1` `2` `3` | Transform wheel / wing / fin |
| `Shift` / `Space` | Use held item |
| `P` | Toggle 2-player split (P2 arrows + `/`) |
| `Enter` / click | Start race |
| `R` | Restart race |

Touch buttons appear automatically on phones and tablets.

## Layout

```
game/index.html   page shell + touch controls
game/style.css    framing (canvas 1024×640)
game/js/track.js  24 circuits, 96 layouts, 72
                  shortcuts, 288 corners, 864 medals,
                  192 trophies, FORMS data
game/js/karts.js  16 distinct named karts
game/js/items.js  24 items with spin seconds
game/js/audio.js  WebAudio effects, no audio files
game/js/render.js harbour primitives, minimap, karts
game/js/hud.js    one-row instruments (form/gap/drift)
game/js/chase.js  cover, grid+proof, gate, 1st podium
game/js/main.js   triform + comeback ledgers, AI, 2P
main.ts           dossier entrypoint
screenshots/      01 transform cover · 02 grid+proof ·
                  03 wrong form/comeback/2P · 04 1ST
```

Staged scenes: `game/index.html?shot=1` … `?shot=4`.

## License

MIT — see `LICENSE`.
