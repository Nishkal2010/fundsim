import { describe, it, expect } from "vitest";
import {
  logReturns,
  simpleReturns,
  annualizedVol,
  annualizedMeanLogReturn,
  gbmDriftFromCloses,
  seriesStats,
  alignReturns,
  correlationMatrix,
  annualizedVols,
  annualizedReturns,
  TRADING_DAYS,
} from "../../quant/marketSeries";

const approx = (a: number, b: number, eps = 1e-9) =>
  expect(Math.abs(a - b)).toBeLessThan(eps);

describe("marketSeries — single-series returns", () => {
  it("computes log and simple returns, skipping the seed price", () => {
    const closes = [100, 110, 99];
    const lr = logReturns(closes);
    const sr = simpleReturns(closes);
    expect(lr).toHaveLength(2);
    approx(lr[0], Math.log(1.1));
    approx(lr[1], Math.log(0.9));
    approx(sr[0], 0.1);
    approx(sr[1], -0.1);
  });

  it("defensively skips non-positive prices in the log series", () => {
    // A zero/negative tick must not produce NaN/Inf log returns.
    const lr = logReturns([100, 0, 105, -3, 110]);
    expect(lr.every((x) => Number.isFinite(x))).toBe(true);
  });

  it("annualized vol scales daily log-return std by √252", () => {
    const closes = [100, 110, 99, 108, 100];
    const raw = logReturns(closes);
    const m = raw.reduce((s, x) => s + x, 0) / raw.length;
    const v = raw.reduce((s, x) => s + (x - m) * (x - m), 0) / (raw.length - 1);
    approx(annualizedVol(closes), Math.sqrt(v) * Math.sqrt(TRADING_DAYS));
  });

  it("GBM drift equals mean-log-return + ½σ² (the lognormal correction)", () => {
    const closes = [100, 103, 101, 107, 104, 109, 112, 108];
    const vol = annualizedVol(closes);
    approx(
      gbmDriftFromCloses(closes),
      annualizedMeanLogReturn(closes) + 0.5 * vol * vol,
    );
  });

  it("seriesStats returns null below 21 observations", () => {
    expect(seriesStats(new Array(20).fill(100))).toBeNull();
    const longSeries = Array.from({ length: 30 }, (_, i) => 100 + i);
    const st = seriesStats(longSeries);
    expect(st).not.toBeNull();
    expect(st!.spot).toBe(129);
    expect(st!.n).toBe(30);
  });
});

describe("marketSeries — multi-asset alignment & correlation", () => {
  const d = (i: number) => String(i).padStart(3, "0");

  it("intersects on shared dates only and derives aligned returns", () => {
    // A: dates 000–029, B: dates 005–034 → overlap 005–029 = 25 dates.
    const a = Array.from({ length: 30 }, (_, i) => ({
      date: d(i),
      close: 100 + i,
    }));
    const b = Array.from({ length: 30 }, (_, i) => ({
      date: d(i + 5),
      close: 200 + i,
    }));
    const aligned = alignReturns([
      { symbol: "A", closes: a },
      { symbol: "B", closes: b },
    ]);
    expect(aligned).not.toBeNull();
    expect(aligned!.symbols).toEqual(["A", "B"]);
    expect(aligned!.dates).toHaveLength(25);
    expect(aligned!.dates[0]).toBe("005");
    expect(aligned!.dates[24]).toBe("029");
    expect(aligned!.returns[0]).toHaveLength(24);
  });

  it("returns null when overlap is too short", () => {
    const a = Array.from({ length: 30 }, (_, i) => ({
      date: d(i),
      close: 100 + i,
    }));
    const b = Array.from({ length: 30 }, (_, i) => ({
      date: d(i + 28),
      close: 100 + i,
    }));
    expect(
      alignReturns([
        { symbol: "A", closes: a },
        { symbol: "B", closes: b },
      ]),
    ).toBeNull();
  });

  it("correlation matrix has unit diagonal, symmetry, and detects ±1", () => {
    // Proportional series → identical simple returns → corr +1.
    // Inversely-moving series → corr −1.
    const base = [100, 110, 99, 108, 100, 95, 101];
    const scaled = base.map((x) => x * 3);
    const inverse = [100];
    for (let i = 1; i < base.length; i++) {
      const r = base[i] / base[i - 1] - 1;
      inverse.push(inverse[i - 1] * (1 - r));
    }
    const rBase = simpleReturns(base);
    const rScaled = simpleReturns(scaled);
    const rInv = simpleReturns(inverse);
    const m = correlationMatrix([rBase, rScaled, rInv]);
    approx(m[0][0], 1);
    approx(m[1][1], 1);
    approx(m[0][1], 1, 1e-6); // perfectly correlated
    approx(m[1][0], m[0][1]); // symmetric
    expect(m[0][2]).toBeLessThan(-0.9); // inverse moves → strong negative
  });

  it("annualized vols/returns scale per-asset return series", () => {
    const r = [
      [0.01, -0.02, 0.015, -0.005],
      [0.0, 0.0, 0.0, 0.0],
    ];
    const vols = annualizedVols(r);
    const rets = annualizedReturns(r);
    expect(vols[1]).toBe(0); // a flat series has zero vol
    approx(rets[1], 0);
    expect(vols[0]).toBeGreaterThan(0);
  });
});

describe("marketSeries — pinned golden literals (lock the constants)", () => {
  // Series [100,110,100]: log returns are exactly [+ln1.1, −ln1.1], so their
  // mean is 0. These hand-derived literals would move if the √252 annualization
  // factor or the ½σ² drift correction were ever changed, catching a silent
  // constant/sign regression that a formula-recomputing test would miss.
  const closes = [100, 110, 100];

  it("annualized vol pins the √252 factor (ln1.1·√504 with n−1 variance)", () => {
    // std of [+ln1.1, −ln1.1] (n−1) = √2·ln1.1; ×√252 = ln1.1·√504.
    approx(annualizedVol(closes), 2.1397087, 1e-5);
  });

  it("GBM drift pins the +½σ² lognormal correction (mean-log = 0 here)", () => {
    // mean log return = 0 → gbmDrift = ½σ²_annual = ½·(ln1.1·√504)². A flipped
    // sign would return −2.28918.
    approx(gbmDriftFromCloses(closes), 2.2891766, 1e-5);
    expect(gbmDriftFromCloses(closes)).toBeGreaterThan(0);
  });

  it("annualized mean log return is exactly 0 for a round-trip series", () => {
    approx(annualizedMeanLogReturn(closes), 0);
  });
});
