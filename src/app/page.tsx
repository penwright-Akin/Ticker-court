"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import OnchainPanel from "../components/OnchainPanel";
import { CourtSplash, VerdictFlip } from "../components/Court3D";
import {
  ArrowUpIcon, CheckIcon, FlameIcon, FolderIcon, GavelIcon,
  ImageIcon, ScaleIcon, StarIcon,
} from "../components/Icons";

/* Ticker Court — redesigned per ticker-court-design-study.md spec.
   Honest v1: points only, no betting, no token, no fake payouts.
   Seed content carries one quiet honest line per screen, never as real users. */

type Tab = "trial" | "memes" | "judge" | "cases" | "rewards";
type Side = "pros" | "def";

interface Meme { id: string; side: Side; text: string; author: string; votes: number; example?: boolean }
interface State {
  vote: "guilty" | "free" | null;
  points: number;
  streak: number;
  lastVisit: string;
  jurorId: string;
  myMemes: Meme[];
  upvoted: string[];
  nominate: string | null;
  treasury: string | null;
  invited: boolean;
  shared: boolean;
}

const KEY = "ticker-court-v1";
// Seed jury for the demo case — disclosed in one caption line, never as real users.
const SEED_GUILTY = 1208;
const SEED_FREE = 740;

const SEED_MEMES: Meme[] = [
  { id: "ex1", side: "pros", text: "NVDA pumped before earnings and I was still holding cash. Lock him up.", author: "@degenlawyer", votes: 124, example: true },
  { id: "ex2", side: "def", text: "Earnings were just too strong. Free my ticker.", author: "@scalpsniper", votes: 98, example: true },
  { id: "ex3", side: "pros", text: "Your honour, the chart went vertical. VERTICAL. Nobody innocent does that.", author: "@memelaw", votes: 76, example: true },
];

const NOMINEES = [
  { ticker: "TSLA", charge: "CEO tweeting through the earnings call again", seed: 412 },
  { ticker: "COIN", charge: "Pumping every time Bitcoin sneezes", seed: 358 },
  { ticker: "HOOD", charge: "Making options look like a video game", seed: 264 },
  { ticker: "AAPL", charge: "Selling the same phone for the 9th year", seed: 197 },
];

const TREASURY = [
  { id: "bounty", label: "Fund a meme bounty for the winning side", seed: 531 },
  { id: "jurors", label: "Reward the top jurors this week", seed: 402 },
  { id: "basket", label: "Buy the stock basket the jury voted for", seed: 298 },
];

const ARCHIVE = [
  { ticker: "COIN", charge: "Pumped 18% on a Bitcoin headline", verdict: "GUILTY", cls: "g", split: "71% guilty" },
  { ticker: "TSLA", charge: "CEO posted memes during market hours", verdict: "ACQUITTED", cls: "a", split: "64% free" },
  { ticker: "HOOD", charge: "Options confetti incident", verdict: "MEME EXILE", cls: "e", split: "83% guilty" },
  { ticker: "AAPL", charge: "Charging cable sold separately", verdict: "GUILTY", cls: "g", split: "58% guilty" },
];

const ROASTS_GUILTY = [
  "The pump was real, the memes were devastating, and the defense had nothing. NVDA is cooked.",
  "Your honour has seen the chart. It went vertical. Case closed, bring the handcuffs.",
  "Even the CEO's leather jacket couldn't save him today.",
];
const ROASTS_FREE = [
  "The jury has spoken: earnings were simply too strong. Free my ticker.",
  "Not guilty. The prosecution brought memes, the defense brought receipts.",
  "NVDA walks free. The court apologises for the inconvenience, king.",
];

function todayStr() { return new Date().toISOString().slice(0, 10); }

function loadState(): State {
  const base: State = {
    vote: null, points: 0, streak: 1, lastVisit: todayStr(),
    jurorId: "juror-" + Math.random().toString(36).slice(2, 8),
    myMemes: [], upvoted: [], nominate: null, treasury: null,
    invited: false, shared: false,
  };
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) return base;
    const s = { ...base, ...JSON.parse(raw) } as State;
    const today = todayStr();
    if (s.lastVisit !== today) {
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      s.streak = s.lastVisit === yesterday ? s.streak + 1 : 1;
      s.lastVisit = today;
    }
    return s;
  } catch { return base; }
}

