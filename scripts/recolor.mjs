// One-shot palette remap: shifts FundSim from the generic blue-navy + Tailwind-indigo
// theme to a "private-banking" system — warm charcoal canvas + champagne-gold accent +
// refined emerald/red finance semantics. Colors are hardcoded inline across ~95 files,
// so a canonical hex remap is the only way to recolor cohesively in one pass.
import { readFileSync, writeFileSync, readdirSync, statSync } from "node:fs";
import { join, extname } from "node:path";

const HEX = {
  // neutrals / canvas / panels (cool blue-gray -> warm charcoal)
  "#0a0f1c": "#0c0d10", "#0a0f1e": "#0c0d10", "#0d1220": "#0e1014",
  "#0d1420": "#0e1014", "#0d1526": "#0e1014", "#0f172a": "#101216",
  "#1e293b": "#1b1d22", "#111827": "#141519", "#1f2937": "#1b1d22",
  "#374151": "#2b2d34", "#4b5563": "#3a3d45",
  "#6b7280": "#7d808a", "#9ca3af": "#a6a8b0", "#d1d5db": "#cfd1d6",
  "#f9fafb": "#ece9e2", "#f1f5f9": "#ece9e2", "#94a3b8": "#8b8e98",
  // accent indigo/violet -> champagne gold
  "#6366f1": "#c6a14b", "#818cf8": "#d9be7a", "#a5b4fc": "#e4ce97",
  "#a78bfa": "#d9be7a", "#8b5cf6": "#c6a14b", "#8900ff": "#c6a14b",
  // blues (mute slightly, keep as secondary chart hue)
  "#2563eb": "#3e6dc4", "#3b82f6": "#4e83d6", "#60a5fa": "#7fa8de", "#1d4ed8": "#2f57a8",
  // emerald (finance positive)
  "#10b981": "#1fa971", "#34d399": "#4bcb98", "#22c55e": "#3cb371",
  "#6ee7b7": "#9be0c2", "#4ade80": "#5fd08c", "#065f46": "#0b4d3a",
  // red (finance negative)
  "#ef4444": "#e0524f", "#f87171": "#ec7e7b",
  // amber/gold semantics (push warm-orange so distinct from primary champagne)
  "#f59e0b": "#e8913a", "#fbbf24": "#e6b84e", "#fcd34d": "#eec96a",
  "#f97316": "#df7a36", "#d4af37": "#c6a14b",
};

const RGBA = [
  [/99,\s*102,\s*241/g, "198, 161, 75"],   // indigo glow -> gold
  [/129,\s*140,\s*248/g, "217, 190, 122"], // indigo-light glow -> gold-light
  [/16,\s*185,\s*129/g, "31, 169, 113"],   // emerald glow
  [/239,\s*68,\s*68/g, "224, 82, 79"],     // red glow
];

const exts = new Set([".tsx", ".ts", ".css", ".html", ".js"]);
const roots = ["src", "index.html"];
let files = 0, edits = 0;

function walk(p) {
  const s = statSync(p);
  if (s.isDirectory()) {
    if (p.includes("node_modules") || p.endsWith("/test")) return;
    for (const f of readdirSync(p)) walk(join(p, f));
    return;
  }
  if (!exts.has(extname(p))) return;
  let txt = readFileSync(p, "utf8");
  const before = txt;
  for (const [oldHex, newHex] of Object.entries(HEX)) {
    txt = txt.replace(new RegExp(oldHex, "gi"), newHex);
  }
  for (const [re, rep] of RGBA) txt = txt.replace(re, rep);
  if (txt !== before) { writeFileSync(p, txt); edits++; }
  files++;
}

for (const r of roots) walk(r);
console.log(`scanned ${files} files, recolored ${edits}`);
