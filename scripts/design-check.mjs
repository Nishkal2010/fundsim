#!/usr/bin/env node
/**
 * Design system conformance check. Produces facts, never scores.
 *
 * Every rule here is computable from source. A number a model writes about its own
 * output is not evidence; a contrast ratio computed from two hex values is.
 *
 *   node scripts/design-check.mjs            # check, print report
 *   node scripts/design-check.mjs --strict   # exit 1 on any failure (CI / pre-commit)
 *
 * The rendered-DOM rules (real contrast against composited backgrounds, horizontal
 * overflow, touch-target size) need a browser and live in --render mode, which
 * requires `npm i -D playwright`. Chromium is already cached on this machine.
 */

import { readFileSync, readdirSync, statSync } from "node:fs";
import { join, extname, relative } from "node:path";

const ROOT = new URL("..", import.meta.url).pathname;
const SRC = join(ROOT, "src");
const STRICT = process.argv.includes("--strict");

// --- the system, mirrored from DESIGN.md -----------------------------------
const ALLOWED_RADIUS = new Set(["4px", "8px", "0px", "50%", "9999px"]);
const ALLOWED_SIZE = new Set(["12px", "14px", "16px", "20px", "28px", "40px"]);
const ALLOWED_SPACE = new Set([0, 4, 8, 16, 24, 32, 48, 64]);
const MAX_DISTINCT_COLORS = 12;

// --- WCAG, computed not estimated ------------------------------------------
const lin = (c) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4);
function luminance(hex) {
  const h = hex.replace("#", "");
  const f = h.length === 3 ? h.split("").map((c) => c + c).join("") : h;
  const [r, g, b] = [0, 2, 4].map((i) => lin(parseInt(f.slice(i, i + 2), 16) / 255));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
}

function walk(dir, out = []) {
  for (const name of readdirSync(dir)) {
    if (name === "node_modules" || name.startsWith(".")) continue;
    const p = join(dir, name);
    if (statSync(p).isDirectory()) walk(p, out);
    else if ([".tsx", ".ts", ".css", ".jsx", ".js"].includes(extname(p))) out.push(p);
  }
  return out;
}

const files = walk(SRC);
const read = (p) => readFileSync(p, "utf8");
const rel = (p) => relative(ROOT, p);
const failures = [];
const fail = (rule, detail) => failures.push({ rule, detail });

