---
name: fundsim-verify
description: Verify FundSim end-to-end before claiming any change is done — build, tests, and a real browser check on port 5200. Use after any code change in this repo.
---

# fundsim-verify

Run all three gates. A change is "done" only when all pass.

## 1. Build (typecheck included)

```bash
npm run build
```

`tsc -b && vite build`. Must exit 0. PWA precache warnings are normal; type errors are not.

## 2. Tests

```bash
npm run test
```

Vitest, ~349 tests across 22 files. All must pass. The `calculateIRR: 3 sign changes` stderr line in irr tests is expected noise, not a failure.

## 3. Browser (the gate people skip)

Dev server is port **5200**, not 5173. Start via the Browser pane (`preview_start` with the launch.json entry), never via raw Bash. The Vite dev plugin proxies `/api/*` so FinFox chat and `api/market.ts` work locally without `vercel dev`.

Open the actual feature that changed and interact with it — click it, read the console, screenshot proof. "Build passes" is not "feature works."

## Extra gates by area

- **Finance engines** (`src/utils/*.ts` numeric modules, `src/utils/quant/*`): dispatch the `finance-engine-reviewer` agent after any change. It BLOCKs on sign-convention/edge-case/golden-value problems.
- **Theme**: if the diff touches colors, check which branch you're on. `main` = purple `#818CF8`. Gold `rgba(198,161,75,…)` is redesign-branch only and must never reach main.
- **API endpoints** (`api/*.ts`): confirm origin-lock + rate-limit pattern matches `api/chat.ts`.
