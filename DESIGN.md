# FundSim Design System

Source of truth for every visual value in this repo. Never invent a color, size,
radius, or spacing value that is not in this file. If you need one that is missing,
stop and ask rather than improvising it.

Every contrast ratio below was computed (WCAG 2.x relative luminance), not estimated.

---

## Color

The palette is gold on charcoal. It is genuinely distinctive and it is not the
problem with this codebase — how it is applied is.

### Ground

| Token          | Value     | Use                        |
| -------------- | --------- | -------------------------- |
| `bg-primary`   | `#0C0D10` | page ground                |
| `bg-secondary` | `#141519` | header, raised surfaces    |
| `bg-tertiary`  | `#1B1D22` | cards                      |
| `border-color` | `#2B2D34` | hairlines — **never text** |

### Text, with measured contrast on `bg-primary` / `bg-secondary` / `bg-tertiary`

| Token            | Value     | Ratios               | Verdict                       |
| ---------------- | --------- | -------------------- | ----------------------------- |
| `text-primary`   | `#ECE9E2` | 16.03 / 15.05 /13.91 | passes everywhere             |
| `text-secondary` | `#A6A8B0` | 8.19 / 7.69 / 7.11   | passes everywhere             |
| `text-muted`     | `#7D808A` | 4.93 / 4.63 / 4.28   | **fails AA on `bg-tertiary`** |

`text-muted` on a card is 4.28:1. Do not use it for body text inside cards; use
`text-secondary` there.

### Accent — one brand color

| Token            | Value     | On `bg-primary` | Use                   |
| ---------------- | --------- | --------------- | --------------------- |
| `accent-gold`    | `#C6A14B` | 7.96            | the only brand accent |
| `accent-emerald` | `#1FA971` | 6.45            | positive values only  |
| `accent-red`     | `#E0524F` | 5.08            | negative values only  |
| `accent-amber`   | `#E8913A` | 7.90            | warning only          |
| `accent-blue`    | `#4E83D6` | 5.13            | informational only    |

The four semantic colors carry **data meaning**. They are never decorative.

### Forbidden

- Any hex not listed above.
- **Any gradient.** `Hero.tsx:257` currently ships
  `linear-gradient(135deg, #c6a14b, #c6a14b)` — a gradient from a color to itself,
  which renders as a flat fill. It is the fossil of an AI-generated two-stop gradient
  after both stops were find-and-replaced. Do not add more.
- Any purple, violet, or indigo.
- `#3A3D45` as a text color. It appears 82 times in this repo and measures
  **1.75:1** on `#0E1014` — roughly dark grey on black. It is a hairline color.

### Two naming traps in the current code

1. **`accent-indigo` is gold.** `tailwind.config.js:15` and `index.css:16` both define
   `accent-indigo: #C6A14B`. A model reading that name reasons about indigo and makes
   wrong adjacency and contrast decisions. `accent-gold` is an identical duplicate that
   already exists — prefer it, and treat `accent-indigo` as deprecated.
2. **`:root` is declared three times** in `index.css` — lines 7, 86, and 303 — and the
   third overwrites the first on two tokens:

   | Token              | line 14/15 (intended)         | line 309/310 (wins)                                        | Cost  |
   | ------------------ | ----------------------------- | ---------------------------------------------------------- | ----- |
   | `--text-secondary` | `#A6A8B0` (8.19:1)            | `rgba(255,255,255,.6)` → `#9D9E9F` (7.24:1)                | −0.95 |
   | `--text-muted`     | `#7D808A` (4.93:1, passes AA) | `rgba(255,255,255,.35)` → `#616163` (**3.14:1, fails AA**) | −1.79 |

   The token system is currently making contrast worse than hardcoding would.
   Collapse to one `:root`.

---

## Type

Three families, already chosen and worth keeping. Fraunces + Hanken Grotesk +
IBM Plex Mono is a defensible, non-obvious pairing — not a cliché.

| Role    | Family         | Use                                        |
| ------- | -------------- | ------------------------------------------ |
| Display | Fraunces       | h1 and h2 only                             |
| UI      | Hanken Grotesk | everything else                            |
| Numeric | IBM Plex Mono  | all figures, tables, currency, percentages |

