import React, { useState } from "react";
import { fetchBundle, type MarketBundle } from "../../lib/marketData";

/**
 * Reusable "pull live market data" bar. Every simulator drops this in, passes
 * an accent color to match its theme, and supplies `onApply` to map the fetched
 * bundle onto its own input shape. Presentational + fetch only — no model logic.
 */
export function LiveDataBar({
  accent = "#3e6dc4",
  border = "#1E3A5F",
  onApply,
  defaultSymbol = "",
  hint,
}: {
  accent?: string;
  border?: string;
  onApply: (data: MarketBundle) => void;
  defaultSymbol?: string;
  hint?: string;
}) {
  const [symbol, setSymbol] = useState(defaultSymbol);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [applied, setApplied] = useState<MarketBundle | null>(null);

  async function run() {
    const sym = symbol.trim().toUpperCase();
    if (!sym) return;
    setLoading(true);
    setError(null);
    try {
      const data = await fetchBundle(sym);
      if (!data.quote || data.quote.price == null) {
        throw new Error(`No market data found for ${sym}`);
      }
      onApply(data);
      setApplied(data);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to fetch market data");
      setApplied(null);
    } finally {
      setLoading(false);
    }
  }

  const sub = "#8b8e98";
  return (
    <div
      style={{
        background: "#101216",
        border: `1px solid ${border}`,
        borderRadius: 10,
        padding: "12px 16px",
        marginBottom: 14,
        display: "flex",
        alignItems: "center",
        gap: 12,
        flexWrap: "wrap",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
        <span
          style={{
            color: accent,
            fontSize: 11,
            fontWeight: 700,
            letterSpacing: "0.08em",
            textTransform: "uppercase",
          }}
        >
          Live Market Data
        </span>
        {hint && <span style={{ color: sub, fontSize: 10 }}>{hint}</span>}
      </div>

      <input
        value={symbol}
        onChange={(e) => setSymbol(e.target.value.toUpperCase())}
        onKeyDown={(e) => e.key === "Enter" && run()}
        placeholder="Ticker (e.g. AAPL)"
        spellCheck={false}
        style={{
          background: "#1b1d22",
          border: `1px solid ${border}`,
          borderRadius: 6,
          color: "#E2E8F0",
          fontSize: 13,
          padding: "6px 10px",
          width: 150,
          outline: "none",
        }}
      />
      <button
        onClick={run}
        disabled={loading || !symbol.trim()}
        style={{
          background: loading ? "#1b1d22" : accent,
          border: `1px solid ${accent}`,
          borderRadius: 6,
          color: loading ? sub : "#fff",
          fontSize: 13,
          fontWeight: 600,
          padding: "6px 14px",
          cursor: loading || !symbol.trim() ? "default" : "pointer",
        }}
      >
        {loading ? "Loading…" : "Pull live data"}
      </button>

      {error && <span style={{ color: "#e0524f", fontSize: 12 }}>{error}</span>}

      {applied?.quote && !error && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 14,
            marginLeft: "auto",
            color: "#E2E8F0",
            fontSize: 12,
          }}
        >
          <span style={{ fontWeight: 700 }}>
            {applied.quote.symbol} ${applied.quote.price?.toFixed(2)}
          </span>
          {applied.quote.changePct != null && (
            <span
              style={{
                color: applied.quote.changePct >= 0 ? "#3cb371" : "#e0524f",
              }}
            >
              {applied.quote.changePct >= 0 ? "+" : ""}
              {applied.quote.changePct.toFixed(2)}%
            </span>
          )}
          <span style={{ color: sub }}>
            applied ·{" "}
            {applied.income[0]?.fiscalYear
              ? `FY${applied.income[0].fiscalYear}`
              : "latest"}
          </span>
        </div>
      )}
    </div>
  );
}
