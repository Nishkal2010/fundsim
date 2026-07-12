/**
 * Typed client for the /api/market serverless proxy.
 *
 * The proxy returns raw figures in the source currency's base units (USD, not
 * millions). Simulators that model in millions must divide — use `toM()`.
 */

export interface MarketQuote {
  symbol: string;
  name: string | null;
  price: number | null;
  change: number | null;
  changePct: number | null;
  marketCap: number | null;
  pe: number | null;
  eps: number | null;
  sharesOutstanding: number | null;
  volume: number | null;
}

export interface IncomeYear {
  fiscalYear: string | null;
  date: string | null;
  revenue: number | null;
  ebitda: number | null;
  ebit: number | null;
  netIncome: number | null;
  incomeBeforeTax: number | null;
  incomeTaxExpense: number | null;
}

export interface MarketRates {
  treasury10Y: number | null;
  treasury2Y: number | null;
  fedFunds: number | null;
  corpYieldIG: number | null;
  corpYieldHY: number | null;
  gdpGrowth: number | null;
  cpi: number | null;
  unemployment: number | null;
  creditSpreadIG: number | null;
  creditSpreadHY: number | null;
}

export interface MarketBundle {
  symbol: string;
  quote: MarketQuote | null;
  profile: {
    companyName: string | null;
    sector: string | null;
    industry: string | null;
    beta: number | null;
    currency: string | null;
  } | null;
  income: IncomeYear[];
  balanceLatest: {
    totalDebt: number | null;
    cash: number | null;
    netDebt: number | null;
  } | null;
  cashflowLatest: { freeCashFlow: number | null } | null;
  ratios: {
    evToEbitda: number | null;
    pe: number | null;
    effectiveTaxRate: number | null;
  } | null;
  peers: { symbols: string[]; medianPE: number | null } | null;
  rates: MarketRates;
}

// One ticker's daily close series, chronological (oldest → newest).
export interface PriceSeries {
  symbol: string;
  closes: { date: string; close: number }[];
}

export interface MarketHistory {
  series: PriceSeries[];
}

// Peer-multiple snapshot powering the IB comps anchor.
export interface MarketMultiples {
  symbol: string;
  sector: string | null;
  self: { evToEbitda: number | null; pe: number | null };
  peers: { symbol: string; evToEbitda: number | null; pe: number | null }[];
  medianEvToEbitda: number | null;
  medianPE: number | null;
}

const BASE = "/api/market";

async function getJSON<T>(url: string): Promise<T> {
  const r = await fetch(url);
  if (!r.ok) {
    const body = (await r.json().catch(() => ({}))) as { error?: string };
    throw new Error(body.error || `Request failed (${r.status})`);
  }
  return r.json() as Promise<T>;
}

export function fetchBundle(symbol: string): Promise<MarketBundle> {
  return getJSON<MarketBundle>(
    `${BASE}?type=bundle&symbol=${encodeURIComponent(symbol)}`,
  );
}

export function fetchRates(): Promise<{ rates: MarketRates }> {
  return getJSON<{ rates: MarketRates }>(`${BASE}?type=rates`);
}

/** Daily close history for 1–6 tickers (Quant track). `days` is clamped 30–1100 server-side. */
export function fetchHistory(
  symbols: string[],
  days = 365,
): Promise<MarketHistory> {
  const list = symbols.map((s) => encodeURIComponent(s)).join(",");
  return getJSON<MarketHistory>(
    `${BASE}?type=history&symbols=${list}&days=${days}`,
  );
}

/** Peer EV/EBITDA + P/E medians for a ticker (IB comps anchor). */
export function fetchMultiples(symbol: string): Promise<MarketMultiples> {
  return getJSON<MarketMultiples>(
    `${BASE}?type=multiples&symbol=${encodeURIComponent(symbol)}`,
  );
}

/** Raw base units → millions (the unit most simulators model in). */
export function toM(n: number | null | undefined): number | null {
  return typeof n === "number" && Number.isFinite(n) ? n / 1e6 : null;
}

/** Effective tax rate from the latest income year, clamped to a sane 0–50%. */
export function effectiveTaxRate(income: IncomeYear[]): number | null {
  const y = income[0];
  if (!y || !y.incomeBeforeTax || !y.incomeTaxExpense) return null;
  const rate = (y.incomeTaxExpense / y.incomeBeforeTax) * 100;
  return rate > 0 && rate < 50 ? +rate.toFixed(1) : null;
}

/** Annualized revenue CAGR (%) across the returned income years. */
export function revenueCAGR(income: IncomeYear[]): number | null {
  const revs = income
    .map((y) => y.revenue)
    .filter((r): r is number => typeof r === "number" && r > 0);
  if (revs.length < 2) return null;
  // income[] is newest-first, so end is index 0, start is the last element.
  const end = revs[0];
  const start = revs[revs.length - 1];
  const years = revs.length - 1;
  return +((Math.pow(end / start, 1 / years) - 1) * 100).toFixed(1);
}
