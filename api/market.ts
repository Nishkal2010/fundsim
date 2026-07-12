/* eslint-disable @typescript-eslint/no-explicit-any */

// Market-data proxy. Same security posture as api/chat.ts: origin-locked,
// rate-limited, and the only thing that ever holds the upstream API keys.
// Stack note: this is a Vercel serverless handler (NOT Express). Caching is
// Vercel's edge CDN via Cache-Control s-maxage — free, cross-instance, no Redis.
// A warm-instance in-memory layer sits in front to protect the FMP free-tier
// quota even within the edge TTL.
//
// FMP API: uses the "stable" API (financialmodelingprep.com/stable/*). The old
// /api/v3 + /api/v4 endpoints were retired 2025-08-31 and return a Legacy error
// for keys created after that date. Stable uses ?symbol=X query params, and
// quote no longer carries pe/sharesOutstanding (those come from income/ratios).

const FMP_BASE = "https://financialmodelingprep.com/stable";
const FRED_BASE = "https://api.stlouisfed.org/fred";

const ALLOWED_ORIGINS = new Set<string>([
  "https://fundsimulate.com",
  "https://www.fundsimulate.com",
  "http://localhost:5200",
  "http://127.0.0.1:5200",
]);
const ALLOWED_ORIGIN_SUFFIX = ".vercel.app";
const ALLOWED_ORIGIN_SUFFIX_SLUG = "fundsim";

const ALLOWED_TYPES = new Set([
  "quote",
  "financials",
  "company",
  "peers",
  "rates",
  "bundle",
  "history", // daily close series (1–6 tickers) for the Quant track
  "multiples", // peer EV/EBITDA + P/E medians for IB deal scoring
]);

// Tickers only: letters plus . and - (BRK.B, RDS-A). Strict — symbol is
// interpolated into the upstream URL, so this is the SSRF boundary.
const SYMBOL_RE = /^[A-Za-z][A-Za-z.\-]{0,9}$/;

// Per-IP rate limit (warm-instance only, like chat.ts). Cheap abuse brake.
const RATE_LIMIT_WINDOW_MS = 60_000;
const RATE_LIMIT_MAX = 40;
const rateBuckets = new Map<string, { count: number; resetAt: number }>();

function rateLimit(ip: string): boolean {
  const now = Date.now();
  let b = rateBuckets.get(ip);
  if (!b || b.resetAt < now) {
    b = { count: 0, resetAt: now + RATE_LIMIT_WINDOW_MS };
    rateBuckets.set(ip, b);
  }
  b.count += 1;
  return b.count <= RATE_LIMIT_MAX;
}

// Warm-instance response cache. Keyed by upstream call; TTL by data volatility.
const TTL = { quote: 300_000, financials: 86_400_000, rates: 3_600_000 };
const memCache = new Map<string, { at: number; ttl: number; data: any }>();
function cacheGet(key: string): any | null {
  const e = memCache.get(key);
  if (!e) return null;
  if (Date.now() - e.at > e.ttl) {
    memCache.delete(key);
    return null;
  }
  return e.data;
}
function cacheSet(key: string, data: any, ttl: number) {
  if (memCache.size > 2000) memCache.clear();
  memCache.set(key, { at: Date.now(), ttl, data });
}

function isAllowedOrigin(origin: string | undefined): boolean {
  // Browsers omit Origin on SAME-ORIGIN GET requests (our normal case), and
  // non-browser clients can omit/spoof it freely — so origin-locking only ever
  // blocks CROSS-site browser calls, which always carry a real Origin. An
  // absent Origin is therefore same-origin or a non-browser client; allow it
  // (the API key stays server-side and the rate limiter handles abuse). Only a
  // present-but-unlisted Origin is a genuine cross-site call worth rejecting.
  if (!origin) return true;
  if (ALLOWED_ORIGINS.has(origin)) return true;
  try {
    const host = new URL(origin).host;
    return (
      host.endsWith(ALLOWED_ORIGIN_SUFFIX) &&
      host.includes(ALLOWED_ORIGIN_SUFFIX_SLUG)
    );
  } catch {
    return false;
  }
}

