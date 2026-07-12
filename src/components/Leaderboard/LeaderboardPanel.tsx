import React, { useEffect, useState } from "react";
import { X, Trophy } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { captureEvent } from "../../lib/posthog";
import { WEEKLY_SCENARIO } from "../DealChallenge/weeklyScenario";

interface LeaderboardRow {
  id: string;
  created_at: string;
  simulator: "pe" | "vc" | "ib";
  tab: string;
  summary: {
    title: string;
    subtitle: string;
    metrics: Array<{ label: string; value: string; highlight?: boolean }>;
  };
  // computed after fetch
  keyMetricLabel: string;
  keyMetricValue: string;
  numericValue: number;
}

const TAB_LABELS: Record<string, string> = {
  "pe/lifecycle": "PE Fund Lifecycle",
  "pe/waterfall": "Distribution Waterfall",
  "pe/lbo": "LBO Model",
  "pe/jcurve": "J-Curve",
  "vc/captable": "Cap Table",
  "vc/safenotes": "SAFE Notes",
  "vc/safe": "SAFE Notes",
  "vc/termsheet": "Term Sheet",
  "ib/dcf": "DCF",
  "ib/main": "IB Deal",
  "pe/challenge": "Deal Challenge",
};

function tabLabel(simulator: string, tab: string): string {
  const key = `${simulator}/${tab}`;
  if (TAB_LABELS[key]) return TAB_LABELS[key];
  return tab.charAt(0).toUpperCase() + tab.slice(1);
}

function parseNumeric(value: string): number {
  // Take the part before any "/" so a quiz score like "5/5" parses to 5, not
  // 55 (the regex strip alone would concatenate both digits and fraudulently
  // rank the row at the top of a board it shares with deal metrics).
  const cleaned = value.split("/")[0].replace(/[^0-9.-]/g, "");
  const n = parseFloat(cleaned);
  return isNaN(n) ? 0 : n;
}

