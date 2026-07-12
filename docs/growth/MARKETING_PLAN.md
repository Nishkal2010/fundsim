# FundSim Marketing Plan — Channel Portfolio (v1 draft)

> Working draft. The point of this doc is to expand FundSim's distribution **beyond Product Hunt and Wall Street Oasis** into a sequenced portfolio of channels, each written as a campaign plan you can expand on. Nothing here is auto-sent — Claude drafts, you execute the human acts (posting, joining, sending).

---

## 0. The frame (read first — it constrains everything below)

- **Goal:** ~100–200 _real_ students from _multiple_ schools running deals on FundSim, plus honest quotes and one or two outreach conversations. This is a **traction story for a college application**, not revenue. Every campaign is judged on "did real students use the thing," not signups-as-vanity, not money.
- **Budget:** ~$0. Organic only. No paid ads. Tester panels (PickFu/Maze) are UX-only, not a growth channel.
- **Product is free, no signup required, no paid tier.** Ignore any older doc that mentions "Pro $149/yr" — that's stale (payments were removed). The free + no-login model _is_ the wedge; lead with it everywhere.
- **No LinkedIn. At all.** Founder is in high school and won't expose the idea on a public professional profile. The viral-content research doc (`viral_finance_content_strategy.md`) recommends LinkedIn heavily — disregard that part. Every LinkedIn play below is replaced with a non-LinkedIn equivalent.
- **Division of labor:** Claude drafts/researches; you post from your accounts and join communities. Never auto-post.
- **North-star metric (already defined, see `traction-metric.md`):** _Activated Returning Student (ARS)_ — completed ≥1 full deal, then came back a later day. The scoreboard for the application: students who completed a deal, total deals run, return rate, distinct schools, top channel. Marketing's job is to move those five numbers.

**What's already done or queued (don't re-litigate):** Product Hunt copy, WSO post, Reddit posts, X thread, Show HN, Fishbowl, creator outreach list, club VP / professor / DECA outreach templates, tester panels. This plan _organizes_ those into campaigns and adds the channels missing from the queue.

---

## 1. The honest funnel today

```
strangers ──(Acquisition)──► land on fundsimulate.com ──(Activation)──► run a full deal
   │                                                                          │
   └──────────────── most never run a deal ("they just look") ◄──────────────┘
                                                                              │
                                                          (Retention) come back a later day = ARS
                                                                              │
                                                          (Referral) share deal card / leaderboard
```

The documented #1 leak is **Activation** — people land and "just look" (FUN-57, first-screen copy work). **No acquisition campaign is worth running at volume until the first screen converts a cold visitor into a deal-run.** So Plan 0 below comes before everything.

---

## 2. Channel portfolio at a glance (prioritized)

| #   | Campaign                              | Funnel stage            | Intent            | Effort              | Multi-school?      | Status                              |
| --- | ------------------------------------- | ----------------------- | ----------------- | ------------------- | ------------------ | ----------------------------------- |
| 0   | First-screen activation fix           | Activation              | —                 | low (1 code change) | —                  | **Do first** — blocks the rest      |
| 1   | Finance Club Partnership Program      | Acquisition + Referral  | high              | med                 | **Yes (flagship)** | Templates exist, not run            |
| 2   | Recruiting-class Discords / community | Acquisition             | **highest**       | low                 | yes                | You run separately                  |
| 3   | Reddit value-content engine           | Acquisition             | high              | med (recurring)     | yes                | Posts exist, not systematized       |
| 4   | SEO / programmatic content engine     | Acquisition             | med, compounds    | med-high            | yes                | `/learn` pages exist, not optimized |
| 5   | Short-form content + creator outreach | Acquisition             | med               | high                | yes                | List exists, not started            |
| 6   | DECA / competition circuit            | Acquisition             | high (your peers) | low                 | yes                | Playbook exists                     |
| 7   | Professor / course adoption           | Acquisition + Retention | high              | med                 | yes                | Templates exist                     |
| 8   | Shareable-artifact referral loop      | Referral                | —                 | low (product)       | yes                | Partially built                     |
| 9   | Show HN + niche launch surfaces       | Acquisition (burst)     | med               | low                 | yes                | Content ready                       |

Highest leverage for "real students from many schools": **#1 (clubs), #2 (Discords), #6 (DECA)** — each puts the product in front of a _room of high-intent students at once_, and #1/#6 are the only ones that produce a clean "students from M schools" number per event. #3 and #4 are the compounding background engines. #5 is reach but low control. #8 makes every other channel multiply.

---

## 3. Campaign plans

Each is a draft scaffold: **objective → audience → message → assets needed → cadence → success metric → expansion hooks.** Expand any one into its own doc when you're ready to run it.