function getClientIp(req: any): string {
  const realIp = req.headers["x-real-ip"];
  if (typeof realIp === "string" && realIp.trim()) return realIp.trim();
  const fwd = req.headers["x-forwarded-for"];
  if (typeof fwd === "string" && fwd.length > 0) {
    const parts = fwd.split(",");
    const rightmost = parts[parts.length - 1].trim();
    if (rightmost) return rightmost;
  }
  return req.socket?.remoteAddress ?? "unknown";
}

// path already carries its query (e.g. "/quote?symbol=AAPL"); we append the key.
async function fmpGet(path: string, ttl: number): Promise<any> {
  const key = process.env.FMP_API_KEY;
  if (!key) throw new Error("FMP_API_KEY not configured");
  const sep = path.includes("?") ? "&" : "?";
  const url = `${FMP_BASE}${path}${sep}apikey=${key}`;
  const cacheKey = `fmp:${path}`;
  const cached = cacheGet(cacheKey);
  if (cached !== null) return cached;
  const r = await fetch(url, { signal: AbortSignal.timeout(10_000) });
  if (!r.ok) throw new Error(`FMP ${r.status}`);
  const data = await r.json();
  // Stable returns an {"Error Message": ...} object on auth/endpoint problems.
  if (data && !Array.isArray(data) && data["Error Message"]) {
    throw new Error(`FMP: ${data["Error Message"]}`);
  }
  cacheSet(cacheKey, data, ttl);
  return data;
}

async function fredLatest(seriesId: string): Promise<number | null> {
  const key = process.env.FRED_API_KEY;
  if (!key) return null;
  const cacheKey = `fred:${seriesId}`;
  const cached = cacheGet(cacheKey);
  if (cached !== null) return cached;
  const url =
    `${FRED_BASE}/series/observations?series_id=${seriesId}` +
    `&sort_order=desc&limit=1&api_key=${key}&file_type=json`;
  try {
    const r = await fetch(url, { signal: AbortSignal.timeout(10_000) });
    if (!r.ok) throw new Error(`FRED ${r.status}`);
    const j = await r.json();
    const raw = j?.observations?.[0]?.value;
    const v = raw && raw !== "." ? parseFloat(raw) : null;
    cacheSet(cacheKey, v, TTL.rates);
    return v;
  } catch {
    return null;
  }
}

function median(values: number[]): number | null {
  const v = values.filter((x) => Number.isFinite(x)).sort((a, b) => a - b);
  if (!v.length) return null;
  const mid = Math.floor(v.length / 2);
  return v.length % 2 ? v[mid] : (v[mid - 1] + v[mid]) / 2;
}

// ── Normalizers: FMP stable schema → clean shapes the frontend owns ─────────
function normQuote(raw: any) {
  const q = Array.isArray(raw) ? raw[0] : raw;
  if (!q) return null;
  return {
    symbol: q.symbol,
    name: q.name ?? null,
    price: q.price ?? null,
    change: q.change ?? null,
    changePct: q.changePercentage ?? null, // stable renamed from changesPercentage
    marketCap: q.marketCap ?? null,
    pe: null as number | null, // not in stable quote — filled from ratios
    eps: null as number | null, // not in stable quote — filled from income
    sharesOutstanding: null as number | null, // filled from income (weightedAvgShsOutDil)
    volume: q.volume ?? null,
  };
}

function normIncome(raw: any) {
  if (!Array.isArray(raw)) return [];
  return raw.map((y: any) => ({
    fiscalYear: y.fiscalYear ?? y.date ?? null,
    date: y.date ?? null,
    revenue: y.revenue ?? null,
    ebitda: y.ebitda ?? null,
    ebit: y.ebit ?? y.operatingIncome ?? null,
    netIncome: y.netIncome ?? null,
    incomeBeforeTax: y.incomeBeforeTax ?? null,
    incomeTaxExpense: y.incomeTaxExpense ?? null,
  }));
}

