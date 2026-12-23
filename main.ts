// LANTERN ALLEY GP — pay 8 coins for the toll cut and save 6
// seconds, or run the free alley past the item boxes, while
// your drift paints a gold lantern-oil lane and your soup
// slicks wait to spin Madame Vex: 24 circuits, 8 cups, 72
// priced shortcuts, 288 corners, 16 karts, 16 items, 6 alley
// champions, 192 trophies, 3 laps. Every count is enumerated
// in game/js/track.js, karts.js and items.js and shown
// in-world (cup banners + 16-kart grid, lap-3 standings tower
// naming rival item/spin states, minimap toll chords, trophy
// arch and TOP 6 results board).
//
// The game is the static game/ folder beside this file (game/index.html,
// plain canvas JavaScript, no network). This entrypoint hands it in the
// kit's way: copy game/ and screenshots/ to the output directory, then
// write dossier.json with the vendored library's buildDossier, byte for
// byte as the library writes it. Nothing here edits or reimplements the
// vendored file.
//
// The continuous mechanic that runs the race: drifting spills
// lantern oil in your colour (gold you, magenta Madame Vex);
// the lane persists all race, riding your own oil boosts,
// rival oil drags, repainting a rival tile contests it. Each
// fork asks again: pay 8 coins at the toll cut to save 6
// seconds, or run the free alley (+6s) past the item boxes.
// Soup slicks dropped laps ago stay on the road and spin
// whoever leads into them — on the cover Vex is spun giant
// on your soup while you drift past in P1 on lap 3.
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
