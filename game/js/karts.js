// LANTERN ALLEY GP — 16 distinct named karts. Identity is
// SILHOUETTE (pot/tail/cape/teapot/chili/sail/sting/
// giant-lantern/fin/wing) + accessory + trait + colour + body pattern + a lit
// paper lantern on a pole, never a numbered capsule. Oil
// colour is the kart's own: gold is you, magenta is Vex.
(function () {
  "use strict";
  var ROSTER = [
    { name: "YOU", shape: "lantern-stack", trait: "drift +27", driver: "Lantern runner", body: "#f97316", trim: "#78350f", helmet: "#fff7ed", accessory: "plume", pattern: "flame", oil: "#fbbf24", skill: 0.92 },
    { name: "MADAME VEX", shape: "cape", trait: "toll keeper", driver: "Alley Champion", body: "#db2777", trim: "#500724", helmet: "#fdf2f8", accessory: "crown", pattern: "dots", oil: "#e879f9", skill: 0.99 },
    { name: "CAPTAIN MOCHI", shape: "broth-pot", trait: "soup slicks", driver: "Broth Quarter", body: "#0891b2", trim: "#164e63", helmet: "#ecfeff", accessory: "cap", pattern: "stripes", oil: "#22d3ee", skill: 0.95 },
    { name: "FOXGLOVE", shape: "fox-tail", trait: "shortcut nose", driver: "Spice trickster", body: "#ea580c", trim: "#431407", helmet: "#fff7ed", accessory: "foxears", pattern: "zigzag", oil: "#fb923c", skill: 0.90 },
    { name: "SISTER CHILI", shape: "chili", trait: "chili-oil fire", driver: "Spice Alleys", body: "#dc2626", trim: "#450a0a", helmet: "#fef2f2", accessory: "star", pattern: "flame", oil: "#f87171", skill: 0.94 },
    { name: "HALO JUNE", shape: "leaf-sail", trait: "clean line", driver: "Lantern Hollow", body: "#facc15", trim: "#713f12", helmet: "#fefce8", accessory: "halo", pattern: "dots", oil: "#fde047", skill: 0.88 },
    { name: "MOHAWK MAX", shape: "sting", trait: "drift tier 3", driver: "Chili Rows", body: "#7c3aed", trim: "#2e1065", helmet: "#f5f3ff", accessory: "mohawk", pattern: "checker", oil: "#a78bfa", skill: 0.89 },
    { name: "OLD MAN TEA", shape: "teapot", trait: "never pays toll", driver: "Tea House Row", body: "#059669", trim: "#022c22", helmet: "#ecfdf5", accessory: "scarf", pattern: "stripes", oil: "#34d399", skill: 0.93 },
    { name: "HORNETTA", shape: "sting", trait: "sting spin", driver: "Honey Stalls", body: "#eab308", trim: "#1c1917", helmet: "#1c1917", accessory: "horns", pattern: "checker", oil: "#facc15", skill: 0.87 },
    { name: "LEAFLET", shape: "leaf-sail", trait: "herb shield", driver: "Herb Market", body: "#16a34a", trim: "#052e16", helmet: "#f0fdf4", accessory: "leaf", pattern: "dots", oil: "#4ade80", skill: 0.86 },
    { name: "PRINCESS MOON", shape: "moon-wing", trait: "moon glide", driver: "Rooftop Lanes", body: "#60a5fa", trim: "#172554", helmet: "#eff6ff", accessory: "tiara", pattern: "zigzag", oil: "#93c5fd", skill: 0.95 },
    { name: "BOWTIE BOB", shape: "round-pie", trait: "coin magnet", driver: "Noodle Pier", body: "#9333ea", trim: "#3b0764", helmet: "#faf5ff", accessory: "bow", pattern: "dots", oil: "#c084fc", skill: 0.85 },
    { name: "FINN SHARK", shape: "shark-fin", trait: "tide current", driver: "Fish Market", body: "#0ea5e9", trim: "#082f49", helmet: "#f0f9ff", accessory: "fin", pattern: "stripes", oil: "#38bdf8", skill: 0.88 },
    { name: "KING LANTERN", shape: "giant-lantern", trait: "giant lantern", driver: "Crown Alley", body: "#b45309", trim: "#451a03", helmet: "#fffbeb", accessory: "crown", pattern: "flame", oil: "#f59e0b", skill: 0.97 },
    { name: "BELLADONNA", shape: "cape", trait: "market bell", driver: "Magenta Rows", body: "#86198f", trim: "#4a044e", helmet: "#fdf4ff", accessory: "bell", pattern: "zigzag", oil: "#e879f9", skill: 0.90 },
    { name: "MOONPIE", shape: "round-pie", trait: "round shield", driver: "Final Toll Falls", body: "#475569", trim: "#0f172a", helmet: "#f8fafc", accessory: "moon", pattern: "checker", oil: "#94a3b8", skill: 0.86 }
  ];
  window.GGP_KARTS = { ROSTER: ROSTER };
})();