async function getBundle(symbol: string, wantPeers: boolean) {
  // Core fetches in parallel; each is independently best-effort so one
  // failure (e.g. a private company missing cash-flow) never sinks the bundle.
  const [quoteRaw, profileRaw, incomeRaw, balanceRaw, cashflowRaw, ratiosRaw] =
    await Promise.all([
      fmpGet(`/quote?symbol=${symbol}`, TTL.quote).catch(() => null),
      fmpGet(`/profile?symbol=${symbol}`, TTL.financials).catch(() => null),
      fmpGet(
        `/income-statement?symbol=${symbol}&period=annual&limit=5`,
        TTL.financials,
      ).catch(() => null),
      fmpGet(
        `/balance-sheet-statement?symbol=${symbol}&period=annual&limit=1`,
        TTL.financials,
      ).catch(() => null),
      fmpGet(
        `/cash-flow-statement?symbol=${symbol}&period=annual&limit=1`,
        TTL.financials,
      ).catch(() => null),
      fmpGet(`/ratios?symbol=${symbol}&limit=1`, TTL.financials).catch(
        () => null,
      ),
    ]);

  const profile = Array.isArray(profileRaw) ? profileRaw[0] : null;
  const balance = Array.isArray(balanceRaw) ? balanceRaw[0] : null;
  const cashflow = Array.isArray(cashflowRaw) ? cashflowRaw[0] : null;
  const ratios = Array.isArray(ratiosRaw) ? ratiosRaw[0] : null;
  const income = normIncome(incomeRaw);
  const incomeRaw0 = Array.isArray(incomeRaw) ? incomeRaw[0] : null;

  const quote = normQuote(quoteRaw);
  // Stable quote lacks shares/pe/eps — backfill from income + ratios.
  if (quote) {
    if (incomeRaw0) {
      quote.sharesOutstanding =
        incomeRaw0.weightedAverageShsOutDil ??
        incomeRaw0.weightedAverageShsOut ??
        null;
      quote.eps = incomeRaw0.epsDiluted ?? incomeRaw0.eps ?? null;
    }
    if (ratios) quote.pe = ratios.priceToEarningsRatio ?? null;
  }

  let peers: { symbols: string[]; medianPE: number | null } | null = null;
  if (wantPeers) {
    try {
      const peerRaw = await fmpGet(
        `/stock-peers?symbol=${symbol}`,
        TTL.financials,
      );
      // stable stock-peers → [{symbol, companyName, price, mktCap}]
      const list: string[] = (Array.isArray(peerRaw) ? peerRaw : [])
        .map((p: any) => p.symbol)
        .filter(Boolean)
        .slice(0, 8);
      if (list.length) peers = { symbols: list, medianPE: null };
    } catch {
      peers = null;
    }
  }

  return {
    symbol,
    quote,
    profile: profile
      ? {
          companyName: profile.companyName ?? null,
          sector: profile.sector ?? null,
          industry: profile.industry ?? null,
          beta: profile.beta ?? null,
          currency: profile.currency ?? null,
        }
      : null,
    income,
    balanceLatest: balance
      ? {
          totalDebt: balance.totalDebt ?? null,
          cash:
            balance.cashAndCashEquivalents ??
            balance.cashAndShortTermInvestments ??
            null,
          netDebt: balance.netDebt ?? null,
        }
      : null,
    cashflowLatest: cashflow
      ? { freeCashFlow: cashflow.freeCashFlow ?? null }
      : null,
    ratios: ratios
      ? {
          evToEbitda: ratios.enterpriseValueMultiple ?? null,
          pe: ratios.priceToEarningsRatio ?? null,
          effectiveTaxRate: ratios.effectiveTaxRate ?? null,
        }
      : null,
    peers,
  };
}

async function getRates() {
  // ICE BofA: the ...EY series are effective YIELDS (use for cost-of-debt);
  // the base series are option-adjusted SPREADS already (don't subtract treasury).
  const [
    treasury10Y,
    treasury2Y,
    fedFunds,
    corpYieldIG,
    corpYieldHY,
    spreadIG,
    spreadHY,
    gdp,
    cpi,
    unrate,
  ] = await Promise.all([
    fredLatest("DGS10"),
    fredLatest("DGS2"),
    fredLatest("DFF"),
    fredLatest("BAMLC0A0CMEY"), // IG corporate effective yield (~5%)
    fredLatest("BAMLH0A0HYM2EY"), // HY corporate effective yield (~7%)
    fredLatest("BAMLC0A0CM"), // IG option-adjusted spread (~0.7%)
    fredLatest("BAMLH0A0HYM2"), // HY option-adjusted spread (~2.6%)
    fredLatest("A191RL1Q225SBEA"), // real GDP growth, % (annualized)
    fredLatest("CPIAUCSL"),
    fredLatest("UNRATE"),
  ]);
  const num = (x: number | null) => (typeof x === "number" ? x : null);
  return {
    treasury10Y: num(treasury10Y),
    treasury2Y: num(treasury2Y),
    fedFunds: num(fedFunds),
    corpYieldIG: num(corpYieldIG),
    corpYieldHY: num(corpYieldHY),
    gdpGrowth: num(gdp),
    cpi: num(cpi),
    unemployment: num(unrate),
    creditSpreadIG: num(spreadIG),
    creditSpreadHY: num(spreadHY),
  };
}