### Plan 0 — First-screen activation fix (prerequisite)

- **Objective:** Turn cold landers into deal-runners. This is the leak that makes every acquisition hour leak out.
- **Message:** One clear headline + three one-click "Run a [PE/VC/IB] deal" buttons above the fold; demote the competitor table and feature cards below the fold.
- **Assets:** Already drafted in `docs/growth/first-screen-copy.md` (3 headline variants, sub-line, CTA layout).
- **Action:** You pick a headline (A recommended), approve the 3-button layout; Claude implements against `Hero.tsx`, `SimulatorSelector.tsx`, `App.tsx`. Ship `landing_viewed` event at the same time so channel attribution works (see `traction-metric.md` §4).
- **Success metric:** % of new sessions that fire a `sim_opened`, then an artifact event (completed a deal). Watch it move before/after.
- **Expansion:** A/B the three headlines once there's enough traffic; add a 10-second autoplay "watch a deal build itself" loop if buttons alone don't convert.

---

### Plan 1 — Finance Club Partnership Program (flagship)

- **Objective:** Land FundSim as the tool a club's **VP of Education** uses to run a Deal Challenge event → a whole club (20–60 students) runs deals in one session → that's one school on the scoreboard per event.
- **Audience:** VP of Education / VP of Professional Development at undergrad finance, investment, PE/VC, and IB clubs (NOT the president — they're too strategic/busy; the Ed officer has a recurring content need FundSim fills). Start with non-target schools where the "free reps" pitch lands hardest, plus any school where you have a warm contact.
- **Message:** "Free LBO Deal Challenge for [Club] — sealed-bid, live leaderboard, completion certificates. Your only ask back: one post about it." Certificates are the hook — members get a "Ranked #2 at [Club]'s FundSim Challenge" artifact they can mention in interviews.
- **Assets:** `docs/outreach/club-vp-email.md`, `docs/outreach/club-drip-sequence.md`, the adoption/champion framework (memory). **Still need:** a sample leaderboard screenshot, a sample certificate, and a working sealed-bid event flow. Build those before scaling outreach.
- **Cadence:** 5–10 personalized emails/week to VPs of Ed. One challenge per club. Post-event drip (day-after leaderboard → recurring-event offer → champion DM to the top performer).
- **Success metric:** # clubs that run a challenge; students per event; distinct schools; # champions recruited (top performer who keeps spreading it).
- **Expansion hooks:** Turn the one-off challenge into an **annual habit** the club owns. Recruit the most-engaged member as a student champion who runs the next one. A multi-club "inter-school FundSim Challenge" is the endgame — instantly multi-school, instantly a story.

---

### Plan 2 — Recruiting-class Discords & communities (highest intent)

- **Objective:** Get the product into the SA 2027/2028 recruiting-class servers and target-school finance Discords — the single highest-intent audience (people actively prepping _right now_).
- **Audience:** Members of recruiting-class Discords/group chats, school finance club Discords, modeling-prep servers.
- **Message:** Not a pitch — a _resource drop_. "Built a free timed LBO challenge for this recruiting cycle, no login, curious if the difficulty feels right." Ask for feedback; let the free + timed + leaderboard mechanics sell it.
- **Assets:** Reuse the WSO/Reddit value framing. **Still need:** a short list of which servers you're in / can join (you handle joining — Claude can't).
- **Cadence:** You drop into 1–2 servers/week, lead with value, never spam. Follow up only in threads where people engage.
- **Success metric:** Clicks → deal-runs from those communities (needs `landing_viewed` UTM/referrer); qualitative replies ("difficulty feels right").
- **Expansion:** Offer a server-specific weekly leaderboard ("this Discord vs. that one"). Recruit a server regular as a micro-champion.

---

### Plan 3 — Reddit value-content engine

- **Objective:** Systematize Reddit from "a few one-off posts" into a recurring value engine across the right subs, so FundSim mentions ride genuinely useful content (Reddit nukes promo).
- **Audience:** r/FinancialCareers (~741K), r/FinancialModeling, r/privateequity, r/venturecapital, r/MBA, r/SecurityAnalysis.
- **Message:** Lead with a teaching post ("How to read an LBO in under 10 minutes — what PE actually checks"), end with an incidental link. Mix in the score-sharing format ("tried the Deal Challenge, what'd you score?").
- **Assets:** 3 Reddit posts already drafted (memory + the `wso-post.md` analog). **Still need:** 4–6 more genuinely educational posts, one per sub, so you're not reposting the same thing.
- **Cadence:** 1 value post / week, rotating subs. Comment authentically in modeling/interview threads in between. Recruiting season (Aug–Oct) is prime time.
- **Success metric:** Upvote/comment ratio, click-through to deal-runs, any "saved this" replies.
- **Expansion:** A recurring "Weekly LBO gut-check" thread you own. Turn the best-performing teaching post into a `/learn` SEO page (feeds Plan 4).