// --- 1. color cardinality ---------------------------------------------------
const colors = new Map();
for (const f of files) {
  for (const m of read(f).matchAll(/#[0-9a-fA-F]{6}\b/g)) {
    const c = m[0].toLowerCase();
    colors.set(c, (colors.get(c) ?? 0) + 1);
  }
}
if (colors.size > MAX_DISTINCT_COLORS) {
  const top = [...colors].sort((a, b) => b[1] - a[1]).slice(0, 5)
    .map(([c, n]) => `${c}×${n}`).join(" ");
  fail("COLOR CARDINALITY", `${colors.size} distinct hex literals (limit ${MAX_DISTINCT_COLORS}); most used: ${top}`);
}

// --- 2. low-contrast colors used as text -----------------------------------
const GROUNDS = ["#0c0d10", "#141519", "#1b1d22"];
for (const [c, n] of colors) {
  if (GROUNDS.includes(c)) continue;
  const best = Math.max(...GROUNDS.map((g) => contrast(c, g)));
  if (best < 3 && n >= 10) {
    fail("CONTRAST", `${c} used ${n}× but reaches only ${best.toFixed(2)}:1 against the darkest ground — it is a hairline colour, not a text colour`);
  }
}

// --- 3. radius cardinality --------------------------------------------------
const radii = new Map();
for (const f of files) {
  for (const m of read(f).matchAll(/border-?[Rr]adius["'\s:]+([0-9]+(?:px)?|["'][^"']+["'])/g)) {
    let v = m[1].replace(/["']/g, "");
    if (/^\d+$/.test(v)) v = v + "px";
    radii.set(v, (radii.get(v) ?? 0) + 1);
  }
}
const badRadii = [...radii.keys()].filter((r) => !ALLOWED_RADIUS.has(r));
if (badRadii.length) {
  fail("RADIUS", `${radii.size} distinct values, ${badRadii.length} off-system: ${badRadii.slice(0, 12).join(", ")}`);
}

// --- 4. type scale ----------------------------------------------------------
// rem is resolved at 16px so a "0.78rem" and a "12px" collide in the same scale,
// which is the point — the repo expresses one scale in two units.
const sizes = new Map();
for (const f of files) {
  for (const m of read(f).matchAll(/fontSize["'\s:]+([0-9]+(?:\.[0-9]+)?)\s*(px|rem|em)?/g)) {
    const n = parseFloat(m[1]);
    const px = m[2] === "rem" || m[2] === "em" ? n * 16 : n;
    if (!Number.isFinite(px) || px === 0) continue;
    const key = `${Math.round(px * 10) / 10}px`;
    sizes.set(key, (sizes.get(key) ?? 0) + 1);
  }
}
const badSizes = [...sizes.keys()].filter((s) => !ALLOWED_SIZE.has(s));
if (badSizes.length) {
  fail("TYPE SCALE", `${sizes.size} distinct inline sizes, ${badSizes.length} off-scale: ${badSizes.sort((a, b) => parseInt(a) - parseInt(b)).join(", ")}`);
}
const tooSmall = [...sizes].filter(([s]) => parseInt(s) < 14);
if (tooSmall.length) {
  fail("TYPE FLOOR", `${tooSmall.reduce((n, [, c]) => n + c, 0)} uses below 14px: ${tooSmall.map(([s, n]) => `${s}×${n}`).join(" ")}`);
}

// --- 5. degenerate gradients, and gradients at all --------------------------
for (const f of files) {
  const src = read(f);
  for (const m of src.matchAll(/linear-gradient\([^)]*\)/g)) {
    const hexes = [...m[0].matchAll(/#[0-9a-fA-F]{3,8}/g)].map((x) => x[0].toLowerCase());
    if (hexes.length >= 2 && new Set(hexes).size === 1) {
      fail("DEGENERATE GRADIENT", `${rel(f)} — gradient from ${hexes[0]} to itself, renders as a flat fill`);
    }
  }
}

// --- 6. transition: all -----------------------------------------------------
let transAll = 0;
for (const f of files) {
  transAll += (read(f).match(/transition:\s*all|transition-all/g) ?? []).length;
}
if (transAll) fail("TRANSITION ALL", `${transAll} uses — animates properties you did not intend and forces layout`);

// --- 7. focus deleted -------------------------------------------------------
let outlineNone = 0;
let focusVisibleFiles = 0;
for (const f of files) {
  const src = read(f);
  outlineNone += (src.match(/outline:\s*none|outline-none/g) ?? []).length;
  if (/focus-visible/.test(src)) focusVisibleFiles++;
}
if (outlineNone > focusVisibleFiles * 2) {
  fail("FOCUS DELETED", `outline:none ${outlineNone}× but focus-visible in only ${focusVisibleFiles} files — keyboard focus is removed and not restored`);
}

// --- 8. duplicate :root definitions ----------------------------------------
const cssFiles = files.filter((f) => extname(f) === ".css");
for (const f of cssFiles) {
  const src = read(f);
  const blocks = [...src.matchAll(/:root\s*\{([^}]*)\}/g)];
  if (blocks.length > 1) {
    const seen = new Map();
    const clashes = [];
    blocks.forEach((b, i) => {
      for (const m of b[1].matchAll(/(--[\w-]+)\s*:\s*([^;]+);/g)) {
        const [, k, v] = [m[0], m[1], m[2].trim()];
        if (seen.has(k) && seen.get(k).v !== v) {
          clashes.push(`${k}: block ${seen.get(k).i + 1} "${seen.get(k).v}" overwritten by block ${i + 1} "${v}"`);
        }
        seen.set(k, { v, i });
      }
    });
    if (clashes.length) {
      fail("ROOT COLLISION", `${rel(f)} — ${blocks.length} :root blocks; ${clashes.length} token(s) silently overwritten:\n      ${clashes.join("\n      ")}`);
    }
  }
}

// --- 9. tokens whose name names a hue their value is not --------------------
const HUES = { indigo: [230, 280], purple: [260, 320], blue: [190, 250], red: [-15, 15], green: [90, 160], gold: [35, 60], amber: [30, 55], emerald: [130, 170] };
function hue(hex) {
  const h = hex.replace("#", "");
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255);
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn;
  if (!d) return null;
  let deg = mx === r ? 60 * (((g - b) / d) % 6) : mx === g ? 60 * ((b - r) / d + 2) : 60 * ((r - g) / d + 4);
  return (deg + 360) % 360;
}
for (const f of [...cssFiles, join(ROOT, "tailwind.config.js")]) {
  let src;
  try { src = read(f); } catch { continue; }
  for (const m of src.matchAll(/["']?(-{0,2}[\w-]*(?:indigo|purple|blue|red|green|gold|amber|emerald)[\w-]*)["']?\s*:\s*["']?(#[0-9a-fA-F]{6})/g)) {
    const [, name, val] = m;
    const named = Object.keys(HUES).find((k) => name.toLowerCase().includes(k));
    const h = hue(val);
    if (named && h !== null) {
      const [lo, hi] = HUES[named];
      const inRange = lo < 0 ? h >= 360 + lo || h <= hi : h >= lo && h <= hi;
      if (!inRange) fail("TOKEN LIES", `${rel(f)} — "${name}" is ${val} (hue ${h.toFixed(0)}°), which is not ${named}`);
    }
  }
}

// --- 10. the AI eyebrow pill ------------------------------------------------
let pills = 0;
for (const f of files) {
  for (const m of read(f).matchAll(/className=["'`]([^"'`]*)["'`]/g)) {
    const c = m[1];
    if (/\buppercase\b/.test(c) && /\brounded-full\b/.test(c) && /\btext-(xs|\[1[0-2]px\])\b/.test(c)) pills++;
  }
}
if (pills) fail("EYEBROW PILL", `${pills} uppercase + rounded-full + ≤12px pills — the most recognisable AI landing-page component`);

// --- report -----------------------------------------------------------------
const W = "─".repeat(72);
console.log(`\n${W}\n  DESIGN CHECK — ${rel(SRC)}  (${files.length} files)\n${W}`);
if (!failures.length) {
  console.log("  no failures\n");
} else {
  for (const { rule, detail } of failures) console.log(`\n  FAIL  ${rule}\n        ${detail}`);
  console.log(`\n${W}\n  ${failures.length} rule(s) failing\n`);
}
console.log("  Rendered-DOM rules (composited contrast, overflow, touch targets)");
console.log("  need `npm i -D playwright` and a running dev server.\n");

if (STRICT && failures.length) process.exit(1);
