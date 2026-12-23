// MAGNET PIER GP — latch the harbour crane, swing two-wheels-up
// over the water and cut in the green for the slingshot; cut late
// and eat the crate stack: 24 circuits, 8 cups, 72 crane swings,
// 16 karts, 16 items, 6 crane captains, 3 laps. Every count is
// enumerated in game/js/track.js, karts.js and items.js and shown
// on a screen (cup wall, grid, item strip, results).
//
// The game is the static game/ folder beside this file (game/index.html,
// plain canvas JavaScript, no network). This entrypoint hands it in the
// kit's way: copy game/ and screenshots/ to the output directory, then
// write dossier.json with the vendored library's buildDossier, byte for
// byte as the library writes it. Nothing here edits or reimplements the
// vendored file.
//
// The continuous mechanic that runs the race: gantry cranes span
// three corners of every circuit. The magnet shadow arc is painted
// on the road off the safe line; drive through it and latch, and
// the cable lifts your kart two-wheels-up while the trolley swings
// you over the water inside the corner — shorter than the grounded
// pier road where Captain Brine loses the place by geometry.
// Tension builds on the gauge painted on the crane leg. Cut in
// the green for the slingshot boost; cut late/red and overswing
// into the crate stack, spin, and lose the place. One magnet per
// crane, so the rival behind stays grounded where the item boxes
// and coins are. The leader's trolley runs slower.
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
    "MAGNET PIER GP: game/ + screenshots/ copied, dossier.json written.",
  );
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