function timeAgo(isoStr: string): string {
  const diff = Date.now() - new Date(isoStr).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

const SIM_COLORS: Record<string, { bg: string; text: string; border: string }> =
  {
    pe: {
      bg: "rgba(198, 161, 75,0.15)",
      text: "#d9be7a",
      border: "rgba(198, 161, 75,0.3)",
    },
    vc: {
      bg: "rgba(168,85,247,0.15)",
      text: "#C084FC",
      border: "rgba(168,85,247,0.3)",
    },
    ib: {
      bg: "rgba(31, 169, 113,0.15)",
      text: "#4bcb98",
      border: "rgba(31, 169, 113,0.3)",
    },
  };

const RANK_STYLES: Record<number, { color: string; label: string }> = {
  1: { color: "#e8913a", label: "1st" },
  2: { color: "#a6a8b0", label: "2nd" },
  3: { color: "#B45309", label: "3rd" },
};

function SkeletonRow() {
  return (
    <div
      className="flex items-center gap-3 px-4 py-3"
      style={{ borderBottom: "1px solid #1b1d22" }}
    >
      <div className="w-6 h-4 rounded" style={{ background: "#2b2d34" }} />
      <div className="flex-1 h-4 rounded" style={{ background: "#2b2d34" }} />
      <div className="w-24 h-4 rounded" style={{ background: "#2b2d34" }} />
      <div className="w-16 h-4 rounded" style={{ background: "#2b2d34" }} />
    </div>
  );
}

export function LeaderboardPanel({ onClose }: { onClose: () => void }) {
  const [rows, setRows] = useState<LeaderboardRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      // Only fetch challenge submissions for the current week so regular deal
      // shares don't pollute the ranking. The weekId is stored inside summary
      // inputs, so we filter client-side after fetching challenge rows only.
      const { data, error } = await supabase
        .from("deal_shares")
        .select("id, created_at, simulator, tab, summary")
        .eq("tab", "challenge")
        .order("created_at", { ascending: false })
        .limit(500);

      if (error || !data) {
        setLoading(false);
        return;
      }

      // Further scope to the current week's scenario. The subtitle is set to
      // "Deal Challenge <weekId>" by DealChallengeModal, so a substring match is
      // reliable. Rows that predate weekId tagging (no subtitle) are excluded —
      // better to show an empty board than mix weeks.
      const weekFiltered = data.filter((row) => {
        const subtitle: unknown = (row.summary as Record<string, unknown>)
          ?.subtitle;
        return (
          typeof subtitle === "string" &&
          subtitle.includes(WEEKLY_SCENARIO.weekId)
        );
      });

      const processed: LeaderboardRow[] = weekFiltered.map((row) => {
        const metrics: Array<{
          label: string;
          value: string;
          highlight?: boolean;
        }> = Array.isArray(row.summary?.metrics) ? row.summary.metrics : [];
        const highlight = metrics.find((m) => m.highlight) ?? metrics[0];
        return {
          ...row,
          keyMetricLabel: highlight?.label ?? "",
          keyMetricValue: highlight?.value ?? "",
          numericValue: parseNumeric(highlight?.value ?? "0"),
        };
      });

      // Sort by score descending (the highlight metric for challenges is Score).
      processed.sort((a, b) => b.numericValue - a.numericValue);

      setRows(processed.slice(0, 25));
      captureEvent("leaderboard_viewed", { count: processed.length });
      setLoading(false);
    }
    load();
  }, []);

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0,0,0,0.7)",
        zIndex: 300,
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "16px",
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        style={{
          background: "#101216",
          border: "1px solid #1b1d22",
          borderRadius: 12,
          width: "100%",
          maxWidth: 680,
          maxHeight: "85vh",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
        }}
      >
        {/* Header */}
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            padding: "16px 20px",
            borderBottom: "1px solid #1b1d22",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <Trophy size={18} color="#e8913a" />
            <span style={{ color: "#ece9e2", fontWeight: 600, fontSize: 16 }}>
              Deal Challenge Leaderboard
            </span>
            <span style={{ color: "#7d808a", fontSize: 12 }}>
              {WEEKLY_SCENARIO.weekId}
            </span>
          </div>
          <button
            onClick={onClose}
            aria-label="Close"
            style={{
              background: "none",
              border: "none",
              cursor: "pointer",
              color: "#7d808a",
              padding: 4,
              borderRadius: 6,
            }}
          >
            <X size={18} />
          </button>
        </div>

        {/* Table header */}
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "40px 1fr 160px 80px",
            padding: "8px 20px",
            borderBottom: "1px solid #1b1d22",
            color: "#7d808a",
            fontSize: 11,
            fontWeight: 600,
            textTransform: "uppercase",
            letterSpacing: "0.05em",
          }}
        >
          <span>#</span>
          <span>Scenario</span>
          <span>Score</span>
          <span style={{ textAlign: "right" }}>When</span>
        </div>

        {/* Body */}
        <div style={{ overflowY: "auto", flex: 1 }}>
          {loading && (
            <>
              <SkeletonRow />
              <SkeletonRow />
              <SkeletonRow />
            </>
          )}

          {!loading && rows.length === 0 && (
            <div
              style={{
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                gap: 8,
                padding: "48px 20px",
                color: "#7d808a",
                fontSize: 14,
              }}
            >
              <Trophy size={36} color="#2b2d34" />
              <span>No deals shared this week yet — be the first!</span>
            </div>
          )}

          {!loading &&
            rows.map((row, idx) => {
              const rank = idx + 1;
              const rankStyle = RANK_STYLES[rank];
              const simColor = SIM_COLORS[row.simulator] ?? SIM_COLORS.pe;

              return (
                <div
                  key={row.id}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "40px 1fr 160px 80px",
                    alignItems: "center",
                    padding: "10px 20px",
                    borderBottom: "1px solid #1b1d22",
                    background:
                      rank <= 3 ? "rgba(245,158,11,0.03)" : "transparent",
                  }}
                >
                  {/* Rank */}
                  <span
                    style={{
                      fontWeight: 700,
                      fontSize: rank <= 3 ? 14 : 13,
                      color: rankStyle?.color ?? "#3a3d45",
                      fontFamily: "monospace",
                    }}
                  >
                    {rankStyle?.label ?? `${rank}`}
                  </span>

                  {/* Deal type */}
                  <div
                    style={{ display: "flex", alignItems: "center", gap: 8 }}
                  >
                    <span
                      style={{
                        fontSize: 10,
                        fontWeight: 700,
                        padding: "2px 6px",
                        borderRadius: 4,
                        background: simColor.bg,
                        color: simColor.text,
                        border: `1px solid ${simColor.border}`,
                        textTransform: "uppercase",
                        fontFamily: "monospace",
                      }}
                    >
                      {row.simulator}
                    </span>
                    <span style={{ color: "#cfd1d6", fontSize: 13 }}>
                      {tabLabel(row.simulator, row.tab)}
                    </span>
                  </div>

                  {/* Key metric */}
                  <div
                    style={{ display: "flex", flexDirection: "column", gap: 1 }}
                  >
                    <span
                      style={{
                        color: "#ece9e2",
                        fontSize: 13,
                        fontWeight: 600,
                      }}
                    >
                      {row.keyMetricValue}
                    </span>
                    <span style={{ color: "#7d808a", fontSize: 11 }}>
                      {row.keyMetricLabel}
                    </span>
                  </div>

                  {/* Time */}
                  <span
                    style={{
                      color: "#7d808a",
                      fontSize: 12,
                      textAlign: "right",
                    }}
                  >
                    {timeAgo(row.created_at)}
                  </span>
                </div>
              );
            })}
        </div>

        {/* Footer */}
        <div
          style={{
            padding: "12px 20px",
            borderTop: "1px solid #1b1d22",
            display: "flex",
            justifyContent: "flex-end",
          }}
        >
          <button
            onClick={onClose}
            style={{
              display: "inline-flex",
              alignItems: "center",
              gap: 6,
              padding: "7px 16px",
              borderRadius: 8,
              background: "rgba(198, 161, 75,0.15)",
              border: "1px solid rgba(198, 161, 75,0.35)",
              color: "#d9be7a",
              fontSize: 13,
              fontWeight: 500,
              cursor: "pointer",
            }}
          >
            <Trophy size={13} />
            Play Challenge
          </button>
        </div>
      </div>
    </div>
  );
}