---

### Plan 4 — SEO / programmatic content engine (the compounding background play)

- **Objective:** Own long-tail finance-prep search queries so students find FundSim while studying — the only channel that keeps producing users with zero ongoing effort. Underexploited today.
- **Audience:** Students Googling "how to build an LBO model," "PE interview questions," "VC waterfall explained," "accretion dilution," "paper LBO practice."
- **Message:** Each page teaches the concept _and_ ends in a one-click "practice this exact deal in FundSim" CTA — the interactive tool is the differentiator no BIWS/WSP article has.
- **Assets:** `docs/blog/lbo-explained.md`, `docs/blog/why-fundsim.md`, existing `/learn/*` pages. **Still need:** a keyword map and a templated page format (one page per interview-question cluster). The Semrush MCP is connected — use it to pull real keyword volumes and difficulty before writing.
- **Cadence:** 1–2 pages/week, each targeting one keyword cluster, each linking to a live deal preset.
- **Success metric:** Organic impressions/clicks (search console), deal-runs from `/learn` pages.
- **Expansion:** Programmatic generation — one page per deal preset / per public deal reconstruction. Internal-link the whole `/learn` section so it ranks as a hub.

---

### Plan 5 — Short-form content + creator outreach (reach play, no LinkedIn)

- **Objective:** Build awareness in the undersupplied PE/IB/VC short-form niche, and get FundSim demoed by creators whose audience _is_ the target user.
- **Audience:** Finance-prep students on TikTok / YouTube / Instagram Reels. (LinkedIn explicitly excluded — replace its "model teardown" plays with Reels/Shorts.)
- **Message:** The viral mechanics from `viral_finance_content_strategy.md` that _don't_ need LinkedIn: the "carry calculator" reveal, "real deal breakdown" (reconstruct a public deal in FundSim), the "I spent 3 years learning Excel for this — FundSim does it in 4 minutes" pain-point format. Every clip ends with "run it yourself, free, no login."
- **Assets:** `docs/growth/creator-outreach.md` (10 creators, contact channels, 3 templates). Tier-A first: Afzal Hussein, Peak Frameworks; strategic target: The Wall Street Skinny (audience = exact ICP, they teach modeling). **Still need:** 2–3 actual short clips (screen-recording of a deal building itself) to show creators what a collab looks like, and to post from your own account.
- **Cadence:** Send Template A to Tier-A creators; post 1 own clip/week to build a small portfolio so outreach isn't from zero.
- **Success metric:** Creator replies, demo placements, profile-visit→deal-run rate from any clip.
- **Expansion:** A co-created tutorial series with one aligned creator (Wall Street Skinny is the dream fit). A PE-satire crossover only if tone is controlled (FundSim = the smart tool, never the butt of the joke).

---

### Plan 6 — DECA / competition circuit (your authentic home turf)

- **Objective:** Reach high-school + collegiate competition students through DECA's finance events — the most authentic channel for a high-school founder, and a clean multi-school number.
- **Audience:** DECA chapters with Corporate Finance / Business Finance Series participants; advisors who need practice material.
- **Message:** "Free deal simulator to practice for [event] — run a real LBO/DCF before competition." Same Deal Challenge format as clubs, sized for HS.
- **Assets:** DECA outreach playbook (memory) — chapter structure, relevant events, Sept–Nov timing, top-50-chapter strategy via state CAA sites.
- **Cadence:** Outreach Sept–Nov (competition prep season). Advisor email + chapter-officer DM.
- **Success metric:** Chapters that adopt it; students per chapter; distinct schools.
- **Expansion:** A DECA-specific scenario co-branded with a chapter; an inter-chapter challenge.

---

### Plan 7 — Professor / course adoption

- **Objective:** Get a clinical/practice finance professor to assign FundSim as the "reps" layer for their course → a whole class runs deals, and a professor reference is the most credible quote an application can carry.
- **Audience:** Clinical/practice (not pure-research) finance professors teaching valuation, corporate finance, PE/VC courses.
- **Message:** "Permanent free faculty access + a co-authored assignment guide under your name + student completion data." Theory lives in their classroom; FundSim is where students get the reps.
- **Assets:** `docs/outreach/professor-email.md`, exec/dean variant (comms kit). 9 professor/club Gmail drafts already exist (Damodaran, Stowell, Hitscherich, Rasiel, Stegemoller, Strebulaev, Kaplan, etc. — memory). **Still need:** a working faculty/assignment flow before promising a grading tool; a 2-min faculty walkthrough.
- **Cadence:** Personalized emails (one specific sentence proving you know their work). Send the existing drafts.
- **Success metric:** Faculty replies → classes assigned → students per class → distinct schools.
- **Expansion:** A named "FundSim [Course] Assignment Guide" becomes reusable collateral for the next professor.

