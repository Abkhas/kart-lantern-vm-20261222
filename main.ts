// GHOSTLINE GP — draft your own lap-1 echo for +18 km/h or cut
// across for the items and watch it keep your place; lap 3 it
// races you for the win: 24 circuits, 8 cups, 72 shortcuts, 288
// corners, 16 karts, 16 items, 6 echo champions, 192 trophies,
// 3 laps. Every count is enumerated in game/js/track.js,
// karts.js and items.js and shown in-world (cup gantry + grid,
// lap-3 standings tower, cut-line item boxes, trophy arch).
//
// The game is the static game/ folder beside this file (game/index.html,
// plain canvas JavaScript, no network). This entrypoint hands it in the
// kit's way: copy game/ and screenshots/ to the output directory, then
// write dossier.json with the vendored library's buildDossier, byte for
// byte as the library writes it. Nothing here edits or reimplements the
// vendored file.
//
// The continuous mechanic that runs the race: lap 1 records your
// driven line; lap 2 your solid echo kart (same silhouette,
// "YOU · LAP 1" plate) replays it at your pace. Draft its wake
// cone for +18 km/h on your proven line, where there are no
// items, or cut across to the shortcut/item line while your echo
// keeps the place and blocks the rejoin. Lap 3 echoes hold real
// places in the standings and can steal P1; the leader's echo
// replays at 97% pace. Madame Vex, the Echo Champion, is blocked
// by her own perfect echo on the cover.
//
// Run locally:  node serve.ts        then open the printed address.
// Hand in:      MAKEFUN_OUTPUT_DIR=out node main.ts
// SPDX-License-Identifier: MIT

import { cpSync, existsSync, mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-game.ts";
import {
  DossierError,
  type DossierCaps,
} from "./vendor/makefun-game.ts";

const here = fileURLToPath(new URL(".", import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

mkdirSync(out, { recursive: true });
cpSync(join(here, "game"), join(out, "game"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
if (existsSync(join(here, "screenshots"))) {
  cpSync(join(here, "screenshots"), join(out, "screenshots"), {
    recursive: true,
  });
}

// The scorer's caps, as the kit starter sets them: only text_max_bytes
// shapes the dossier bytes; the rest refuse an entry the scorer would
// refuse anyway (over 4 screenshots, one over 256 KiB, an oversized
// game/ tree or path).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(out, "dossier.json"), buildDossier(out, caps));
  console.log(
    "GHOSTLINE GP: game/ + screenshots/ copied, dossier.json written.",
  );
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
