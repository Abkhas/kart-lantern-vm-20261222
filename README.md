# Lantern Alley GP — Kart Racer

[![make.fun](https://img.shields.io/badge/make.fun-kart_racer-ffd166)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
[![license](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![play](https://img.shields.io/badge/play-static_HTML5-blue)](game/index.html)

Night-market kart racing for 8 racers over 3 laps. Drift past 36 stalls
until your sparks climb white, lantern-blue, then gold; ride 12 steam vents,
draft rivals for slipstream, grab 24 item boxes (chili boost, lantern
shield, dumpling bomb, firecracker) and collect 72 coins — then decide:
pay 8 coins for the toll-alley shortcut (−6s) or take the free hairpin
and lose 6s to Madame Vex. The toll resets every lap, so the decision
comes back three times a race.

Play: serve `game/` statically (`node serve.ts`) and open in desktop Chrome.
Controls: WASD/arrows drive, SHIFT drift for boost, SPACE item, R reset,
P pause, M mute. Touch buttons appear on coarse pointers.

Source split by job, one file each: `game/js/track.js` (circuit, toll
alley, stalls, vents), `karts.js` (racers and AI lines), `items.js`
(comeback items, spin-once hits), `effects.js` (particles, drift tiers),
`render.js` (the living market scene), `hud.js` (priced decision, drift
meter, VEX gap, minimap, standings), `audio.js` (WebAudio, no files),
`main.js` (race loop and physics).

MIT licensed. Original art, names and systems; no network requests.
