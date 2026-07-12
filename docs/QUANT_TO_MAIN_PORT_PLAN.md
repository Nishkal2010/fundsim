# Quant → main Port Plan (purple-styled)

> **STATUS 2026-07-11: EXECUTED.** Correction to the topology below: `main` already had Quant (`5f30bd3` → reverted `f7a8d96` → re-added `0b50ef9` → made visible `0e279c9`, flag `quant: true`). Only the **live market data layer** was missing. It has been ported onto branch **`feat/quant-on-main`** (worktree `~/fundsim-quant-on-main`): new files checked out from the feature branch, wiring diffs applied to 7 identical-base files, IBSimulator/LBOTab recolor hunks filtered out (113→4 and 48→3 hunks), `liveData` flag added dark (default false), gold grep = clean. Verified in the worktree: build clean, **349/349 tests**, committed as `4973b48`. Correction #2: `api/market.ts` was ALREADY origin-locked + rate-limited (same posture as chat.ts) — the hardening gate below is satisfied. Remaining before ship: founder browser QA on 5200 + explicit "ship it" → merge `feat/quant-on-main` into `main`. The recipe below is kept for reference.

_Goal: ship the Quant track + live market data to production without any gold styling. Grounded in actual branch topology as of 2026-07-11 — do not re-derive._

## Branch topology (verified)

- `main` ends at `f6a078a`. Branch `feat/quant-simulator` = main + 6 commits.
- **`ffd618c`** — Quant simulator (4th track). Landed BEFORE the gold recolor → its styling is main-compatible (quant accents are blue `#5b9dff` by design, app chrome untouched purple).
- **`d7efe39`** — MIXED commit: live market data feature + ~100-file gold recolor. Cannot cherry-pick whole.
- `a577c7e`, `8343f80`, `9332c8d`, `0b77d8b` — docs only, cherry-pick freely.
- Quant/market source is pure addition vs main: 27 new files, 5,546 insertions, zero conflicts expected outside shared wiring files.

## The recipe

```bash
git checkout main && git pull
git checkout -b feat/quant-on-main

# 1. Quant track, pre-gold — clean cherry-pick
git cherry-pick ffd618c

# 2. Docs commits (optional but keeps main's docs current)
git cherry-pick a577c7e 8343f80 9332c8d 0b77d8b

# 3. Market data feature WITHOUT the recolor: take only the new files from d7efe39
git checkout feat/quant-simulator -- \
  api/market.ts src/lib/marketData.ts src/components/MarketData/ \
  src/components/Quant/QuantLiveBar.tsx \
  src/utils/quant/marketSeries.ts src/utils/__tests__/quant/marketSeries.test.ts

# 4. Wiring edits (small, apply by hand — diff the branch to see them):
git diff ffd618c d7efe39 -- src/hooks/useQuantModel.ts src/components/Quant/ src/lib/flags.ts
#    Apply ONLY functional hunks; skip any hunk that changes a color literal.
```

## Color audit gate (mandatory before commit)

Gold must not leak. After step 4:

```bash
grep -rn "198, 161, 75\|198,161,75\|c6a14b\|C6A14B" src/ api/ index.html && echo "GOLD LEAK — fix before committing" || echo "clean"
```

Also eyeball `index.html`, `src/index.css`, `tailwind.config.js` — the recolor touched all three; none of them should differ from main except intentional Quant additions.

## Hardening gate (mandatory before ship)

`api/market.ts` currently has NO origin-lock or rate-limiting. Before this reaches prod, copy the exact pattern from `api/chat.ts` (origin allowlist, per-IP rate limit, input validation). An open market-data proxy will be found and farmed.

## Verify + ship

1. `/fundsim-verify` skill: build, 349+ tests, real browser on 5200 — click through all four tracks, confirm chrome is purple, Quant accents blue, live bar populates.
2. `finance-engine-reviewer` agent over `src/utils/quant/*` (it has not yet reviewed marketSeries.ts).
3. Founder reviews → explicit "ship it" → merge to main → `deploy-production.yml` takes it.

## Why not merge the branch and revert the recolor?

`d7efe39` interleaves style and feature hunks inside the same files; reverting style post-merge means hand-editing ~100 files under time pressure. Cherry-pick + file-checkout keeps every gold hunk out of main's history entirely, and `scripts/recolor.mjs` stays available on the redesign branch if the gold direction ever wins.
