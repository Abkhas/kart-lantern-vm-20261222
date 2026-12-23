// LANTERN ALLEY GP — 16 distinct named karts, BRIGHT.
// Identity is silhouette + hat/accessory + saturated body
// colour + contrasting trim + pattern, readable at sheet
// size: you are red/gold with a blue plume, Vex pink/
// purple with a crown, Mochi teal/cyan with a cap, Chili
// scarlet/orange, Leaflet lime/green, Mohawk violet.
// No dark trims, no identical blobs, no numbered capsules.
(function () {
  "use strict";
  var ROSTER = [
    { name: "YOU", driver: "Lantern runner", body: "#ef4444", trim: "#fbbf24", helmet: "#fbbf24", accessory: "plume", pattern: "dots", oil: "#fbbf24", skill: 0.92 },
    { name: "MADAME VEX", driver: "Alley Champion", body: "#ec4899", trim: "#a855f7", helmet: "#fdf2f8", accessory: "crown", pattern: "dots", oil: "#e879f9", skill: 0.99 },
    { name: "CAPTAIN MOCHI", driver: "Broth Quarter", body: "#14b8a6", trim: "#22d3ee", helmet: "#ecfeff", accessory: "cap", pattern: "stripes", oil: "#22d3ee", skill: 0.95 },
    { name: "FOXGLOVE", driver: "Spice trickster", body: "#fb923c", trim: "#fde68a", helmet: "#fff7ed", accessory: "foxears", pattern: "zigzag", oil: "#fb923c", skill: 0.90 },
    { name: "SISTER CHILI", driver: "Spice Alleys", body: "#dc2626", trim: "#fb923c", helmet: "#fef2f2", accessory: "star", pattern: "flame", oil: "#f87171", skill: 0.94 },
    { name: "HALO JUNE", driver: "Lantern Hollow", body: "#facc15", trim: "#38bdf8", helmet: "#fefce8", accessory: "halo", pattern: "dots", oil: "#fde047", skill: 0.88 },
    { name: "MOHAWK MAX", driver: "Chili Rows", body: "#8b5cf6", trim: "#f472b6", helmet: "#f5f3ff", accessory: "mohawk", pattern: "checker", oil: "#a78bfa", skill: 0.89 },
    { name: "OLD MAN TEA", driver: "Tea House Row", body: "#10b981", trim: "#fde68a", helmet: "#ecfdf5", accessory: "scarf", pattern: "stripes", oil: "#34d399", skill: 0.93 },
    { name: "HORNETTA", driver: "Honey Stalls", body: "#eab308", trim: "#292524", helmet: "#fef9c3", accessory: "horns", pattern: "checker", oil: "#facc15", skill: 0.87 },
    { name: "LEAFLET", driver: "Herb Market", body: "#84cc16", trim: "#16a34a", helmet: "#f7fee7", accessory: "leaf", pattern: "dots", oil: "#a3e635", skill: 0.86 },
    { name: "PRINCESS MOON", driver: "Rooftop Lanes", body: "#60a5fa", trim: "#e0e7ff", helmet: "#eff6ff", accessory: "tiara", pattern: "zigzag", oil: "#93c5fd", skill: 0.95 },
    { name: "BOWTIE BOB", driver: "Noodle Pier", body: "#c026d3", trim: "#f0abfc", helmet: "#fdf4ff", accessory: "bow", pattern: "dots", oil: "#e879f9", skill: 0.85 },
    { name: "FINN SHARK", driver: "Fish Market", body: "#0ea5e9", trim: "#bae6fd", helmet: "#f0f9ff", accessory: "fin", pattern: "stripes", oil: "#38bdf8", skill: 0.88 },
    { name: "KING LANTERN", driver: "Crown Alley", body: "#f59e0b", trim: "#ef4444", helmet: "#fffbeb", accessory: "crown", pattern: "flame", oil: "#f59e0b", skill: 0.97 },
    { name: "BELLADONNA", driver: "Magenta Rows", body: "#d946ef", trim: "#facc15", helmet: "#fdf4ff", accessory: "bell", pattern: "zigzag", oil: "#e879f9", skill: 0.90 },
    { name: "MOONPIE", driver: "Final Toll Falls", body: "#38bdf8", trim: "#fde68a", helmet: "#f8fafc", accessory: "moon", pattern: "checker", oil: "#7dd3fc", skill: 0.86 }
  ];
  window.GGP_KARTS = { ROSTER: ROSTER };
})();
