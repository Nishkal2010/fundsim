# User Research → User Acquisition: How to Run This

One loop, two outputs: learn why students adopt (or bounce off) prep tools, and convert every participant into a FundSim user along the way. Solo-founder sized: ~2 weeks, 5–8 interviews, zero spend.

## The loop

1. **Set up the screener** (`screener.md`) on Tally or Google Forms. Add the hidden `src` field. Test it yourself once end-to-end, including the link-send email.
2. **Approve + post the recruitment drafts** (`recruitment-posts.md`) — they are DRAFTS until you sign off. Stagger: WSO day 1, Reddit day 2, one Discord day 3, Fishbowl day 4. Don't collide with the older wso-post.md / fishbowl-post.md threads in the same forum same week. Reply to every comment within 24h.
3. **Triage screener responses daily** (qualification logic is in `screener.md`):
   - Qualified → email FundSim link + 3 time slots, book within 48h (prep urgency decays fast).
   - Everyone else → link-only email same day. They're the acquisition tail, not rejects.
4. **Run 5–8 interviews over 2 weeks** using `discussion-guide.md`. 15 minutes, screen-share on fundsimulate.com, do not help them navigate. Fill the tracker row within 10 minutes of hanging up.
5. **Fix bugs participants find within 48h** and email them "fixed, live now." This is the retention mechanic and the most screenshot-able traction evidence you'll get.
6. **Synthesize at end of week 2** (approach in `study-plan.md`): cluster notes under the 3 objectives, pick the feature bet (Start Here flow vs Club Challenge vs Assignment Mode), pick the winning channel from the scorecard in `recruitment-posts.md`. Output = one-page memo + updated tracker.
7. **Chase referrals**: every interview ends with "which 2 friends would use this?" — send those people the screener link within a day.

## Files

| File                   | What it is                                                                    |
| ---------------------- | ----------------------------------------------------------------------------- |
| `study-plan.md`        | Objectives, decisions, method, segments, analysis approach                    |
| `screener.md`          | 7-question screener + qualification logic + link-send email                   |
| `discussion-guide.md`  | 15-min interview script with live-reaction segment                            |
| `recruitment-posts.md` | DRAFT posts: WSO, r/FinancialCareers, Discord, Fishbowl (+ channel scorecard) |

## Participant tracker (copy into a sheet or keep here)

| Name/handle | Channel (src) | Segment (college/MBA/DECA) | Screener: urgency (Q3) | Articulate? (Q4) | Link sent | Interviewed (date) | Self-located <90s? | Stall point | Concrete return-use named? | Bug found → fixed? | Referrals (names) | Became active user? |
| ----------- | ------------- | -------------------------- | ---------------------- | ---------------- | --------- | ------------------ | ------------------ | ----------- | -------------------------- | ------------------ | ----------------- | ------------------- |
|             |               |                            |                        |                  |           |                    |                    |             |                            |                    |                   |                     |

"Became active user" = returned to fundsimulate.com at least once after the first session (check PostHog; the traction-metric.md "Activated Returning Student" definition applies).

## Success criteria (2 weeks)

- 5+ interviews done, all tracker rows filled.
- 20+ screener completions (= 20+ product-link sends).
- A defensible answer to: which feature bet, which channel.
- At least 3 participants who became active users — they're your first named users for the traction story.

## Hard rules

- No LinkedIn, anywhere, ever.
- Nothing posted without founder approval — every post in `recruitment-posts.md` is a draft.
- No paid incentives, no paid tools. The incentive is "the builder watches, listens, and ships your fix in days."
- During interviews: never defend the product, never steer the screen-share. Confusion is the data.