export default function Home() {
  const [tab, setTab] = useState<Tab>("trial");
  const [s, setS] = useState<State | null>(null);
  const [toast, setToast] = useState("");
  const [memeText, setMemeText] = useState("");
  const [memeSide, setMemeSide] = useState<Side>("pros");
  const [price, setPrice] = useState<{ ok: boolean; changePct?: number; price?: number; source?: string; asOf?: string } | null>(null);
  const [now, setNow] = useState(Date.now());
  const [splashDone, setSplashDone] = useState(false);
  const toastTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setS(loadState());
    const t = new URLSearchParams(window.location.search).get("tab");
    if (t === "memes" || t === "judge" || t === "cases" || t === "rewards" || t === "trial") setTab(t);
    // 3D "Court is in session" splash: one flip, 1.2s max, then dismiss.
    const splashTimer = setTimeout(() => setSplashDone(true), 1200);
    return () => clearTimeout(splashTimer);
  }, []);
  useEffect(() => { if (s) localStorage.setItem(KEY, JSON.stringify(s)); }, [s]);
  useEffect(() => {
    fetch("/api/price").then((r) => r.json()).then(setPrice).catch(() => setPrice({ ok: false }));
    const t = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(t);
  }, []);

  function showToast(msg: string) {
    setToast(msg);
    if (toastTimer.current) clearTimeout(toastTimer.current);
    toastTimer.current = setTimeout(() => setToast(""), 2600);
  }

  const guiltyCount = SEED_GUILTY + (s?.vote === "guilty" ? 1 : 0);
  const freeCount = SEED_FREE + (s?.vote === "free" ? 1 : 0);
  const guiltyPct = Math.round((guiltyCount / (guiltyCount + freeCount)) * 100);
  const isGuilty = guiltyPct >= 50;

  const verdictAt = useMemo(() => {
    const d = new Date(); d.setUTCHours(23, 59, 59, 999); return d.getTime();
  }, []);
  const remain = Math.max(0, verdictAt - now);
  const hh = Math.floor(remain / 3600000), mm = Math.floor((remain % 3600000) / 60000), ss = Math.floor((remain % 60000) / 1000);

  if (!s || !splashDone) return <CourtSplash />;

  const allMemes = [...s.myMemes, ...SEED_MEMES].sort((a, b) => (b.votes + (s.upvoted.includes(b.id) ? 1 : 0)) - (a.votes + (s.upvoted.includes(a.id) ? 1 : 0)));
  const filedPros = s.myMemes.some((m) => m.side === "pros");
  const roast = (isGuilty ? ROASTS_GUILTY : ROASTS_FREE)[guiltyPct % 3];
  const inviteLink = typeof window !== "undefined" ? `${window.location.origin}/?ref=${s.jurorId}` : `/?ref=${s.jurorId}`;

  function castVote(v: "guilty" | "free") {
    if (s!.vote) { showToast("One vote per juror — yours is locked"); return; }
    setS({ ...s!, vote: v, points: s!.points + 50 });
    showToast("+50 pts · Vote locked in");
  }
  function fileMeme() {
    const text = memeText.trim();
    if (text.length < 8) { showToast("Write a proper exhibit first"); return; }
    const meme: Meme = { id: "me-" + Date.now(), side: memeSide, text, author: "you (" + s!.jurorId + ")", votes: 0 };
    setS({ ...s!, myMemes: [meme, ...s!.myMemes], points: s!.points + 30 });
    setMemeText("");
    showToast("+30 pts · Exhibit filed");
  }
  function upvote(id: string) {
    if (s!.upvoted.includes(id)) { showToast("Already voted on this exhibit"); return; }
    setS({ ...s!, upvoted: [...s!.upvoted, id], points: s!.points + 5 });
    showToast("+5 pts · Jury vote counted");
  }
  async function shareVerdict() {
    const text = `TICKER COURT VERDICT\nNVDA: ${isGuilty ? "GUILTY" : "ACQUITTED"} (${guiltyPct}% guilty)\n"${roast}"\nThe community is the jury. Join the next trial:`;
    try {
      if (navigator.share) { await navigator.share({ title: "Ticker Court verdict", text, url: window.location.href }); }
      else { await navigator.clipboard.writeText(text + "\n" + window.location.href); showToast("Verdict copied — paste it anywhere"); }
      if (!s!.shared) { setS({ ...s!, shared: true, points: s!.points + 20 }); }
    } catch { /* user cancelled share */ }
  }
  function downloadCard() {
    // One 3:2 share layout: stamp, ticker, %, URL — thumbnail-legible.
    const c = document.createElement("canvas"); c.width = 1200; c.height = 800;
    const x = c.getContext("2d")!;
    x.fillStyle = "#05070f"; x.fillRect(0, 0, 1200, 800);
    x.fillStyle = "#a8b6d4"; x.font = "800 34px Arial"; x.fillText("T I C K E R   C O U R T", 72, 110);
    x.fillStyle = "#fff"; x.font = "800 128px Arial";
    x.fillText("NVDA", 68, 300);
    x.save(); x.translate(340, 500); x.rotate(-0.07);
    x.strokeStyle = isGuilty ? "#e63b2e" : "#2fbf71"; x.lineWidth = 10;
    x.beginPath(); x.roundRect(-272, -78, 544, 156, 20); x.stroke();
    x.fillStyle = isGuilty ? "#ff8a75" : "#2fbf71"; x.font = "800 92px Arial"; x.textAlign = "center";
    x.fillText(isGuilty ? "GUILTY" : "ACQUITTED", 0, 34); x.restore();
    x.textAlign = "right"; x.fillStyle = "#fff"; x.font = "800 150px Arial";
    x.fillText(`${guiltyPct}%`, 1128, 540);
    x.font = "600 36px Arial"; x.fillStyle = "#a8b6d4";
    x.fillText("of the jury voted guilty", 1128, 600);
    x.textAlign = "left"; x.fillStyle = "#7e8db0"; x.font = "500 34px Arial";
    x.fillText("ticker-court.vercel.app", 72, 720);
    const a = document.createElement("a");
    a.download = "ticker-court-verdict.png"; a.href = c.toDataURL("image/png"); a.click();
    showToast("Verdict card downloaded");
  }
  async function invite() {
    try { await navigator.clipboard.writeText(inviteLink); } catch { /* clipboard unavailable */ }
    if (!s!.invited) setS({ ...s!, invited: true, points: s!.points + 25 });
    showToast("Invite link copied · +25 pts");
  }

  const tabs: { id: Tab; label: string; Icon: (p: { size?: number; filled?: boolean }) => JSX.Element }[] = [
    { id: "trial", label: "Trial", Icon: GavelIcon },
    { id: "memes", label: "Memes", Icon: ImageIcon },
    { id: "judge", label: "Judge", Icon: ScaleIcon },
    { id: "cases", label: "Cases", Icon: FolderIcon },
    { id: "rewards", label: "Rewards", Icon: StarIcon },
  ];

  const topbar = (title: string) => (
    <div className="topbar">
      <span className="wordmark"><span className="mark"><GavelIcon size={16} /></span>{title}</span>
      <span className="pts-pill"><StarIcon size={14} filled />{s.points} pts</span>
    </div>
  );

  return (
    <main className="shell">
      {tab === "trial" && (
        <section className="screen">
          {topbar("Ticker Court")}
          <div className="eyebrow mt-24"><span className="live-dot" />CASE NO. 001 · LIVE</div>
          <h1 className="display mt-12">NVDA IS<br />COOKED?</h1>
          <p className="body mt-12"><b style={{ color: "var(--text)", fontWeight: 600 }}>The charge:</b> pumping before earnings and making the whole timeline FOMO. The People vs NVIDIA — you are the jury.</p>
          <p className="caption mt-8">
            {price?.ok
              ? `NVDA $${price.price?.toFixed(2)} · ${price.changePct! >= 0 ? "+" : ""}${price.changePct}% today · ${price.source} ${price.asOf}`
              : "Demo case · NVDA +6.2% pre-earnings (example)"}
          </p>

          <div className="card mt-24">
            <div className="hero-num-row">
              <div><div className="hero-num guilty">{guiltyPct}%</div><div className="label" style={{ color: "var(--red-text)" }}>Guilty</div></div>
              <div><div className="hero-num free">{100 - guiltyPct}%</div><div className="label" style={{ color: "var(--blue-text)", textAlign: "right" }}>Set him free</div></div>
            </div>
            <div className="vote-bar"><div className="vote-fill" style={{ width: guiltyPct + "%" }} /></div>
            <div className="vote-pair">
              <button className={"vote-btn " + (s.vote === "guilty" ? "picked-guilty" : "guilty")} onClick={() => castVote("guilty")}>
                {s.vote === "guilty" && <CheckIcon />}Guilty <span className="vpct">{guiltyPct}%</span>
              </button>
              <button className={"vote-btn " + (s.vote === "free" ? "picked-free" : "free")} onClick={() => castVote("free")}>
                {s.vote === "free" && <CheckIcon />}Free <span className="vpct">{100 - guiltyPct}%</span>
              </button>
            </div>
            <p className="caption center mt-12">
              {(guiltyCount + freeCount).toLocaleString()} jurors voted · {s.vote ? "your vote is locked, +50 pts earned" : "vote to earn 50 pts, one vote per juror"}
            </p>
          </div>

          <div className="eyebrow section-gap">VERDICT IN</div>
          <div className="countdown">
            <div><b>{String(hh).padStart(2, "0")}</b><span>hours</span></div>
            <div><b>{String(mm).padStart(2, "0")}</b><span>minutes</span></div>
            <div><b>{String(ss).padStart(2, "0")}</b><span>seconds</span></div>
          </div>
          <p className="caption mt-24">Seed jury counts for today&apos;s demo case — your vote is real. Points only: no betting, no token, no real stock trading. Built on Base.</p>
        </section>
      )}

      {tab === "memes" && (
        <section className="screen">
          {topbar("Memes")}
          <h2 className="title mt-24">Drop your evidence</h2>
          <p className="body mt-8">Prosecution or defense — the funniest exhibit wins the jury. Filing earns 30 pts, jury upvotes earn 5 pts.</p>

          <div className="segmented">
            <button className={memeSide === "pros" ? "on-pros" : ""} onClick={() => setMemeSide("pros")}>
              <span className="dot" style={{ background: "var(--red)" }} />Prosecution
            </button>
            <button className={memeSide === "def" ? "on-def" : ""} onClick={() => setMemeSide("def")}>
              <span className="dot" style={{ background: "var(--green)" }} />Defense
            </button>
          </div>
          <textarea value={memeText} onChange={(e) => setMemeText(e.target.value)} maxLength={220}
            placeholder={memeSide === "pros" ? "Your honour, NVDA pumped and I was still in cash…" : "Free my ticker, earnings were just too strong…"} />
          <button className="btn primary mt-12" onClick={fileMeme}>File meme evidence</button>

          <div className="eyebrow section-gap">EXHIBITS · {allMemes.length} FILED</div>
          {allMemes.map((m) => (
            <article key={m.id} className={"meme " + m.side}>
              <div className="tag">
                {m.side === "pros" ? "Prosecution" : "Defense"}
                {m.example && <span className="seed">· seed exhibit</span>}
              </div>
              <p>“{m.text}”</p>
              <div className="meta">
                <span className="caption">{m.author}</span>
                <button className={"upvote" + (s.upvoted.includes(m.id) ? " done" : "")} onClick={() => upvote(m.id)}>
                  <ArrowUpIcon />{m.votes + (s.upvoted.includes(m.id) ? 1 : 0)}
                </button>
              </div>
            </article>
          ))}
          <p className="caption mt-24">Your exhibits save on this device. Seed exhibits are demo content for today&apos;s case.</p>
        </section>
      )}

      {tab === "judge" && (
        <section className="screen">
          {topbar("Judge")}
          <div className="card mt-16">
            <div className="caption">Case No. 001 · NVDA · {guiltyPct}% guilty</div>
            <VerdictFlip isGuilty={isGuilty} guiltyPct={guiltyPct} />
            <p className="roast">“{roast}”</p>
            <p className="caption mt-12">The AI Judge, after reviewing {(guiltyCount + freeCount).toLocaleString()} jury votes and {allMemes.length} exhibits</p>
            <div className="inner mt-16">
              <span className="label">The sentence</span>
              <p className="body mt-4" style={{ color: "var(--text)" }}>{isGuilty
                ? "The community treasury funds a meme bounty for the winning prosecution. Top jurors take the points."
                : "NVDA walks free and the defense takes the meme bounty. Prosecution, appeal next week."}</p>
            </div>
            {!s.vote && (
              <p className="body mt-12">You haven&apos;t voted yet.{" "}
                <button className="link-btn" onClick={() => setTab("trial")}>Join the jury</button>
              </p>
            )}
          </div>

          <button className="btn primary mt-16" onClick={shareVerdict}>Share verdict card{s.shared ? "" : " · +20 pts"}</button>
          <button className="btn ghost mt-12" onClick={downloadCard}>Download verdict PNG</button>

          <OnchainPanel guiltyPct={guiltyPct} isGuilty={isGuilty} treasuryChoice={s.treasury} showToast={showToast} />
        </section>
      )}

      {tab === "cases" && (
        <section className="screen">
          {topbar("Cases")}
          <h2 className="title mt-24">Case files</h2>
          <p className="body mt-8">Nominate tomorrow&apos;s defendant, track appeals, and browse past verdicts.</p>

          <div className="eyebrow section-gap">NOMINATE TOMORROW&apos;S CASE</div>
          {NOMINEES.map((n) => {
            const total = NOMINEES.reduce((a, b) => a + b.seed, 0) + (s.nominate ? 1 : 0);
            const pct = Math.round(((n.seed + (s.nominate === n.ticker ? 1 : 0)) / total) * 100);
            return (
              <button key={n.ticker} className={"choice" + (s.nominate === n.ticker ? " on" : "")}
                onClick={() => { if (s.nominate) { showToast("Nomination locked"); return; } setS({ ...s, nominate: n.ticker, points: s.points + 15 }); showToast(`+15 pts · ${n.ticker} nominated`); }}>
                <span><span className="headline">{n.ticker}</span><br /><span className="caption">{n.charge}</span></span>
                <span className="pct">{pct}%</span>
              </button>
            );
          })}
          <p className="caption mt-12">Seed nomination counts — your nomination is real, +15 pts.</p>

          <div className="card section-gap">
            <span className="label">Appeal court</span>
            <p className="body mt-8" style={{ color: "var(--text)" }}><b style={{ fontWeight: 600 }}>COIN</b> was found guilty last week. If it dumps 10% before Friday, it earns a <b style={{ fontWeight: 600 }}>Redemption Arc</b> appeal trial — same jury, second chance.</p>
            <p className="caption mt-8">Appeal status: pending price move · demo case</p>
          </div>

          <div className="eyebrow section-gap">CASE ARCHIVE</div>
          <div className="card">
            {ARCHIVE.map((a) => (
              <div key={a.ticker} className="archive-item">
                <div><span className="headline">{a.ticker}</span><div className="caption">{a.charge} · {a.split}</div></div>
                <span className={"verdict-pill " + a.cls}>{a.verdict}</span>
              </div>
            ))}
          </div>
          <p className="caption mt-12">Demo archive — past cases shown as examples until daily trials run live.</p>
        </section>
      )}

      {tab === "rewards" && (
        <section className="screen">
          <div className="topbar">
            <span className="wordmark"><span className="mark"><GavelIcon size={16} /></span>Rewards</span>
            <span className="pts-pill"><FlameIcon size={14} filled />{s.streak}-day streak</span>
          </div>
          <div className="eyebrow mt-24">YOUR JUROR POINTS</div>
          <div className="points-num mt-8">{s.points} pts</div>
          <p className="body mt-8">Vote, file memes, nominate, invite. Points only — no token, no fake payouts.</p>

          <div className="badges">
            <div className={"badge " + (s.vote ? "earned" : "")}>
              <div className="icon"><GavelIcon /></div><b>I Was There</b>
              <span>{s.vote ? "Earned" : "Vote in a trial"}</span>
            </div>
            <div className={"badge " + (filedPros ? "earned" : "")}>
              <div className="icon"><ScaleIcon /></div><b>Top Prosecutor</b>
              <span>{filedPros ? "Earned" : "File prosecution meme"}</span>
            </div>
            <div className={"badge " + (s.streak >= 7 ? "earned" : "")}>
              <div className="icon"><FlameIcon /></div><b>7-Day Juror</b>
              <span>{Math.min(s.streak, 7)}/7 days</span>
            </div>
          </div>

          <div className="eyebrow section-gap">TREASURY VOTE · POINTS ONLY</div>
          <h2 className="title mt-8">How should the treasury spend?</h2>
          {TREASURY.map((t) => {
            const total = TREASURY.reduce((a, b) => a + b.seed, 0) + (s.treasury ? 1 : 0);
            const pct = Math.round(((t.seed + (s.treasury === t.id ? 1 : 0)) / total) * 100);
            return (
              <button key={t.id} className={"choice" + (s.treasury === t.id ? " on" : "")}
                onClick={() => { if (s.treasury) { showToast("Treasury vote locked"); return; } setS({ ...s, treasury: t.id, points: s.points + 15 }); showToast("+15 pts · Treasury vote counted"); }}>
                <span className="body" style={{ color: "var(--text)" }}>{t.label}</span><span className="pct">{pct}%</span>
              </button>
            );
          })}
          <p className="caption mt-12">Seed counts — the treasury holds points in v1, real sponsor money comes later. +15 pts.</p>

          <div className="eyebrow section-gap">TOP JURORS · THIS WEEK</div>
          <div className="row-item"><span><span className="rank">1</span>&nbsp;&nbsp;@degenlawyer <span className="seed">seed</span></span><b>1,920</b></div>
          <div className="row-item"><span><span className="rank">2</span>&nbsp;&nbsp;@scalpsniper <span className="seed">seed</span></span><b>1,640</b></div>
          <div className="row-item you"><span>You ({s.jurorId})</span><b>{s.points} pts</b></div>
          <p className="caption mt-12">Seed jurors until real Farcaster jurors join. Your points are real on this device.</p>

          <OnchainPanel guiltyPct={guiltyPct} isGuilty={isGuilty} treasuryChoice={s.treasury} showToast={showToast} />

          <div className="card section-gap">
            <span className="label">Invite a juror</span>
            <p className="caption mt-8" style={{ wordBreak: "break-all" }}>{inviteLink}</p>
            <button className="btn primary mt-16" onClick={invite}>Copy invite link{s.invited ? "" : " · +25 pts"}</button>
          </div>
          <p className="caption center mt-24">Earn: vote 50 · file meme 30 · invite 25 · share verdict 20 · nominate 15 · treasury 15 · upvote 5</p>
        </section>
      )}

      {toast && <div className="toast">{toast}</div>}
      <nav className="tabbar" aria-label="Ticker Court">
        {tabs.map(({ id, label, Icon }) => (
          <button key={id} className={tab === id ? "active" : ""} onClick={() => setTab(id)} aria-current={tab === id ? "page" : undefined}>
            <span className="tab-icon"><Icon size={22} filled={tab === id} /></span>{label}
          </button>
        ))}
      </nav>
    </main>
  );
}
