// LANTERN ALLEY GP — painterly dawn festival: drift tier 3
// for +27 km/h and earn an item by play, Vex steals your
// gold oil lane for +7 and your repaint steal-back pays
// +11 and spins her in a splatter ring, pay 8 coins to cut
// 84m and save 6 seconds while rivals who pay your
// contested gate hand you a +1 dividend, or run the free
// alley past the item boxes, while your soup slicks wait
// to spin Madame Vex: 96 layouts, 24 circuits, 24 circuit
// cups in 8 grand cups, 288 priced toll cuts, 288 corners,
// 864 medals, 1536 race days, 16 karts, 24 items, 6 alley
// champions, 192 trophies, 3 laps. Every count is
// enumerated in game/js/track.js, karts.js and items.js
// and shown in-world (countdown grid all 16 in 1.9s, lap-3
// standings tower naming rival item/spin states, 12-cut
// minimap finder, thief +7/+11 badges, photo-finish gap,
// results podium under a medal arch with TOP 4 board).
//
// The game is the static game/ folder beside this file (game/index.html,
// plain canvas JavaScript, no network). This entrypoint hands it in the
// kit's way: copy game/ and screenshots/ to the output directory, then
// write dossier.json with the vendored library's buildDossier, byte for
// byte as the library writes it. Nothing here edits or reimplements the
// vendored file.
//
// The continuous mechanic that runs the race: drifting spills
// lantern oil in your colour (gold you, magenta Madame Vex)
// through three tiers (+9/+18/+27 km/h; tier 3 earns an
// item); the lane persists all race, riding your own oil
// boosts, rival oil drags. Oil thief: repainting a rival
// tile steals that lane stretch for +7 km/h; repaint your
// stolen gold back for +11 km/h and spin the thief. Each
// fork asks again: pay 8 coins at the toll cut to
// cut 84m and save 6 seconds — the gate's top painter
// collects a +1 dividend — or run the free alley (+6s) past
// the item boxes. Soup slicks dropped laps ago stay on the
// road and spin whoever leads into them — on the cover Vex
// is spun giant on your soup while you drift past in P1 on
// lap 3, after a 3-2-1 grid that launched all 16 in 1.9s
// and before a photo finish won by 0.01s.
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
    "LANTERN ALLEY GP: game/ + screenshots/ copied, dossier.json written.",
  );
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