// Daily close series for 1–6 tickers, bounded to `days` of history. FMP's
// "light" EOD endpoint returns newest-first {date, price}; we reverse to
// chronological so the client's return/vol math reads left-to-right. Each
// symbol is best-effort: a bad ticker yields an empty series, not a 500.
async function getHistory(symbols: string[], days: number) {
  const to = new Date();
  const from = new Date(to.getTime() - days * 86_400_000);
  const fromS = from.toISOString().slice(0, 10);
  const toS = to.toISOString().slice(0, 10);
  const series = await Promise.all(
    symbols.map(async (sym) => {
      const raw = await fmpGet(
        `/historical-price-eod/light?symbol=${sym}&from=${fromS}&to=${toS}`,
        TTL.rates, // prices revalidate ~hourly; edge SWR carries stale safely
      ).catch(() => null);
      const rows = Array.isArray(raw) ? raw : [];
      const closes = rows
        .map((r: any) => ({ date: r.date as string, close: r.price as number }))
        .filter((r) => typeof r.close === "number" && Number.isFinite(r.close))
        .reverse(); // newest-first → chronological
      return { symbol: sym, closes };
    }),
  );
  return { series };
}

// Peer-multiple snapshot for a ticker: the company's own EV/EBITDA + P/E, its
// peer set (capped at 6), and the medians across peers. This is the real
// "sector benchmark multiple" that anchors the IB comps valuation — fetched
// only when the IB sim asks for it (each peer costs one FMP ratios call, so
// it's memo-cached 24h to protect the free-tier quota).
async function getMultiples(symbol: string) {
  const [selfRatios, profileRaw, peerRaw] = await Promise.all([
    fmpGet(`/ratios?symbol=${symbol}&limit=1`, TTL.financials).catch(
      () => null,
    ),
    fmpGet(`/profile?symbol=${symbol}`, TTL.financials).catch(() => null),
    fmpGet(`/stock-peers?symbol=${symbol}`, TTL.financials).catch(() => null),
  ]);
  const self0 = Array.isArray(selfRatios) ? selfRatios[0] : null;
  const profile = Array.isArray(profileRaw) ? profileRaw[0] : null;
  const peerSyms: string[] = (Array.isArray(peerRaw) ? peerRaw : [])
    .map((p: any) => p.symbol)
    .filter((s: any) => typeof s === "string" && SYMBOL_RE.test(s))
    .slice(0, 6);
  const peerRatios = await Promise.all(
    peerSyms.map((s) =>
      fmpGet(`/ratios?symbol=${s}&limit=1`, TTL.financials)
        .then((r: any) => (Array.isArray(r) ? r[0] : null))
        .catch(() => null),
    ),
  );
  // EV/EBITDA and P/E can come back negative (loss-making / net-cash); only
  // positive multiples are economically meaningful as a benchmark.
  const evMult = (r: any) =>
    r &&
    typeof r.enterpriseValueMultiple === "number" &&
    r.enterpriseValueMultiple > 0
      ? r.enterpriseValueMultiple
      : null;
  const peMult = (r: any) =>
    r &&
    typeof r.priceToEarningsRatio === "number" &&
    r.priceToEarningsRatio > 0
      ? r.priceToEarningsRatio
      : null;
  const peers = peerSyms.map((s, i) => ({
    symbol: s,
    evToEbitda: evMult(peerRatios[i]),
    pe: peMult(peerRatios[i]),
  }));
  const evValues = peers
    .map((p) => p.evToEbitda)
    .filter((x): x is number => x != null);
  const peValues = peers.map((p) => p.pe).filter((x): x is number => x != null);
  return {
    symbol,
    sector: profile?.sector ?? null,
    self: { evToEbitda: evMult(self0), pe: peMult(self0) },
    peers,
    medianEvToEbitda: median(evValues),
    medianPE: median(peValues),
  };
}

