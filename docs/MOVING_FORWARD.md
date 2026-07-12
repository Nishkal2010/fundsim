# FundSim — Moving Forward Master Plan

_Last updated: 2026-07-11 (Fable handoff session). This is the single source of truth for "what next." Read this before re-planning anything._

## The one-sentence strategy

FundSim is a **college-application traction project, not a revenue startup**: the goal is real users and a documented traction story by application season; revenue is deferred to post-college.

## Hard rules (do not re-litigate)

1. **No LinkedIn** — for FundSim, Scouly, or Patently. Founder is in HS and won't expose the idea publicly there. Use WSO, recruiting Discords, Fishbowl, Reddit, X brand accounts, creators.
2. **No professor/faculty outreach** until further notice. College clubs ARE allowed.
3. **Theme split**: `main` (fundsimulate.com, production) is PURPLE/indigo `#818CF8`. The GOLD theme (`rgba(198,161,75,…)` accents) lives on redesign branches (`frontend-redesign`, `feat/quant-simulator`). **Never merge gold styling to main.** New features get applied additively onto main with purple styling.
4. **No auto-send, no push-to-main without explicit "ship it."** Drafts queue for founder approval.
5. Product is **free** — payments were removed deliberately.

## Current state (as of 2026-07-11)

- **Branch `feat/quant-simulator`**: Quant career track (4th track, blue `#5b9dff`) + live market data layer (`api/market.ts`, `src/lib/marketData.ts`, `MarketData/`, `QuantLiveBar`, `marketSeries` utils) + gold restyle. Build clean, 349/349 tests passing, committed through `9332c8d`. NOT pushed, NOT merged.
- **Quant/market-data ship status (updated same day)**: main already had Quant live (`quant: true` since `0e279c9`). The missing market-data layer has been ported purple-styled onto branch **`feat/quant-on-main`** (worktree `~/fundsim-quant-on-main`, commit `4973b48`, build clean, 349/349 tests, gold-grep clean, `liveData` flag dark). Remaining: founder browser QA + "ship it" → merge to main. Full detail: `docs/QUANT_TO_MAIN_PORT_PLAN.md`.
- **Roadmap**: Linear FUN-57→FUN-69 (user acquisition phase). Feature-building is DONE for now — the bottleneck is users, not product.
- **Growth assets ready** (in `docs/growth/`): marketing plan, WSO post, X thread, Discord target list, campus outreach tracker (Texas batches 1–4 done — read `campus-outreach/README.md` status log before the next batch), comms kit templates, DECA playbook.

## The 4 workstreams

### 1. Distribution (highest priority)

- Post the finished WSO post + X thread (founder sends; drafts in `docs/growth/summer-launch/`).
- Work the Discord target list — recruiting/finance servers, 2–3 per week.
- Continue campus outreach: 5 schools/week, Texas → outward. Tracker in `docs/growth/campus-outreach/`.
- DECA season prep: outreach window is Sept–Nov (see DECA playbook memory).

### 2. Product (maintenance mode)

- Ship Quant track to main (purple-styled) once founder approves.
- Fix only what telemetry says is broken — `weekly-telemetry-review` agent picks the reddest funnel metric weekly. No new tracks/features without a user signal demanding it.

### 3. Traction documentation (the actual deliverable)

- Keep `DECISION_LOG.md` and PostHog dashboards current — the college-app essay needs numbers with dates.
- Screenshot/log every usage milestone (first 10 club users, first assignment created by a teacher, etc.).

### 4. Infrastructure hygiene

- `api/chat.ts` is origin-locked, rate-limited, guardrailed (commit `631cd76`). `api/market.ts` is new — apply the same origin-lock + rate-limit pattern before shipping to prod.
- Supabase: `profiles`, `fund_models` (RLS), `deal_shares` (anon insert, 32KB cap). Any new table gets RLS from day one.

## Verification pipeline (before any "done" claim)

```bash
npm run build   # tsc -b && vite build — must be clean
npm run test    # vitest — 349+ tests, all must pass
npm run dev     # port 5200 — actually open the feature in a browser
```

Finance-engine changes (`src/utils/lbo.ts`, `irr.ts`, `jCurve.ts`, `waterfall.ts`, `fundLifecycle.ts`, `portfolio.ts`, `vcRound.ts`, `performance.ts`, `marketSizing.ts`, `quant/*`) additionally require the `finance-engine-reviewer` agent to pass.

## Standing agent system

- `.claude/agents/fundsim-*.md` — 11-agent FAMS stack; `finance-engine-reviewer` gates numeric code; `growth-loop` drafts outreach (never sends); `weekly-telemetry-review` runs Mondays.
- Multi-company heartbeat and swarm trigger phrases are documented in `~/.claude/MULTI_COMPANY_WORKFLOW.md` and `~/.claude/COMPANY_WORKFLOW.md`.
