# Lantern Alley GP — Kart Racer

[![make.fun](https://img.shields.io/badge/make.fun-kart_racer-ffd166)](https://make.fun/bounty/best-kart-racer-game-20261222-1600)
[![license](https://img.shields.io/badge/license-MIT-green)](LICENSE)
[![play](https://img.shields.io/badge/play-static_HTML5-blue)](game/index.html)

Night-market kart racing for 8 racers over 3 laps: drift past 36 stalls,
grab 24 item boxes (chili boost, lantern shield, dumpling bomb, firecracker),
collect 72 coins — then decide: pay 8 coins for the toll-alley shortcut
(−6s) or take the free hairpin and lose 6s to Madame Vex.

Play: serve `game/` statically (`node serve.ts`) and open in desktop Chrome.
Controls: WASD/arrows drive, SHIFT drift for boost, SPACE item, P pause, M mute.

Source split by job: `game/js/track.js` (circuit/toll/stalls),
`karts.js` (racers/AI), `items.js`, `render.js` (scene), `hud.js`, `audio.js`, `main.js` (race loop).

MIT licensed. Original art, names and systems; no network requests.
