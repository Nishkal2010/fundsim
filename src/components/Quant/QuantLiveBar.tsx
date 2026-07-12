import { useState } from "react";
import { useQuantModel } from "../../hooks/useQuantModel";
import { fetchHistory } from "../../lib/marketData";
import {
  QUANT_ACCENT,
  QUANT_BORDER,
  QUANT_DIM,
  PANEL_BORDER,
} from "./QuantLayout";

// Controls-rail widget: pull real daily price history for 1–6 tickers into the
// shared Quant live store. Tabs then render real-data results next to the
// synthetic sandbox. Lives behind the `liveData` flag (caller gates it).
export function QuantLiveBar({
  multi = false,
  hint,
}: {
  multi?: boolean;
  hint?: string;
}) {
  const { live, setLive } = useQuantModel();
  const [raw, setRaw] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setError(null);
    const symbols = raw
      .toUpperCase()
      .split(/[\s,]+/)
      .map((s) => s.trim())
      .filter(Boolean)
      .slice(0, 6);
    if (symbols.length === 0) {
      setError("Enter a ticker");
      return;
    }
    setLoading(true);
    try {
      const data = await fetchHistory(symbols, 365);
      const series = data.series.filter((s) => s.closes.length >= 21);
      if (series.length === 0) {
        setError("No usable history for those tickers");
        setLive(null);
      } else {
        setLive({ series, fetchedAt: Date.now() });
      }
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to load");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div
      className="flex flex-col gap-2 pb-3"
      style={{ borderBottom: `1px solid ${PANEL_BORDER}` }}
    >
      <span
        className="text-xs font-bold uppercase tracking-wide"
        style={{ color: QUANT_ACCENT, letterSpacing: "0.06em" }}
      >
        ◆ Live market data
      </span>
      <div className="flex gap-1.5">
        <input
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          onKeyDown={(e) => e.key === "Enter" && !loading && load()}
          placeholder={multi ? "AAPL, MSFT, GOOGL" : "AAPL"}
          className="flex-1 px-2.5 py-1.5 rounded-md text-sm min-w-0"
          style={{
            background: "#141519",
            border: `1px solid ${PANEL_BORDER}`,
            color: "#ece9e2",
            outline: "none",
          }}
        />
        <button
          onClick={load}
          disabled={loading}
          className="px-3 py-1.5 rounded-md text-xs font-semibold whitespace-nowrap"
          style={{
            background: QUANT_DIM,
            border: `1px solid ${QUANT_BORDER}`,
            color: QUANT_ACCENT,
            cursor: loading ? "wait" : "pointer",
          }}
        >
          {loading ? "…" : "Pull"}
        </button>
      </div>

      {error && (
        <span className="text-xs" style={{ color: "#e0524f" }}>
          {error}
        </span>
      )}

      {live && (
        <div className="flex flex-col gap-1.5">
          <div className="flex flex-wrap gap-1.5">
            {live.series.map((s) => (
              <span
                key={s.symbol}
                className="px-2 py-0.5 rounded text-xs font-semibold"
                style={{
                  background: QUANT_DIM,
                  border: `1px solid ${QUANT_BORDER}`,
                  color: QUANT_ACCENT,
                }}
              >
                {s.symbol}{" "}
                <span style={{ color: "#7d808a" }}>{s.closes.length}d</span>
              </span>
            ))}
          </div>
          <button
            onClick={() => setLive(null)}
            className="text-xs self-start"
            style={{ color: "#7d808a", cursor: "pointer" }}
          >
            Clear · back to synthetic
          </button>
        </div>
      )}

      <span className="text-xs leading-snug" style={{ color: "#7d808a" }}>
        {hint ??
          "Real closes (1y) shown alongside the synthetic model — never replacing it."}
      </span>
    </div>
  );
}
