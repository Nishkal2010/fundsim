// Turn a real daily-close price series into the statistics the Quant engines
// consume. This is the bridge between live market data and the simulators, so
// the conventions are deliberate and documented — a wrong annualization or
// return basis here would silently distort every downstream number.
//
// Two return bases, used on purpose:
//   • LOG returns drive anything that feeds the GBM (path sims, realized vol),
//     because GBM is log-normal: ln(S_t/S_{t-1}) ~ N((μ−σ²/2)Δ, σ²Δ).
//   • SIMPLE returns drive mean-variance portfolio theory (expected return,
//     covariance), the textbook Markowitz basis.
// Mixing them is the classic quant footgun; each function names which it uses.

import { mean, std, correlation } from "./stats";

export const TRADING_DAYS = 252;

// ─── Single-series returns ──────────────────────────────────────────────────

// Continuously-compounded (log) returns. Length n−1. Skips non-positive prices
// defensively (a corporate-action artifact or bad tick would poison the log).
export function logReturns(closes: number[]): number[] {
  const out: number[] = [];
  for (let i = 1; i < closes.length; i++) {
    const a = closes[i - 1];
    const b = closes[i];
    if (a > 0 && b > 0) out.push(Math.log(b / a));
  }
  return out;
}

// Simple (arithmetic) returns. Length n−1.
export function simpleReturns(closes: number[]): number[] {
  const out: number[] = [];
  for (let i = 1; i < closes.length; i++) {
    const a = closes[i - 1];
    if (a > 0) out.push(closes[i] / a - 1);
  }
  return out;
}

// Annualized realized volatility from daily LOG returns: σ = std(r)·√252.
export function annualizedVol(closes: number[], ppy = TRADING_DAYS): number {
  return std(logReturns(closes)) * Math.sqrt(ppy);
}

// Annualized mean LOG return: mean(r)·252. For GBM this is the (μ−σ²/2) term,
// i.e. the realized continuously-compounded growth rate (NOT the GBM drift μ).
export function annualizedMeanLogReturn(
  closes: number[],
  ppy = TRADING_DAYS,
): number {
  return mean(logReturns(closes)) * ppy;
}

// The GBM drift μ that makes a simulated path reproduce this series' realized
// behavior. Since mean(log r) = (μ−σ²/2)Δ, recovering μ adds back ½σ²:
//   μ = mean(log r)·252 + ½·σ²_annual.
// Feed THIS into gbmPath's `mu`, not the raw mean log return, or the simulated
// median drifts low by ½σ² versus the real asset.
export function gbmDriftFromCloses(
  closes: number[],
  ppy = TRADING_DAYS,
): number {
  const vol = annualizedVol(closes, ppy);
  return annualizedMeanLogReturn(closes, ppy) + 0.5 * vol * vol;
}

// Annualized arithmetic return from SIMPLE daily returns: mean(r)·252. This is
// the expected-return basis for mean-variance optimization.
export function annualizedReturnSimple(
  closes: number[],
  ppy = TRADING_DAYS,
): number {
  return mean(simpleReturns(closes)) * ppy;
}

export interface SeriesStats {
  n: number; // number of closes
  spot: number; // most recent close
  annReturnLog: number; // annualized mean log return (realized growth)
  annReturnSimple: number; // annualized arithmetic return (MPT basis)
  annVol: number; // annualized realized vol
  gbmDrift: number; // GBM μ (= annReturnLog + ½σ²)
}

// Full stat pack for one series, or null if too short to be meaningful.
// 20 observations is the floor below which sample vol is noise.
export function seriesStats(
  closes: number[],
  ppy = TRADING_DAYS,
): SeriesStats | null {
  if (closes.length < 21) return null;
  const annVol = annualizedVol(closes, ppy);
  return {
    n: closes.length,
    spot: closes[closes.length - 1],
    annReturnLog: annualizedMeanLogReturn(closes, ppy),
    annReturnSimple: annualizedReturnSimple(closes, ppy),
    annVol,
    gbmDrift: annualizedMeanLogReturn(closes, ppy) + 0.5 * annVol * annVol,
  };
}

// ─── Multi-asset alignment ───────────────────────────────────────────────────

export interface AlignedReturns {
  symbols: string[];
  dates: string[]; // common trading dates used (chronological), length m
  closes: number[][]; // closes[asset][t], aligned to `dates`, length m
  returns: number[][]; // simple returns per asset, length m−1
}

// Align several price series onto the dates they ALL share, then derive the
// aligned simple-return matrix. Correlations/covariances are only valid on a
// common date grid — assets with different listing histories or holidays must
// be intersected first, never zip-padded.
export function alignReturns(
  series: { symbol: string; closes: { date: string; close: number }[] }[],
): AlignedReturns | null {
  const usable = series.filter((s) => s.closes.length > 0);
  if (usable.length === 0) return null;

  // Date → close per asset, then intersect the date sets.
  const maps = usable.map((s) => {
    const m = new Map<string, number>();
    for (const row of s.closes) {
      if (row.close > 0) m.set(row.date, row.close);
    }
    return m;
  });
  let common = [...maps[0].keys()];
  for (let i = 1; i < maps.length; i++) {
    const mi = maps[i];
    common = common.filter((d) => mi.has(d));
  }
  common.sort(); // ISO dates sort chronologically as strings
  if (common.length < 21) return null;

  const closes = maps.map((m) => common.map((d) => m.get(d)!));
  const returns = closes.map((c) => simpleReturns(c));
  return {
    symbols: usable.map((s) => s.symbol),
    dates: common,
    closes,
    returns,
  };
}

// Symmetric correlation matrix from per-asset return series (already aligned).
// Diagonal forced to exactly 1 so Cholesky downstream sees a clean unit
// diagonal despite floating-point dust.
export function correlationMatrix(returnsByAsset: number[][]): number[][] {
  const n = returnsByAsset.length;
  const m: number[][] = Array.from({ length: n }, () => new Array(n).fill(0));
  for (let i = 0; i < n; i++) {
    m[i][i] = 1;
    for (let j = i + 1; j < n; j++) {
      const c = correlation(returnsByAsset[i], returnsByAsset[j]);
      m[i][j] = c;
      m[j][i] = c;
    }
  }
  return m;
}

// Annualized vols per asset from SIMPLE returns (MPT basis): std(r)·√252.
export function annualizedVols(
  returnsByAsset: number[][],
  ppy = TRADING_DAYS,
): number[] {
  return returnsByAsset.map((r) => std(r) * Math.sqrt(ppy));
}

// Annualized arithmetic returns per asset (MPT basis): mean(r)·252.
export function annualizedReturns(
  returnsByAsset: number[][],
  ppy = TRADING_DAYS,
): number[] {
  return returnsByAsset.map((r) => mean(r) * ppy);
}