### Scale — six sizes, each a bound triple

Setting a `font-size` without its paired `line-height` and `letter-spacing` is an error.
Leading tightens as size grows; tracking goes negative at display sizes.

| Size | line-height | letter-spacing |
| ---- | ----------- | -------------- |
| 12px | 1.4         | 0              |
| 14px | 1.5         | −0.011em       |
| 16px | 1.5         | −0.011em       |
| 20px | 1.33        | −0.012em       |
| 28px | 1.2         | −0.022em       |
| 40px | 1.05        | −0.022em       |

No other size exists. Nothing below 14px for body copy — the repo currently uses
`text-xs` (12px) 529 times and `fontSize: 11` 178 times, which is below every
published floor.

Tracking is only ever positive below 13px, and only for uppercase.

Numbers are right-aligned, `tabular-nums`, monospace, always.

---

## Space — 8pt, seven steps

`4 8 16 24 32 48 64`. No other value. No arbitrary Tailwind values.

Whitespace is hierarchical, not uniform. The rule that makes a layout legible
without borders:

> For any container, the gap **between** groups must be at least **2×** the largest
> gap **within** a group.

Target ratios at desktop:

| Level                    | Value    | Ratio to element gap |
| ------------------------ | -------- | -------------------- |
| Section vertical padding | 96–128px | 8–12×                |
| Gap between cards        | 24–32px  | 2–3×                 |
| Card internal padding    | 24–32px  | 2–3×                 |
| Gap inside a card        | 8–16px   | 1×                   |
| Label to its value       | 4px      | 0.5×                 |

The repo currently runs section:card:gap at roughly 2.8 : 1 : 1. When card padding
equals the gap between cards, cards stop reading as objects and the page reads as
one grey mass.

---

## Radius — two

`4px` controls, `8px` cards. Nothing else. No pills, no `rounded-2xl`.

The repo currently ships 21 distinct inline radius values plus 6 Tailwind scales.

---

## Elevation

Dark ground, so shadows are invisible. Separation comes from a 1px hairline at
`border-color`, or a one-step background lift, or more space. Reach for a border
last, not first — everything being in a box is why the page reads as a form.

---

## Motion

- Only animate `transform` and `opacity`. Never `padding`, `margin`, `height`,
  `width`, `top`, `left`.
- **Never `ease-in`** on UI. Default to `ease-out`.
- Durations: button press 100–160ms, tooltip 125–200ms, dropdown 150–250ms,
  modal or drawer 200–500ms. Everything else stays under **300ms**.
- One scroll-reveal, reused. The repo currently ships eight different y-offsets
  (8/10/12/16/20/24/30/40) across 178 `motion.div`s, which is improvisation, not a system.
- No `transition: all`. It appears 49 times and animates properties you did not intend.
- `prefers-reduced-motion: reduce` keeps opacity and color transitions, drops movement.

---

## Shape rules

These are about layout, not values, and they are where the slop actually lives.

- Data density is the point. This is a financial modelling tool, not a SaaS landing page.
- Cards only when the card **is** the interaction. No decorative card grids.
- One job per section. Each section should be a different shape built for its content,
  not the same card at three widths.
- Vary density deliberately: one dense region (a table, a spec list) against one sparse
  region (a sentence and air). Uniform density reads as generated.
- Display headline is 3–5× body size.
- No emoji. No icons in colored circles. No decorative blobs or dividers.
- **No uppercase micro-label pill.** The `rgba(accent,0.08)` fill + `rgba(accent,0.20)`
  border + `rounded-full` + ≤12px uppercase eyebrow is the single most recognizable
  AI landing-page component. This repo ships it 36 times.
- Never center running text longer than two lines.
- Prose measure stays between 45 and 75 characters.

---

## Accessibility

- Body text ≥ 4.5:1. UI components and borders ≥ 3:1.
- **Never `outline: none` without a replacement.** The repo has 42 of them and defines
  `focus-visible` in only 2 of 122 files. Keyboard focus is deleted app-wide.
  The correct ring: `outline: 2px solid var(--accent-gold); outline-offset: 2px` on
  `:focus-visible` only.
- Interactive targets ≥ 44×44px.
