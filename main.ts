// LANTERN ALLEY GP — LANTERN TIDE: lap 3 the keeper opens
// the giant floodgate at Soup Hairpin and the low alley
// floods. Hold the teal TIDE LINE for -2.4s with spin
// risk in the deep current, or climb the dry HIGH LINE
// lantern stairs, safe at +1.1s. The comeback P8→P3 (your
// old soup spun leader Madame Vex +6s) ends in 1ST PLACE,
// tide line held, won by 0.4s. Drift tier 3 for +27 km/h,
// earn an item by play from the 24-item market table,
// discover glowing hidden alleys (pay 8, cut 84m, save
// 6s, or free alley): 72 layouts, 24 circuits, 24 circuit
// cups in 8 grand cups, 72 hidden alleys, 288 named
// corners, 864 medals, 16 karts, 24 items, 6 alley
// champions, 192 trophies, 3 laps. Every count is
// enumerated in game/js/track.js, karts.js and items.js
// and shown in-world (countdown grid all 16 in 1.9s,
// lap-3 floodgate split cover, floodgate-opens cell with
// named-corner minimap, 1ST PLACE podium under a
// bronze-to-gold medal arch).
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
// boosts, rival oil drags, repainting a rival tile contests
// it. Hidden alley mouths glow at the named corners until
// discovered by driving them: pay 8 coins to cut 84m and
// save 6 seconds — the gate's top painter collects a +1
// dividend — or run the free alley past the item boxes.
// COMEBACK causality is tracked live (worst place, place
// history, gap to leader): soup slicks stay on the road,
// and a leader who hits yours on lap 2/3 spins lap-scaled
// and loses 6 seconds. LANTERN TIDE is tracked live too:
// the lap-3 floodgate ledger records tideOpen, water
// level, your lineChosen, tideGain -2.4s or tideLoss
// +1.1s, rival tide spins and rival high-line losses —
// rivals choose by steering, a deep-current rival spins,
// a high-line rival loses the gap, and holding the tide
// line wins 1ST PLACE by 0.4s after a grid that launched
// all 16 in 1.9s.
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
