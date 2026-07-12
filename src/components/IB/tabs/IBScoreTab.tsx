import React from "react";
import { A } from "../shared/theme";
import { Card, SectionHeader, Sub, ScoreBar } from "../shared/primitives";
import { getScoreColor, getScoreLabel } from "../shared/scoreStyle";
import { fmtN, fmtPct } from "../shared/format";

// ─── Props ────────────────────────────────────────────────────────────────────
interface ScoreC {
  totalScore: number;
  accrScore: number;
  premScore: number;
  levScore: number;
  synScore: number;
  strScore: number;
  isAccretive: boolean;
  epsChangePct: number;
  leverageRatio: number;
  synPct: number;
  // Live market anchor (present only when a real target is loaded under the
  // liveData flag). Surfaced as a Market Check; does NOT alter the 0–100 rubric.
  compsIsLive?: boolean;
  offerImpliedMultiple?: number;
  peerMedianMultiple?: number | null;
  marketPremiumPct?: number | null;
  livePeers?:
    | { symbol: string; evToEbitda: number | null; pe: number | null }[]
    | null;
  liveSector?: string | null;
}

interface ScoreInputs {
  offerPremium: number;
  dealType: string;
}

interface IBScoreTabProps {
  C: ScoreC;
  inputs: ScoreInputs;
}

