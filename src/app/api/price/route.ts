import { NextResponse } from "next/server";

// Real NVDA price move from free public sources (no API key): Yahoo Finance
// chart API first, Stooq CSV fallback. Returns { ok:false } if both fail —
// the UI then shows the clearly-labelled demo case. Never fabricates "live".
export const dynamic = "force-dynamic";

async function fromYahoo() {
  const res = await fetch(
    "https://query1.finance.yahoo.com/v8/finance/chart/NVDA?interval=1d&range=1d",
    { cache: "no-store", signal: AbortSignal.timeout(6000), headers: { "User-Agent": "Mozilla/5.0" } }
  );
  if (!res.ok) throw new Error(`yahoo ${res.status}`);
  const json = await res.json();
  const meta = json?.chart?.result?.[0]?.meta;
  const price = meta?.regularMarketPrice;
  const prev = meta?.chartPreviousClose ?? meta?.previousClose;
  if (typeof price !== "number" || typeof prev !== "number" || prev <= 0) throw new Error("yahoo parse");
  const asOf = meta?.regularMarketTime
    ? new Date(meta.regularMarketTime * 1000).toISOString().slice(0, 16).replace("T", " ") + " UTC"
    : "today";
  return { price, changePct: Math.round(((price - prev) / prev) * 10000) / 100, source: "Yahoo Finance", asOf };
}

async function fromStooq() {
  const res = await fetch("https://stooq.com/q/l/?s=nvda.us&f=sd2t2ohlcv&h&e=csv", {
    cache: "no-store",
    signal: AbortSignal.timeout(6000),
  });
  if (!res.ok) throw new Error(`stooq ${res.status}`);
  const lines = (await res.text()).trim().split("\n");
  if (lines.length < 2) throw new Error("stooq empty");
  const cols = lines[1].split(","); // Symbol,Date,Time,Open,High,Low,Close,Volume
  const open = parseFloat(cols[3]);
  const close = parseFloat(cols[6]);
  if (!isFinite(open) || !isFinite(close) || open <= 0) throw new Error("stooq parse");
  return {
    price: close,
    changePct: Math.round(((close - open) / open) * 10000) / 100,
    source: "Stooq",
    asOf: `${cols[1]} ${cols[2]}`,
  };
}

export async function GET() {
  for (const fn of [fromYahoo, fromStooq]) {
    try {
      const r = await fn();
      return NextResponse.json({ ok: true, symbol: "NVDA", ...r });
    } catch { /* try next source */ }
  }
  return NextResponse.json({ ok: false });
}