---

### Plan 8 — Shareable-artifact referral loop (built-in virality)

- **Objective:** Make every completed deal produce a shareable artifact, so users recruit users with no extra channel. This _multiplies every campaign above_.
- **Audience:** Anyone who finishes a deal.
- **Message:** "Here's my deal card / IRR / leaderboard rank — beat it." Score comparison is the actual learning _and_ the loop.
- **Assets:** Deal cards, leaderboard, completion certificates partly built. **Still need:** make the share artifact unmissable at the end of every deal, and make the shared link a clean landing that immediately offers "run your own."
- **Success metric:** `share_link_copied` rate per completion; deal-runs originating from shared links.
- **Expansion:** Weekly public leaderboard; "challenge a friend" link; per-club / per-Discord leaderboards (ties into Plans 1 & 2).

---

### Plan 9 — Show HN + niche launch surfaces (one-time bursts)

- **Objective:** Concentrated visibility spikes from communities that reward "I built a free tool."
- **Audience:** Hacker News (builders, some finance-curious), Fishbowl finance bowls.
- **Message:** Show HN: "Free in-browser PE/VC/IB deal simulator, no signup." Fishbowl: feedback-seeking + beat-my-score variants.
- **Assets:** `docs/growth/show-hn.md` (4 titles + first comment), `docs/growth/fishbowl-post.md` (variants A/B). Ready to post.
- **Cadence:** Show HN on a Tue–Thu 8–10am ET, stay live 3–4 hrs answering. Fishbowl: IB bowl first, then PE/Consulting-exits 2–3 days later.
- **Success metric:** Front-page time / upvotes; deal-runs during the spike; any durable referral traffic after.
- **Expansion:** Time Show HN to land right after Plan 0 ships and a couple clubs have run challenges, so the thread has real usage to point to.

---

## 4. Cross-cutting: Activation & Retention (don't skip)

Acquisition is wasted if these leak:

- **Activation:** Plan 0 (first screen). Plus: the email-capture gate should fire at a natural "I want to keep this" moment (Excel export / deal memo), not on arrival.
- **Retention:** A light lifecycle nudge — when a `.edu` user runs one deal, a single "here are 3 scenarios to run before your next interview" follow-up (the 4 retention habits from the comms kit). This is what turns a completer into an ARS (the north-star). Keep it to one or two touches; this is a study tool, not a daily app.
- **Brand voice everywhere:** free, no-login, "the reps the wealthy kids got — for everyone," practice-not-assessment. Never over-claim ("better than AmplifyME"). Consistent voice is itself a channel.

---

## 5. Suggested 90-day sequence

- **Weeks 1–2 (Unblock):** Ship Plan 0 (first-screen + `landing_viewed`). Build the three missing assets that gate outreach: sample leaderboard screenshot, sample certificate, working sealed-bid challenge flow.
- **Weeks 3–4 (Foundation):** Start Plan 1 (club emails, 5–10/wk) and Plan 2 (Discords). Send the existing professor drafts (Plan 7). Stand up the Plan 4 keyword map.
- **Weeks 5–8 (Velocity):** Run the first 2–3 club challenges. Begin Plan 3 (1 Reddit value post/wk) and Plan 4 (1–2 SEO pages/wk). Post your first short clips (Plan 5).
- **Weeks 9–12 (Compound):** Show HN once there's real usage to point to (Plan 9). Recruit champions from the clubs that ran challenges. DECA outreach if it's Sept–Nov. Pull the scoreboard numbers (`traction-metric.md`) and write the first version of the application sentence.

---

## 6. Open decisions / what I need from you

1. **Which channels do you want to go deep on first?** I can expand any Plan above into its own full execution doc (target list, full copy, cadence calendar).
2. **Sealed-bid challenge flow + certificate + leaderboard screenshot** — these gate Plans 1 and 6. Do they exist and work today, or do we need to build them? (This is the real bottleneck, not copy.)
3. **Which Discords/servers are you already in** for Plan 2? I can't join them; you tell me which, I draft the value-drop for each.
4. **Are you OK posting short clips from your own account** (Plan 5), or creators-only? Changes whether we build a content calendar or just outreach.
5. **Channel attribution:** ship `landing_viewed` so we can actually answer "which channel produced users" on the application — currently we can only see traffic mix, not which channel produced _completers_.

> Next step on my side, on your say-so: pick 1–2 plans and I'll expand them into standalone execution docs with full copy, a target list, and a posting calendar.
