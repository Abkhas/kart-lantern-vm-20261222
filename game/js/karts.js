// LANTERN ALLEY GP — 16 distinct named karts. Identity is
// silhouette + accessory + colour + body pattern + a lit
// paper lantern on a pole, never a numbered capsule. Oil
// colour is the kart's own: gold is you, magenta is Vex.
(function () {
  "use strict";
  var ROSTER = [
    { name: "YOU", driver: "Lantern runner", body: "#f59e0b", trim: "#78350f", helmet: "#fff7ed", accessory: "plume", pattern: "flame", oil: "#fbbf24", skill: 0.92 },
    { name: "MADAME VEX", driver: "Alley Champion", body: "#db2777", trim: "#500724", helmet: "#fdf2f8", accessory: "crown", pattern: "dots", oil: "#e879f9", skill: 0.99 },
    { name: "CAPTAIN MOCHI", driver: "Broth Quarter", body: "#0891b2", trim: "#164e63", helmet: "#ecfeff", accessory: "cap", pattern: "stripes", oil: "#22d3ee", skill: 0.95 },
    { name: "FOXGLOVE", driver: "Spice trickster", body: "#ea580c", trim: "#431407", helmet: "#fff7ed", accessory: "foxears", pattern: "zigzag", oil: "#fb923c", skill: 0.90 },
    { name: "SISTER CHILI", driver: "Spice Alleys", body: "#dc2626", trim: "#450a0a", helmet: "#fef2f2", accessory: "star", pattern: "flame", oil: "#f87171", skill: 0.94 },
    { name: "HALO JUNE", driver: "Lantern Hollow", body: "#facc15", trim: "#713f12", helmet: "#fefce8", accessory: "halo", pattern: "dots", oil: "#fde047", skill: 0.88 },
    { name: "MOHAWK MAX", driver: "Chili Rows", body: "#7c3aed", trim: "#2e1065", helmet: "#f5f3ff", accessory: "mohawk", pattern: "checker", oil: "#a78bfa", skill: 0.89 },
    { name: "OLD MAN TEA", driver: "Tea House Row", body: "#059669", trim: "#022c22", helmet: "#ecfdf5", accessory: "scarf", pattern: "stripes", oil: "#34d399", skill: 0.93 },
    { name: "HORNETTA", driver: "Honey Stalls", body: "#eab308", trim: "#1c1917", helmet: "#1c1917", accessory: "horns", pattern: "checker", oil: "#facc15", skill: 0.87 },
    { name: "LEAFLET", driver: "Herb Market", body: "#16a34a", trim: "#052e16", helmet: "#f0fdf4", accessory: "leaf", pattern: "dots", oil: "#4ade80", skill: 0.86 },
    { name: "PRINCESS MOON", driver: "Rooftop Lanes", body: "#60a5fa", trim: "#172554", helmet: "#eff6ff", accessory: "tiara", pattern: "zigzag", oil: "#93c5fd", skill: 0.95 },
    { name: "BOWTIE BOB", driver: "Noodle Pier", body: "#9333ea", trim: "#3b0764", helmet: "#faf5ff", accessory: "bow", pattern: "dots", oil: "#c084fc", skill: 0.85 },
    { name: "FINN SHARK", driver: "Fish Market", body: "#0ea5e9", trim: "#082f49", helmet: "#f0f9ff", accessory: "fin", pattern: "stripes", oil: "#38bdf8", skill: 0.88 },
    { name: "KING LANTERN", driver: "Crown Alley", body: "#b45309", trim: "#451a03", helmet: "#fffbeb", accessory: "crown", pattern: "flame", oil: "#f59e0b", skill: 0.97 },
    { name: "BELLADONNA", driver: "Magenta Rows", body: "#86198f", trim: "#4a044e", helmet: "#fdf4ff", accessory: "bell", pattern: "zigzag", oil: "#e879f9", skill: 0.90 },
    { name: "MOONPIE", driver: "Final Toll Falls", body: "#475569", trim: "#0f172a", helmet: "#f8fafc", accessory: "moon", pattern: "checker", oil: "#94a3b8", skill: 0.86 }
  ];
  window.GGP_KARTS = { ROSTER: ROSTER };
})();
