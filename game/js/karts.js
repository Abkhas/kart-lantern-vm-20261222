// GHOSTLINE GP — 16 distinct named karts. Identity is
// silhouette + accessory + colour, never a numbered capsule.
// Every kart's echo keeps the same silhouette and accessory,
// rendered ghost-white — you recognise whose lap 1 it is.
(function () {
  "use strict";

  // accessory keys are drawn in render.js drawKart()
  var ROSTER = [
    { name: "YOU", driver: "You, twice", body: "#f59e0b", trim: "#78350f",
      helmet: "#fff7ed", accessory: "plume", skill: 0.92 },
    { name: "MADAME VEX", driver: "Echo Champion", body: "#db2777", trim: "#500724",
      helmet: "#fdf2f8", accessory: "crown", skill: 0.99 },
    { name: "CAPTAIN ECHO", driver: "Mirror Coast", body: "#0891b2", trim: "#164e63",
      helmet: "#ecfeff", accessory: "cap", skill: 0.95 },
    { name: "FOXGLOVE", driver: "Vale trickster", body: "#ea580c", trim: "#431407",
      helmet: "#fff7ed", accessory: "foxears", skill: 0.90 },
    { name: "SISTER COMET", driver: "Starfall", body: "#7c3aed", trim: "#2e1065",
      helmet: "#f5f3ff", accessory: "star", skill: 0.94 },
    { name: "HALO JUNE", driver: "Lantern Hollow", body: "#facc15", trim: "#713f12",
      helmet: "#fefce8", accessory: "halo", skill: 0.88 },
    { name: "MOHAWK MAX", driver: "Cinder Flats", body: "#dc2626", trim: "#450a0a",
      helmet: "#fef2f2", accessory: "mohawk", skill: 0.89 },
    { name: "OLD MAN TIDE", driver: "Saltmarsh", body: "#059669", trim: "#022c22",
      helmet: "#ecfdf5", accessory: "scarf", skill: 0.93 },
    { name: "HORNETTA", driver: "Amber Dunes", body: "#eab308", trim: "#1c1917",
      helmet: "#1c1917", accessory: "horns", skill: 0.87 },
    { name: "LEAFLET", driver: "Glasswater", body: "#16a34a", trim: "#052e16",
      helmet: "#f0fdf4", accessory: "leaf", skill: 0.86 },
    { name: "PRINCESS FROST", driver: "Glasswater", body: "#60a5fa", trim: "#172554",
      helmet: "#eff6ff", accessory: "tiara", skill: 0.95 },
    { name: "BOWTIE BOB", driver: "Echo Pier", body: "#9333ea", trim: "#3b0764",
      helmet: "#faf5ff", accessory: "bow", skill: 0.85 },
    { name: "FINN SHARK", driver: "Wakewater", body: "#0ea5e9", trim: "#082f49",
      helmet: "#f0f9ff", accessory: "fin", skill: 0.88 },
    { name: "KING AFTERGLOW", driver: "Crown Loop", body: "#b45309", trim: "#451a03",
      helmet: "#fffbeb", accessory: "crown", skill: 0.97 },
    { name: "BELLADONNA", driver: "Violet Vale", body: "#86198f", trim: "#4a044e",
      helmet: "#fdf4ff", accessory: "bell", skill: 0.90 },
    { name: "MOONPIE", driver: "Final Lap Falls", body: "#475569", trim: "#0f172a",
      helmet: "#f8fafc", accessory: "moon", skill: 0.86 }
  ];

  window.GGP_KARTS = { ROSTER: ROSTER };
})();
