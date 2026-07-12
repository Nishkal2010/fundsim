# Nonobvious Plays

_Asymmetric moves derived from FundSim's actual unfair advantages — not the standard playbook (that's MARKETING_PLAN.md). Each play: the insight, why nobody else does it, effort, and the first concrete step. Ranked with the send-bottleneck in mind: plays needing zero cold sends rank first._

## 1. Your own school is an untouched lab (zero cold sends)

Every outreach doc targets strangers in Texas colleges — while the founder walks past a real DECA chapter, econ teachers, and an investment club every school day. Home-field advantages: face-to-face beats cold email ~100:1, teachers know you, and "I watched 20 classmates hit the same wall in Step 4" is both product research AND an essay scene no other applicant has.
**Why nobody does it:** adult founders can't; you've been aiming outward from habit.
**Effort:** one hallway conversation in late August.
**First step:** when school starts, ask YOUR econ/DECA teacher to run one class period on FundSim. That's the entire step.

## 2. Pre-build the club's arena before you email them

You have a programmatic SEO machine (2,783 prerendered pages). Flip it into an outreach weapon: generate `/clubs/ut-austin-undergraduate-finance-team` — their name, their school colors on the challenge banner, a leaderboard pre-seeded with their rival schools — BEFORE first contact. The email becomes: "We already built your club a practice arena, it's live, here's the link."
**Why nobody does it:** personalized-artifact-before-contact is expensive for humans; your agent stack makes marginal cost ~zero.
**Effort:** template + generator script reusing existing SEO plumbing; agents draft, founder sends.
**First step:** one hand-built prototype page for the next club on the outreach tracker; measure reply-rate delta against the plain template.

## 3. Reps-as-credential ("the practice tape")

Recruiting interviews ask "walk me through a deal." Students currently ANSWER from memory; a FundSim user could answer from a log: "I've run 30 LBO reps — here's my tape." Make completed sims accumulate into a verifiable practice log students can cite in interviews. This inverts retention: users WANT usage tracked because the log itself is the value.
**Why nobody does it:** AmplifyME sells assessment TO banks; nobody gives the _student_ ownership of a practice record.
**Effort:** MED (a profile page over data you already store). Build only after ≥1 user asks how to show their practice — the signal rule stands.
**First step:** add the question "would you show this to an interviewer?" to the next user-research call script.

## 4. Wordle-grid shareability for deal results

Deal Challenge results are currently private. A compact, spoiler-free result block (emoji grid: entry multiple, leverage, IRR band, rank) that pastes cleanly into Discord/GroupMe makes every finished challenge an ad in exactly the channels you're targeting. Wordle grew on this one mechanic.
**Why nobody does it:** finance-ed tools are LinkedIn-brained; the student internet lives in group chats.
**Effort:** LOW-MED (one share-string generator + copy button on existing results).
**First step:** spec the grid format in a Linear issue; build after the first live club challenge is scheduled (so it launches into real usage, not into a void).

## 5. Original data as content: "what 500 students get wrong"

Once usage exists, anonymized aggregate mistakes ("62% of first-timers over-lever the LBO"; "median first-guess IRR is 2x off") are content nobody else CAN write — WSO/Reddit reward original data over opinion 10:1. Also becomes "I published findings from my own product's data" in the college narrative.
**Why nobody does it:** requires owning both the product and the data pipeline; you have PostHog wired already.
**Effort:** LOW once N>~100 sessions.
**First step:** none now — add a `data-content` tag to the telemetry review so the weekly agent flags when N is big enough.

## 6. FinFox as DECA mock judge (rubric-true)

DECA role-play scoring rubrics are public. FinFox already does negotiation role-play. A "DECA judge mode" that scores a practice run against the actual event rubric is the single most advisor-legible feature possible — it maps to how THEY are graded, not to what you built.
**Why nobody does it:** requires reading DECA's rubrics carefully; edtech vendors target districts (slow sales), not chapters (free + viral).
**Effort:** MED (prompt + rubric data, no new infra).
**First step:** when the 2026-27 DECA guidelines PDF drops (~August), have an agent extract Corporate Finance + BFS rubrics into structured form. Decide build/no-build from advisor replies in September.

## 7. Async is the moat AmplifyME can't copy

AmplifyME's model is scheduled, bank-sponsored events — their revenue depends on it. FundSim is 24/7 asynchronous. Every artifact should hammer one line: "practice at 2am the night before your interview; nobody's watching, nothing to sign up for." Target the structurally ignored: non-target schools, international students in off time zones, students who missed the event window.
**Why nobody does it:** it's positioning, and positioning against a funded incumbent's _business model_ (not their product) is invisible unless you look at incentives.
**Effort:** ZERO (wording changes in existing drafts).
**First step:** one-line edit to the WSO post + club email templates before the fall wave.

## 8. Recruiting-anxiety diagnostic (August timing weapon)

SA 2028 recruiting anxiety peaks in August as apps open. A 10-question "are you actually ready?" diagnostic that outputs a personalized gap list (each gap linking a FundSim module) is the exact content Discords/Fishbowl inhale during that window. Quiz-as-front-door converts anxiety into first sessions.
**Why nobody does it at your speed:** timing — it must exist BEFORE the window; adults building for students consistently miss the recruiting calendar's emotional shape.
**Effort:** LOW (static quiz page or even a pinned post format).
**First step:** agent drafts the 10 questions + scoring; founder posts it in week-of-8/10 Discord wave.

---

## Meta-rule for all plays

Plays 3, 4, 6 involve building. The standing rule ("no features without a user signal") is NOT suspended — each lists the signal that greenlights it. Plays 1, 2, 7, 8 need no new product and route through the existing draft→approve→send queue. If September arrives and only ONE play ran, make it Play 1 — it's the only one where the send button doesn't exist.