export default function IBScoreTab({ C, inputs }: IBScoreTabProps) {
  const scoreColor = getScoreColor(C.totalScore);
  const scoreLabel = getScoreLabel(C.totalScore);

  return (
    <div>
      <SectionHeader>Deal Score</SectionHeader>
      <Sub>
        100-point rubric across five dimensions. This is the framework used by
        IB analysts and DECA/YIS finance judges to evaluate deal quality.
      </Sub>

      {/* Score display */}
      <div className="flex items-center gap-8 mb-8">
        <div
          className="relative flex items-center justify-center rounded-full"
          style={{
            width: 120,
            height: 120,
            background: `conic-gradient(${scoreColor} ${C.totalScore * 3.6}deg, #1b1d22 0deg)`,
          }}
        >
          <div
            className="flex flex-col items-center justify-center rounded-full"
            style={{
              width: 92,
              height: 92,
              background: "#141519",
            }}
          >
            <span
              className="text-3xl font-bold font-serif"
              style={{ color: scoreColor }}
            >
              {C.totalScore}
            </span>
            <span className="text-xs" style={{ color: "#3a3d45" }}>
              / 100
            </span>
          </div>
        </div>
        <div>
          <div
            className="text-2xl font-bold font-serif mb-1"
            style={{ color: scoreColor }}
          >
            {scoreLabel}
          </div>
          <div className="text-sm" style={{ color: "#7d808a" }}>
            {C.totalScore >= 80
              ? "This deal creates clear shareholder value with manageable risk."
              : C.totalScore >= 60
                ? "A reasonable deal with some areas to strengthen."
                : C.totalScore >= 40
                  ? "Significant issues — revisit premium, leverage, or synergies."
                  : "This deal as structured is value-destructive. Major changes needed."}
          </div>
        </div>
      </div>

      {/* Market Check — live peer-multiple reality check (does not move the
          0–100 score; it grounds the deal in where comparables actually trade) */}
      {C.compsIsLive &&
        C.peerMedianMultiple != null &&
        C.marketPremiumPct != null && (
          <Card style={{ marginBottom: "1.5rem" }}>
            <div
              className="text-xs font-bold mb-4 tracking-widest"
              style={{ color: "#1fa971", fontFamily: "monospace" }}
            >
              ◆ MARKET CHECK — LIVE PEER MULTIPLES
            </div>
            <div className="grid grid-cols-3 gap-4 mb-4">
              <div>
                <div className="text-xs mb-1" style={{ color: "#7d808a" }}>
                  Your offer implies
                </div>
                <div
                  className="text-2xl font-bold font-serif"
                  style={{ color: "#ece9e2" }}
                >
                  {fmtN(C.offerImpliedMultiple ?? 0, 1)}x
                </div>
                <div className="text-xs" style={{ color: "#3a3d45" }}>
                  EV / EBITDA, all-in
                </div>
              </div>
              <div>
                <div className="text-xs mb-1" style={{ color: "#7d808a" }}>
                  Peer median trades at
                </div>
                <div
                  className="text-2xl font-bold font-serif"
                  style={{ color: "#1fa971" }}
                >
                  {fmtN(C.peerMedianMultiple, 1)}x
                </div>
                <div className="text-xs" style={{ color: "#3a3d45" }}>
                  live comparable companies
                </div>
              </div>
              <div>
                <div className="text-xs mb-1" style={{ color: "#7d808a" }}>
                  Premium to peers
                </div>
                <div
                  className="text-2xl font-bold font-serif"
                  style={{
                    color:
                      C.marketPremiumPct > 40
                        ? "#e0524f"
                        : C.marketPremiumPct > 15
                          ? "#d9be7a"
                          : "#3cb371",
                  }}
                >
                  {C.marketPremiumPct >= 0 ? "+" : ""}
                  {fmtN(C.marketPremiumPct, 0)}%
                </div>
                <div className="text-xs" style={{ color: "#3a3d45" }}>
                  vs where they trade
                </div>
              </div>
            </div>
            <div
              className="text-xs p-3 rounded-lg mb-3"
              style={{ background: "#0e1014", color: "#a6a8b0" }}
            >
              {C.marketPremiumPct > 40
                ? `You're paying ${fmtN(C.offerImpliedMultiple ?? 0, 1)}x where comparable public companies trade at ${fmtN(C.peerMedianMultiple, 1)}x — a steep ${fmtN(C.marketPremiumPct, 0)}% premium. Synergies have to be large and credible to justify this, or you're overpaying.`
                : C.marketPremiumPct > 15
                  ? `Your ${fmtN(C.offerImpliedMultiple ?? 0, 1)}x is a ${fmtN(C.marketPremiumPct, 0)}% control premium over the ${fmtN(C.peerMedianMultiple, 1)}x peer median — a normal range for an M&A premium, but the synergy case still has to hold.`
                  : C.marketPremiumPct >= -5
                    ? `Your ${fmtN(C.offerImpliedMultiple ?? 0, 1)}x sits right around the ${fmtN(C.peerMedianMultiple, 1)}x peer median — you're paying close to fair market value with little embedded control premium.`
                    : `Your ${fmtN(C.offerImpliedMultiple ?? 0, 1)}x is BELOW the ${fmtN(C.peerMedianMultiple, 1)}x peer median — a discount to where comparables trade. Attractive entry if the target isn't impaired for a reason.`}
            </div>
            {C.livePeers && C.livePeers.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {C.livePeers
                  .filter((p) => p.evToEbitda != null)
                  .map((p) => (
                    <span
                      key={p.symbol}
                      className="px-2 py-1 rounded text-xs"
                      style={{ background: "#0e1014", color: "#7d808a" }}
                    >
                      {p.symbol}{" "}
                      <span style={{ color: "#1fa971" }}>
                        {fmtN(p.evToEbitda as number, 1)}x
                      </span>
                    </span>
                  ))}
              </div>
            )}
            <div className="text-xs mt-3" style={{ color: "#3a3d45" }}>
              Live peer multiples anchor the comps valuation and football field.
              The 100-point score above stays on its fixed rubric, so it remains
              comparable across deals.
            </div>
          </Card>
        )}

      {/* Score breakdown */}
      <Card>
        <div
          className="text-xs font-bold mb-5 tracking-widest"
          style={{ color: "#a6a8b0", fontFamily: "monospace" }}
        >
          RUBRIC BREAKDOWN
        </div>

        <ScoreBar
          label="Accretion / Dilution (25 pts)"
          score={C.accrScore}
          max={25}
          color={C.isAccretive ? "#3cb371" : "#e0524f"}
        />
        <div
          className="text-xs mb-5"
          style={{ color: "#3a3d45", marginTop: "-0.75rem" }}
        >
          {C.isAccretive
            ? `Deal is accretive (+${fmtN(C.epsChangePct, 1)}%). Full marks.`
            : `Deal is dilutive (${fmtN(C.epsChangePct, 1)}%). Add synergies, reduce premium, or increase cash mix.`}
        </div>

        <ScoreBar
          label="Premium Reasonableness (20 pts)"
          score={C.premScore}
          max={20}
          color={A.light}
        />
        <div
          className="text-xs mb-5"
          style={{ color: "#3a3d45", marginTop: "-0.75rem" }}
        >
          {inputs.offerPremium < 15
            ? "Premium too low — target may reject or trigger auction."
            : inputs.offerPremium <= 45
              ? `${inputs.offerPremium}% premium is within the 15–45% strategic target range.`
              : `${inputs.offerPremium}% premium is high — ensure synergies justify the cost.`}
        </div>

        <ScoreBar
          label="Leverage Ratio (20 pts)"
          score={C.levScore}
          max={20}
          color="#7fa8de"
        />
        <div
          className="text-xs mb-5"
          style={{ color: "#3a3d45", marginTop: "-0.75rem" }}
        >
          {fmtN(C.leverageRatio, 1)}x Debt/EBITDA.{" "}
          {C.leverageRatio < 3
            ? "Conservative leverage — strong credit profile."
            : C.leverageRatio < 5
              ? "Moderate leverage — manageable for most deals."
              : "High leverage — elevated credit risk, limited flexibility."}
        </div>

        <ScoreBar
          label="Synergy Achievability (20 pts)"
          score={C.synScore}
          max={20}
          color="#d9be7a"
        />
        <div
          className="text-xs mb-5"
          style={{ color: "#3a3d45", marginTop: "-0.75rem" }}
        >
          {fmtPct(C.synPct)} of target revenue in synergies.{" "}
          {C.synPct < 4
            ? "Conservative and credible."
            : C.synPct < 7
              ? "Achievable with solid integration planning."
              : "Ambitious — execution risk is elevated."}
        </div>

        <ScoreBar
          label="Strategic Rationale (15 pts)"
          score={C.strScore}
          max={15}
          color="#F472B6"
        />
        <div
          className="text-xs mb-1"
          style={{ color: "#3a3d45", marginTop: "-0.75rem" }}
        >
          {inputs.dealType === "strategic"
            ? "Strategic acquisition — clear industrial logic, potential for long-term value creation."
            : "Financial acquisition (LBO) — return-driven with a defined exit horizon."}
        </div>
      </Card>

      {/* Improvement tips */}
      {C.totalScore < 80 && (
        <Card style={{ marginTop: "1.5rem" }}>
          <div
            className="text-xs font-bold mb-3 tracking-widest"
            style={{ color: A.light, fontFamily: "monospace" }}
          >
            HOW TO IMPROVE YOUR SCORE
          </div>
          <ul className="space-y-2 text-sm" style={{ color: "#7d808a" }}>
            {!C.isAccretive && (
              <li>
                <span style={{ color: "#ece9e2" }}>
                  ▲ Make the deal accretive:
                </span>{" "}
                increase synergies, reduce the premium, shift to more cash (if
                target earnings yield {">"} debt cost), or increase target
                earnings.
              </li>
            )}
            {inputs.offerPremium > 45 && (
              <li>
                <span style={{ color: "#ece9e2" }}>▼ Reduce the premium:</span>{" "}
                a {inputs.offerPremium}% premium requires substantial synergies
                to be rational. Target 20–40% for strategic deals.
              </li>
            )}
            {C.leverageRatio > 4 && (
              <li>
                <span style={{ color: "#ece9e2" }}>↓ Reduce leverage:</span>{" "}
                {fmtN(C.leverageRatio, 1)}x Debt/EBITDA is elevated. Consider
                more stock consideration or a lower purchase price.
              </li>
            )}
            {C.synPct > 7 && (
              <li>
                <span style={{ color: "#ece9e2" }}>
                  ⚠ Lower synergy targets:
                </span>{" "}
                {fmtPct(C.synPct)} of target revenue is optimistic. Reduce to
                below 7% for a credible case.
              </li>
            )}
          </ul>
        </Card>
      )}
    </div>
  );
}
