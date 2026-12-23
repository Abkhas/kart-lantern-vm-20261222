// LANTERN ALLEY GP — pay 8 coins for the toll-alley cut or lose 6s to
// Madame Vex on the hairpin: 16 circuits, 8 cups, 64 route lines, 48
// priced shortcuts, 192 named corners, 12 karts, 12 items, 104
// trophies, local 2P, 3 laps, 24 item boxes, 72
// coins, 36 daylight-market stalls, drift boost and comeback items.
// Every toll paid paints the gold lane and drops a persistent,
// lap-flagged soup slick that stays all race and can spin anyone.
//
// The game is the static game/ folder beside this file (game/index.html,
// plain canvas JavaScript, no network). This entrypoint hands it in the
// kit's way: copy game/ and screenshots/ to the output directory, then
// write dossier.json with the vendored library's buildDossier, byte for
// byte as the library writes it. Nothing here edits or reimplements the
// vendored file.
//
// The decision that runs the race: every lap the street forks at the
// golden toll gate. Pay 8 coins (press E to arm before the gate) and cut
// through Lantern Alley, saving about six seconds; or take the free
// hairpin around the lantern tower, lose about six seconds, and scoop
// the rich coin seam inside it to fund next lap's toll. Madame Vex, the
// fastest of the eleven AI karts, pays the toll every lap she can afford
// it, so going free is a real, visible loss against a named rival.
// Comeback items (chili boost, lantern shield, dumpling bomb, homing
// firecracker) are weighted by position, drifting charges a boost, and
// the HUD keeps the purse-versus-toll meter, standings with every kart's
// coins, held item, drift charge and minimap on screen.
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