export default async function handler(req: any, res: any) {
  const origin = req.headers.origin as string | undefined;
  const allowed = isAllowedOrigin(origin);

  if (allowed && origin) {
    res.setHeader("Access-Control-Allow-Origin", origin);
    res.setHeader("Vary", "Origin");
  }
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(allowed ? 204 : 403).end();
  if (req.method !== "GET")
    return res.status(405).json({ error: "Method not allowed" });
  if (!allowed) return res.status(403).json({ error: "Origin not allowed" });
  if (!rateLimit(getClientIp(req)))
    return res.status(429).json({ error: "Rate limit exceeded" });

  // Parse query from the raw URL (handler may run before query parsing in dev).
  const url = new URL(req.url, "http://localhost");
  const type = url.searchParams.get("type") ?? "";
  if (!ALLOWED_TYPES.has(type))
    return res.status(400).json({ error: "Invalid type" });

  try {
    if (type === "rates") {
      const data = await getRates();
      res.setHeader(
        "Cache-Control",
        "public, s-maxage=3600, stale-while-revalidate=86400",
      );
      return res.status(200).json({ rates: data });
    }

    // history takes a `symbols` list (1–6) rather than a single symbol.
    if (type === "history") {
      const rawSyms = (
        url.searchParams.get("symbols") ??
        url.searchParams.get("symbol") ??
        ""
      ).toUpperCase();
      const symbols = rawSyms
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (
        symbols.length === 0 ||
        symbols.length > 6 ||
        !symbols.every((s) => SYMBOL_RE.test(s))
      )
        return res.status(400).json({ error: "Invalid symbols" });
      const daysRaw = parseInt(url.searchParams.get("days") ?? "365", 10);
      const days = Number.isFinite(daysRaw)
        ? Math.min(1100, Math.max(30, daysRaw))
        : 365;
      const data = await getHistory(symbols, days);
      res.setHeader(
        "Cache-Control",
        "public, s-maxage=3600, stale-while-revalidate=86400",
      );
      return res.status(200).json(data);
    }

    const symbol = (url.searchParams.get("symbol") ?? "").toUpperCase();
    if (!SYMBOL_RE.test(symbol))
      return res.status(400).json({ error: "Invalid symbol" });

    // bundle = company financials + rates in one round-trip (DCF/LBO/etc. need
    // both). Quote freshness drives the edge TTL; financials are memo-cached 24h.
    if (type === "bundle") {
      const [company, rates] = await Promise.all([
        getBundle(symbol, true),
        getRates(),
      ]);
      res.setHeader(
        "Cache-Control",
        "public, s-maxage=300, stale-while-revalidate=86400",
      );
      return res.status(200).json({ ...company, rates });
    }

    if (type === "multiples") {
      const data = await getMultiples(symbol);
      res.setHeader(
        "Cache-Control",
        "public, s-maxage=21600, stale-while-revalidate=86400",
      );
      return res.status(200).json(data);
    }

    if (type === "quote") {
      const raw = await fmpGet(`/quote?symbol=${symbol}`, TTL.quote);
      res.setHeader(
        "Cache-Control",
        "public, s-maxage=300, stale-while-revalidate=3600",
      );
      return res.status(200).json({ symbol, quote: normQuote(raw) });
    }

    // company | financials | peers → reuse the bundle assembler
    const company = await getBundle(symbol, type !== "financials");
    res.setHeader(
      "Cache-Control",
      "public, s-maxage=21600, stale-while-revalidate=86400",
    );
    return res.status(200).json(company);
  } catch (err: any) {
    console.error("[market] error", type, err?.message);
    if (err?.message?.includes("not configured"))
      return res.status(500).json({ error: "Service not configured" });
    return res.status(503).json({ error: "Market data unavailable" });
  }
}
