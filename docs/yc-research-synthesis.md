# WINNER

## Superday — AI mock-superday examiner + verifiable Deal-Ready Score

**One-liner:** An AI that runs you through a real IB/PE superday — a timed mini-CIM, an in-browser model build, then a managing-director cross-examination on your assumptions — and outputs a graded, shareable "Deal-Ready Score."

This wins on the metric that actually matters for *this* founder: **the shortest credible path from zero to real users and revenue, built on an asset he already owns.** The three "Underwrite" buy-side ideas scored marginally higher on raw judge averages (7.5 vs 7.33), but every one of them carries a fatal sequencing dependency the judges undersold: they require **sample CIMs and design-partner searchers the founder cannot obtain cold**, and they ask a stranger making a $1-5M decision to trust an anonymous high-schooler's extraction of someone else's confidential financials. Underwrite's traction loop starts from a cold population the founder has zero existing relationship with. Superday's traction loop starts from **the exact users FundSim already has and the exact channels (WSO, finance-club Discords, DECA, campus-outreach pipeline) he already operates.** For a founder whose entire YC case is "fast real usage now," starting warm beats starting marginally-better-but-cold. That is the deciding factor.

**Why-now (sharpened to dodge the judges' one real critique).** The judges flagged that "voice MD interviewer" is the riskiest part to ship. So I'm cutting it from v1 and reframing the why-now around what's actually defensible: *AI has commoditized building a model, which means the scarce, examinable skill is now defending and auditing one under pressure.* Flashcard incumbents (Superday AI, AskStanley, Pretus, Cook'd) quiz vocabulary; none can put you in a model and interrogate your assumptions, because none has a deal engine. FundSim does. v1 ships the interrogation as **adaptive text chat** (the same Anthropic endpoint pattern he already runs in `api/chat.ts`), and voice becomes a v2 upgrade once the loop converts. This removes the only execution risk the judges named while keeping the entire moat.

