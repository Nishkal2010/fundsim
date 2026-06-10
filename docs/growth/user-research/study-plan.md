# FundSim Adoption Study: Research Plan

Dual-purpose: every participant is a research subject AND a prospective active user. The recruitment ask ("try it, tell me what's broken") is itself the acquisition hook.

## Background & Objectives

- **Context:** FundSim (fundsimulate.com) is a free, no-signup PE/VC/IB deal simulator for finance students. The persona roundtable (docs/growth/persona-roundtable-debrief.md) concluded the product "lives or dies in the first 90 seconds" — onboarding fog is the consensus #1 blocker, and recruiting-track users are a spiky 6-week segment, not a retained market. This study tests those conclusions against real students instead of simulated personas.
- **The Big Q:** How do finance students decide which practice tools to adopt during recruiting/competition prep — and what makes them abandon one in the first session?
- **Research objectives (outcome verbs):**
  1. **Identify** the triggers, channels, and trust signals that lead students to adopt a prep tool (and the ones that make them bounce).
  2. **Describe** what happens in a first-time user's first 5 minutes on fundsimulate.com — where they self-locate, where they stall, what they'd come back for.
  3. **Compare** signal quality across the four approved channels (WSO, r/FinancialCareers, finance Discords, Fishbowl) by which one produces participants who become active users.
- **Key Decisions this research informs:**
  1. Which onboarding/feature bet to build next — interactive "Start Here" flow vs. Club Challenge leaderboard vs. instructor Assignment Mode (roundtable improvements #2, #3, #4).
  2. Which acquisition channel to double down on for the fall recruiting season (post in all four, measure screener completions and activation per channel, concentrate on the winner).

## Design Summary

- **Method:** Semi-structured interviews with a live product-reaction segment (participant shares screen on fundsimulate.com — a compressed usability test inside the interview). Interviews chosen because the Big Q is about mental models and decision-making; the live segment is the only way to observe the "first 90 seconds" directly.
- **Sample Size:** 5–8 interviews total across segments. 5 per segment is the usability benchmark; with three segments and a solo founder, prioritize 4–5 college/MBA recruiting-track + 2–3 DECA. Everyone who completes the screener but isn't interviewed still gets the product link — they're the acquisition tail.
- **Session Duration:** 15 minutes (founder constraint; guide is built for it — see discussion-guide.md).
- **Timeline:**
  - Week 0: post recruitment drafts (founder approves first), screener live.
  - Weeks 1–2: 5–8 interviews, scheduled within 48h of screener completion (recruiting-prep urgency decays fast).
  - End of week 2: synthesis + channel scorecard.

## Participant Profile

Behaviors over demographics.

- **Segment A — College recruiting-track (primary):** finance-club member or independent, actively prepping for IB/PE/buyside recruiting (has a technical interview, modeling test, or superday in the next ~3 months, OR has done one in the last 6 months).
- **Segment B — MBA finance club:** same behavior, MBA program.
- **Segment C — High-school DECA:** competing in Corporate Finance / Business Finance Series this season.
- **Required behavior:** has used at least one prep resource in the last 60 days (WSP/BIWS, Macabacus, 400 Questions guide, Peak Frameworks, club training deck, YouTube, etc.). Someone who preps with _nothing_ can't compare tools.
- **Exclusion:** works at or builds a competing prep product; has already used FundSim more than once (we need fresh first-90-seconds data — light prior exposure is fine for 1–2 slots, flag it in notes).

## Analysis Approach

- **Method:** Thematic analysis with In Vivo coding — keep their exact words ("I close the tab when...", "I'd trust it if...") as codes; founder is a solo analyst, so codes live in a single notes doc per interview.
- **Synthesis:** Affinity-cluster observations under the three objectives; map each cluster to one of the three candidate feature bets; score channels on screener completions → interviews → activated users (tracker in README.md).
- **Deliverables:**
  1. One-page findings memo: top 3 adoption triggers, top 3 first-session killers, recommended feature bet, recommended channel.
  2. Updated tracker showing which participants became active users (this doubles as traction evidence for the application story).

## Dual-Purpose Mechanics (research → acquisition)

- Screener last question collects email + sends the product link immediately — no one waits on an interview to try the product.
- Interview ends with the referral ask ("which 2 friends would use this?") — each interview seeds up to 2 more users.
- Every bug a participant finds and the founder fixes within 48h gets a "fixed, thanks" reply — the single most credible retention + traction signal available (same playbook as the Fishbowl doc).
- Channel attribution: each recruitment post links to the screener with a channel tag (e.g., `?src=wso`), so the channel decision is made on data, not vibes.
