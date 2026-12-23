# GHOSTLINE GP

[![make.fun · best-kart-racer-game-20261222-1600](https://make.fun/badge/best-kart-racer-game-20261222-1600.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![rank](https://make.fun/badge/best-kart-racer-game-20261222-1600/Abkhas/kart-lantern-vm-20261222/rank.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600/leaderboard?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)
[![reward](https://make.fun/badge/best-kart-racer-game-20261222-1600/Abkhas/kart-lantern-vm-20261222/reward.svg)](https://make.fun/bounty/best-kart-racer-game-20261222-1600?utm_source=github&utm_medium=readme&utm_campaign=best-kart-racer-game-20261222-1600)

**Draft your own lap-1 echo for +18 km/h, or cut across for the
items and watch it keep your place — lap 3 it races you for the
win.** 24 circuits in 8 cups, 72 shortcuts (3 per circuit), 288
named corners (12 per circuit), 16 karts, 16 items, 6 echo
champions, 192 trophies (8 per circuit), 3 laps. Every count is
enumerated in `game/js/track.js` / `karts.js` / `items.js` and
shown in-world: cup gantry and 16-kart grid, lap-3 standings
tower with echo rows, cut-line item boxes and 16-item board,
trophy arch.

A dusk mirror-coast kart racer in plain HTML/CSS/JavaScript
canvas. Your previous lap becomes a solid echo kart on the
track — same silhouette, same accessory, ghost-white, nameplate
"YOU · LAP 1". The racing line you lay is a future asset.

## The mechanic — lay it, draft it, race it

- **LAP 1 LAY IT** — your driven line is recorded; the glowing
  echo ribbon on the road shows where lap-2 you will be. A clean
  line is now a teammate you build yourself.
- **LAP 2 DRAFT IT** — your echo replays lap 1 at your pace,
  solid and blockable. Sit in its wake cone for **+18 km/h** on
  your proven line — but there are no items there. Rivals'
  echoes too: the field doubles in-world.
- **OR CUT ACROSS** — dive to the shortcut/item line for the
  item boxes and coins, but your echo keeps the place, and when
  you merge back it **blocks the rejoin**: spin, place lost.
  Madame Vex, the Echo Champion, is blocked by her own perfect
  echo on the cover.
- **LAP 3 IT RACES YOU** — echoes hold real places in the
  standings ("1 YOUR ECHO"). A trailing racer's lap-1 echo can
  steal P1 from a fading leader; the leader's echo replays at
  97% pace, so the comeback is always live. Finish ahead of
  your own echo — or don't.

## How to play

| Key | Action |
| --- | --- |
| `← →` / `A D` | Steer your lane (draft the wake, or cut right) |
| `Shift` | Use held item |
| `Enter` / click | Start race |
| `C` | Cycle circuit on the cover |
| `1`–`8` | Jump to a cup |
| `R` | Restart race |

Touch buttons appear automatically on phones and tablets.

## What's in the race

- **24 circuits / 8 cups / 72 shortcuts / 288 corners** — Echo,
  Vex, Lantern, Tide, Comet, Ember, Frost and Crown cups, 3
  named circuits each, every circuit with 3 defined shortcuts
  and 12 named corners in the data.
- **6 echo champions** — Madame Vex, Captain Echo, Sister
  Comet, Old Man Tide, Princess Frost and King Afterglow, each
  with a distinct kart whose echo you must beat.
- **16 karts** — you plus 15 rivals, every silhouette different:
  plume, crown, cap, fox ears, star, halo, mohawk, scarf, horns,
  leaf, tiara, bow, fin, crown, bell, moon. No numbered capsules;
  echoes keep the same silhouette so you know whose lap 1 it is.
- **16 items** — Echo Shell, Wake Bomb, Draft Sail, Ghost
  Pepper, Mirror Shield, Second Chance, Coin Magnet, Shortcut
  Map, Echo Decoy, Rejoin Ramp, Slipstream Star, Lap Bell,
  Frost Slick, Comet Trail, Trophy Magnet and Final Echo.
  Comeback-weighted by place; boxes sit on the cut line only.
- **192 trophies** — 8 per circuit (Gold Echo through
  Champion's Cup), enumerated in the circuit data.
- **3 laps** with live place, lap, coins, held item and speed in
  one thin bottom strip; lap-3 standings list echoes as racers.

## Layout

```
game/index.html   page shell + touch controls
game/style.css    framing and scaling (canvas is 1024×640)
game/js/track.js  24 circuits, 8 cups, 72 shortcuts, 288 corners,
                  6 champions, 192 trophies
game/js/karts.js  16 distinct named karts (silhouette + accessory)
game/js/items.js  16 items, comeback draw, cut-line boxes
game/js/audio.js  WebAudio sound effects, no audio files
game/js/render.js dusk coast, chase road, wake cone, karts, signs
game/js/hud.js    thin strip + painted title sign
game/js/chase.js  cover draft, grid launch, lap-3 steal, finish
game/js/main.js   echo record/replay, draft/block physics, AI
main.ts           dossier entrypoint — summary + embedded screenshots
screenshots/      01 cover draft · 02 grid · 03 lap-3 steal · 04 finish
```

Staged screenshot scenes are built in: open `game/index.html?shot=1`
… `?shot=4` for the four frames above — all in-world live race
moments, no menus.

## License

MIT — see `LICENSE`.