**Market & wedge.** 300-500K US finance-recruiting students/year, plus MBA and international candidates, with proven willingness-to-pay ($20-49/mo on AI prep tools, $5K on Wall Street Prep). The wedge is one ruthless flow: AI hands you a timed mini-CIM → you build/adjust an LBO in the browser (FundSim's `lbo.ts` engine, already test-covered) → the AI grills you on your numbers and flags weak assumptions → you get a brutal scored debrief and a **public, shareable percentile scorecard.** The scorecard is the growth loop: percentile-flexing is native behavior in exactly the status-driven communities he reaches.

**Founder fit.** Best of any idea on the board. He IS the demographic, he already has the users, ~60% of the product (deal engine, DefenseGate mechanic, FinFox roleplay/grading on `api/chat.ts`) is already built and verified in his repo, and there is zero regulatory surface — no licenses, no money movement, no confidential third-party documents, no identity exposure required.

**YC narrative.** It writes itself: "High-school founder built a finance simulator, got real users, and they asked to *prove their skill* with it — so I built the LeetCode for high finance." HackerRank/CodeSignal is an instantly legible analog, the why-now is sharp, and the expansion path is the venture-scale prize: once enough candidates carry a Deal-Ready Score, **boutique banks, search funds, and finance clubs pay to screen with it** — flipping a prosumer tool into two-sided recruiting infrastructure with a proprietary skill-data moat no flashcard app can replicate. (This is also exactly DealBench, the #2 idea — meaning the winner has its B2B expansion already validated as a standalone-fundable idea.)

**Realistic 90-day path to traction.**
- **Days 1-10:** Ship v1 — one timed mock-superday flow (mini-CIM → in-browser LBO build → text-based assumption grilling → scored debrief → shareable scorecard) on the FundSim stack. Launch as a standalone site.
- **Days 10-30:** Seed from owned channels — post the shareable scorecard in WSO, 3-4 finance-club Discords, finance Twitter; DM existing FundSim users. Target: first 100 users and first 10 paying ($99 season pass / $25/mo).
- **Days 30-60:** Instrument the funnel, tighten grading rubrics from real attempts, add the second deal type (DCF/3-statement). Push the scorecard loop — every share is a free acquisition. Target: $1k MRR (~40 subs).
- **Days 60-90:** Land 2-3 finance clubs running it as analyst-selection / mock-interview night (cohort license $300-2K), proving the B2B expansion. This is the slide that makes the YC application a two-sided story, not a prep app.

# RUNNERS-UP

**#2 — DealBench (simulation-based screening for clubs and boutique firms).** The employer/org side of the same engine: clubs, MSF programs, and boutique firms administer standardized AI-graded deal sims to rank candidates — a finance-native HackerRank. It's not separately #1 only because the org-side cold-start (score legitimacy) is solved precisely by Superday running first and seeding the candidate base. Treat it as Superday's Act II, not a competing bet. Same engine, same buyer list he already has (VP-of-Education playbook, DECA, campus tracker), zero new tech.

**#3 — Underwrite (AI buy-side analyst for SMB acquirers/searchers).** Highest raw judge score and the biggest standalone market ($700B/yr SMB transitions, searchers with real budgets who buy tools). The LBO/debt-schedule reuse is real and the per-deal $99 pricing is a clean YC traction proof. It ranks third here only because its cold-start is genuinely harder for this specific founder: he has no existing relationship with searchers, needs sample CIMs he can't easily source, and the trust ask is steeper. It's the strongest "if Superday's market feels too small for YC" pivot — and a natural second product once he wants a bigger TAM story.

# RISKS

1. **Grading credibility — a wrong or unfair score kills trust instantly.** *Mitigation:* Make the deterministic model math (built on the existing, test-covered `lbo.ts`) the backbone of the score, and confine the LLM to rubric-scoring the *defense* of assumptions, not arithmetic. Show the rubric and the "why" behind every deduction. Deterministic-where-possible, LLM-where-judgment is the same architecture finance audiences already reward.

2. **"It's just a prep app, not a venture company" (the TAM objection a YC partner will raise).** *Mitigation:* Lead the narrative with the two-sided endgame — the Deal-Ready Score as recruiting infrastructure (DealBench). Ship the candidate side first for traction, but pitch the proprietary skill-dataset and employer-side screening as the moat and the scale story from day one.

3. **Seasonality — recruiting spikes then craters.** *Mitigation:* Price a $99 season pass to capture intent at the spike, but anchor retention with the club/cohort B2B motion (annual habit, not one-off) and the fact that summer-internship recruiting now runs nearly year-round. Use off-season to land org pilots.

4. **Thin-wrapper perception / fast-following incumbents.** *Mitigation:* The in-browser model-build + assumption-defense loop is the moat — it requires a real deal engine the flashcard incumbents don't have and can't copy in weeks. Keep the deterministic engine and the proprietary attempt-data flywheel as the defensible core; never let it become "ChatGPT quizzes you."

5. **Founder can't single-handedly validate every grading edge case (he's strong but young, and finance rubrics are nuanced).** *Mitigation:* Co-design rubrics with 5-10 real users from his existing FundSim base and one or two finance-club VPs in week one; treat early scores as calibration data, show confidence transparently, and let the community correct the rubric — turning the validation gap into an engagement loop.

# MASTER BUILD PROMPT

```text
Build "Superday" — a web app that runs a finance student through a realistic
investment-banking / private-equity "superday" exam and outputs a graded,
shareable "Deal-Ready Score." Think LeetCode/HackerRank, but for finance
modeling and deal judgment instead of coding. You know NOTHING about prior
context; everything you need is here.

## WHO IT'S FOR
US college + MBA students recruiting for IB/PE/equity-research roles. They are
anxious, deadline-driven, and already pay $20-49/mo for prep tools and up to
$5K for Wall Street Prep. The product must FEEL like elite Wall Street software:
serious, fast, intimidatingly polished — never cute, never generic.

## THE CORE INSIGHT (build around this)
AI has made BUILDING a model trivial. The scarce, testable skill now is
DEFENDING and AUDITING a model under pressure. Competing tools are flashcard
quizzers — they test vocabulary. Superday is different: the user builds/adjusts
a real model in the browser, then an AI managing director interrogates their
assumptions and grades the defense. That interrogation loop is the whole moat.

## STACK (match exactly — this is a proven, deployable setup)
- React 19 + Vite + TypeScript, Tailwind CSS v3.
- recharts for charts, framer-motion for animation, lucide-react for icons.
- Supabase for auth (email magic-link) + Postgres. Tables RLS'd to auth.uid().
- Deploy target: Vercel. Dev server on port 5200.
- ONE Anthropic-backed serverless endpoint at /api/chat.ts (Vercel function,
  classic (req, res) handler). It reads ANTHROPIC_API_KEY from a non-VITE env
  var (server-only). Origin-lock it, rate-limit per IP, validate every input
  against a strict allowlist (mode must be one of a fixed Set; reject anything
  else). NEVER expose the key to the client; the client only ever POSTs to
  /api/chat. Add a Vite dev plugin that proxies /api/* to the function so it
  works on localhost:5200 without vercel dev.

## DETERMINISTIC FINANCE ENGINE (build real, do NOT mock)
Write a pure-TypeScript module src/engine/lbo.ts that computes a leveraged
buyout: given entry EBITDA, entry multiple, debt/equity split, a debt schedule
(interest rate, mandatory amortization, cash sweep), revenue/margin growth
assumptions, and exit multiple/year → it returns the full sources & uses, an
annual debt paydown schedule, exit equity value, MOIC, and IRR. Also write
src/engine/dcf.ts (unlevered FCF projection → WACC discount → enterprise value,
implied share price) for the second deal type. These MUST be deterministic and
unit-tested with vitest (src/engine/lbo.test.ts, dcf.test.ts) — the score's
credibility depends on the math being provably correct. The LLM never does
arithmetic; it only judges JUDGMENT.

## PAGES & FLOWS (v1, shippable in days)
1. Landing page (/) — hero, the pitch, a "Start a Superday" CTA, a live sample
   scorecard, social proof placeholder, FAQ, footer. SEO-optimized.
2. Auth — Supabase email magic-link. Gate saving scores behind login, but let a
   user RUN one full superday anonymously (capture email at the scorecard).
3. The Superday exam (/superday) — a timed, multi-stage flow:
   a. BRIEF: AI presents a 1-page mini-CIM for a fictional company (name, sector,
      financials, a few qualitative notes). For v1, ship 5 hand-authored mini-CIMs
      as JSON in src/data/scenarios/ (do NOT generate at runtime — authored
      scenarios are higher quality and free). A countdown timer runs.
   b. BUILD: an in-browser model workspace. The user inputs the key assumptions
      (entry multiple, leverage, growth, margins, exit) into clean numeric fields;
      the deterministic engine computes MOIC/IRR live and renders a debt-paydown
      chart (recharts) and a returns summary. This is the heart of the product —
      make it feel like a real model, tight and responsive.
   c. DEFENSE: an AI managing-director chat. It asks 4-6 adaptive, pointed
      questions about the user's specific numbers ("You assumed a 6x exit on a 5x
      entry — defend the multiple expansion." "Your leverage implies a 6.5x debt/
      EBITDA — is that financeable in this sector?"). It reacts to their actual
      inputs and their answers. Text-based in v1 (voice is a later upgrade).
   d. DEBRIEF: a scored scorecard. Overall Deal-Ready Score (0-100) + a
      percentile, plus per-dimension breakdown (Model Accuracy [deterministic,
      from engine outputs vs. a reasonable band], Assumption Quality, Defense
      Under Pressure, Communication). Show specific, brutal-but-fair feedback per
      dimension with the reasoning. Include a "Share your scorecard" button that
      generates a clean public image/URL.
4. Public scorecard (/score/:id) — a shareable, beautiful, OG-image-friendly
   page showing the score, percentile, and dimension bars. This is the growth
   loop — it must look screenshot-worthy in a Discord/Twitter feed.
5. Dashboard (/me) — past attempts, best score, retry CTA, season-pass upsell.

## WHAT /api/chat.ts DOES (the only LLM surface)
A single endpoint with a small fixed set of modes (allowlisted):
- mode "interrogate": input = the scenario + the user's model inputs + computed
  engine outputs + conversation so far → returns the MD's next question (short,
  pointed, reactive). Bounded max_tokens (~200).
- mode "grade": input = the full transcript + model inputs + engine outputs →
  returns STRICT JSON: { overall, percentile, dimensions:[{name,score,feedback}],
  summary }. Server prompt enforces the rubric and the JSON schema; reject/repair
  malformed output. Bounded max_tokens (~700).
The server builds the system prompt from the validated scenario+screen; the
client may NOT inject arbitrary system prompts. Deterministic engine outputs are
passed IN so the model grades judgment, not arithmetic.

## WHAT TO MOCK VS BUILD REAL
- BUILD REAL: the LBO + DCF engines (with tests), the timed exam flow, the model
  workspace + live charts, the /api/chat endpoint with both modes, Supabase auth,
  saving + retrieving scores, the public shareable scorecard, the landing page.
- MOCK / DEFER: voice interviewer (text only in v1); percentile is computed from
  a seeded baseline distribution in code until real attempt data accrues (label
  it honestly); employer/club B2B dashboard (later); payments (build the upsell UI
  and gate, but Stripe wiring can be a stub for v1).

## DESIGN DIRECTION (premium finance-grade — NO AI SLOP)
EXPLICITLY FORBIDDEN: purple/indigo gradients, glassmorphism, emoji in UI,
rounded-everything bubbly cards, generic "AI startup" pastel look, Inter-on-white
blandness, center-everything marketing-template layouts.
DO THIS INSTEAD:
- Palette: near-black ink (#0A0B0D) on warm off-white (#FAFAF7), with a single
  restrained accent — deep finance green (#0B6E4F) OR oxblood (#7A1F2B). One
  accent only. Generous use of hairline rules (1px, low-opacity borders) like a
  Bloomberg terminal or a printed pitchbook.
- Type: a serif display for headlines and big numbers (e.g. "Fraunces" or
  "Newsreader" or "Source Serif 4") paired with a precise grotesque/mono for
  data and UI (e.g. "Geist", "IBM Plex Sans" + "IBM Plex Mono" for figures).
  Tabular-nums on every financial figure. Numbers should feel typeset, not typed.
- Layout: dense, gridded, data-room aesthetic. Left-aligned. Tables with real
  rules. Tight vertical rhythm. The scorecard should look like a graded exam from
  a top bank, not a SaaS dashboard. Subtle framer-motion transitions only — no
  bouncy springs.
- The whole thing should make a 21-year-old recruiting for Goldman think "this is
  the real thing."

## LANDING / SEO COPY
- One-liner (hero h1): "Pass your superday before it happens."
- Subhead: "Superday runs you through a real IB/PE deal exam — a timed mini-CIM,
  an in-browser model build, and an MD grilling you on every assumption — then
  scores how deal-ready you actually are."
- Primary CTA: "Run your first superday — free"
- Sections: the problem (recruiting is a black box; quizzes don't test modeling),
  how it works (3 steps with the exam stages), the Deal-Ready Score (what it
  measures + sample scorecard), who it's for (IB/PE/ER recruits, finance clubs),
  FAQ. Target SEO terms: "investment banking superday practice", "LBO modeling
  test practice", "PE interview model test", "finance recruiting prep".

## DONE CRITERIA (verify before claiming done)
1. `npm run dev` serves on :5200; `npm run build` passes with zero TS errors.
2. `npm test` passes — LBO and DCF engines have real unit tests that verify MOIC/
   IRR/EV against hand-computed expected values.
3. A user can complete one full superday end-to-end: brief → timed build with
   live MOIC/IRR + chart → adaptive MD chat (real /api/chat calls) → scored
   debrief with per-dimension feedback → shareable public scorecard URL.
4. Anonymous run works; email capture at scorecard; logged-in users see /me with
   saved attempts (Supabase, RLS verified).
5. /api/chat rejects unknown modes and unvalidated input, never leaks the API key,
   and works on localhost via the dev proxy.
6. The design passes the "looks like real Wall Street software" bar — none of the
   forbidden AI-slop patterns appear anywhere.
Build it all, then run the dev server and walk the full flow yourself to confirm
it works before reporting done.
```
