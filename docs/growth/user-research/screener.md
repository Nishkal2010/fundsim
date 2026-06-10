# FundSim Adoption Study: Screening Questionnaire

Doubles as the signup funnel: everyone who finishes gets the product link by email, interviewed or not. Host on Tally/Google Forms (free). Tag each recruitment link with a source param (`?src=wso`, `?src=reddit`, `?src=discord`, `?src=fishbowl`) and record it as a hidden field.

## Recruitment Goals

- **Primary Segment:** Students actively prepping for finance recruiting (IB/PE/buyside) or DECA finance events, who used at least one prep resource in the last 60 days.
- **Target Count:** 5–8 interviews; unlimited screener completions (every completion = a product-link send).
- **Incentive:** No cash. Offer: 15-min call with the builder, your feedback shipped within days, and early access to whatever gets built from it. (Founder doesn't pay for tools or incentives; the "talk to the person who built it and watch your bug get fixed" angle is the incentive.)

## Screening Questions

Note: 7 questions — over the planner's 2–4 default, explicitly chosen because the screener is also the signup funnel (Q5–Q7 are funnel/logistics, not filters).

**Q1. [Exclusion — first] Which of these describes you right now?** (pick one)

- College/university student (undergrad) → Continue
- MBA / Masters student → Continue
- High school student competing in DECA → Continue
- Working full-time in finance → Continue, tag "practitioner" (not interview priority; useful for credibility feedback)
- I work on or am building a finance-prep product → **Terminate politely** (still gets the link)

**Q2. [Behavioral — the core filter] Which of these have you done in the last 60 days?** (check all)

- Practiced LBO/DCF/M&A modeling or paper LBOs
- Watched prep videos (WSP, BIWS, Peak Frameworks, YouTube finance prep)
- Worked through a technical guide (400 Questions, club training deck)
- Prepped a DECA Corporate Finance / Business Finance event
- Did a mock interview or modeling test
- None of these → **Deprioritize for interview** (gets the link; can't compare tools they don't use)
- _Qualify for interview: at least one box checked._

**Q3. [Urgency — segments the spiky window] When is your next technical interview, modeling test, or DECA competition?**

- Within 4 weeks → highest interview priority
- 1–3 months → high priority
- 3+ months / not scheduled → lower priority
- Already done it (last 6 months) → qualify — retrospective view is valuable

**Q4. [Articulacy check — open text] Tell me about the last time you prepped for a technical interview or competition. What did you actually use, and what annoyed you about it?**

- _Look for a storied answer with specifics. One-word answers → product link only, no interview._

**Q5. [Funnel] What's your email?** (required)

- Used to send the FundSim link now and schedule the call if selected. Nothing else, no list.

**Q6. [Logistics] Could you do a 15-minute video call with screen share in the next 2 weeks?**

- Yes, here's my general availability: [text]
- No, but send me the tool → product link only

**Q7. [Channel attribution — only if hidden field failed] Where did you see this?** (WSO / Reddit / Discord / Fishbowl / a friend / other)

## Qualification Logic

| Outcome                          | Criteria                                                                                            | Action                                                                                                               |
| -------------------------------- | --------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| **Interview + link**             | Q1 student segment, Q2 ≥1 behavior, Q3 within 3 months (or recent retro), Q4 storied answer, Q6 yes | Email within 24h: FundSim link + 3 time slots. Schedule within 48h.                                                  |
| **Link only (acquisition tail)** | Everyone else who completes, incl. practitioners and "not scheduled"                                | Auto-style email same day: "Thanks — here's the tool: fundsimulate.com. Reply with anything broken and I'll fix it." |
| **Terminate**                    | Q1 competitor                                                                                       | Polite close; still include the public link (it's free anyway).                                                      |

Quota guide for interviews: 4–5 college/MBA recruiting-track, 2–3 DECA, max 1 practitioner if slots remain.

## The link-send email (copy-paste)

> Subject: FundSim link (+ thanks)
>
> Thanks for filling that out. Here's the simulator: https://fundsimulate.com — no signup, runs in the browser. PE fund waterfalls, LBO, M&A scored out of 100, VC cap tables.
>
> If anything is confusing or the math looks wrong anywhere, reply to this email — I read everything and usually fix bugs within a couple days.
>
> [If selected: I'd also love 15 minutes on a call to watch you try it — here are three slots: ...]
