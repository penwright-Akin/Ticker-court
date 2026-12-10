"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import OnchainPanel from "../components/OnchainPanel";
import { CourtSplash, VerdictFlip } from "../components/Court3D";

/* Ticker Court v4 — Base blue meme design, tabs Trial / Memes / Judge / Cases / Rewards.
   Honest v1: points only, no betting, no token, no fake payouts.
   Seed/example content is labelled EXAMPLE. Your votes/points persist on this device. */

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
// Example jury for the demo case — labelled in the UI, never presented as real users.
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
    // 3D "Court is in session" splash: show one flip, then dismiss.
    const splashTimer = setTimeout(() => setSplashDone(true), 1900);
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
    if (s!.vote) { showToast("One vote per juror — yours is locked 🔒"); return; }
    setS({ ...s!, vote: v, points: s!.points + 50 });
    showToast("+50 pts · Vote locked in ⚖️");
  }
  function fileMeme() {
    const text = memeText.trim();
    if (text.length < 8) { showToast("Write a proper exhibit first"); return; }
    const meme: Meme = { id: "me-" + Date.now(), side: memeSide, text, author: "you (" + s!.jurorId + ")", votes: 0 };
    setS({ ...s!, myMemes: [meme, ...s!.myMemes], points: s!.points + 30 });
    setMemeText("");
    showToast("+30 pts · Exhibit filed 📁");
  }
  function upvote(id: string) {
    if (s!.upvoted.includes(id)) { showToast("Already voted on this exhibit"); return; }
    setS({ ...s!, upvoted: [...s!.upvoted, id], points: s!.points + 5 });
    showToast("+5 pts · Jury vote counted");
  }
  async function shareVerdict() {
    const text = `⚖️ TICKER COURT VERDICT\nNVDA: ${isGuilty ? "GUILTY" : "ACQUITTED"} (${guiltyPct}% guilty)\n"${roast}"\nThe community is the jury. Join the next trial 👇`;
    try {
      if (navigator.share) { await navigator.share({ title: "Ticker Court verdict", text, url: window.location.href }); }
      else { await navigator.clipboard.writeText(text + "\n" + window.location.href); showToast("Verdict copied — paste it anywhere 📋"); }
      if (!s!.shared) { setS({ ...s!, shared: true, points: s!.points + 20 }); }
    } catch { /* user cancelled share */ }
  }
  function downloadCard() {
    const c = document.createElement("canvas"); c.width = 1080; c.height = 1080;
    const x = c.getContext("2d")!;
    x.fillStyle = "#0052ff"; x.fillRect(0, 0, 1080, 1080);
    x.fillStyle = "#b9ccff"; x.font = "800 40px Arial"; x.fillText("T I C K E R   C O U R T", 80, 130);
    x.fillStyle = "#fff"; x.font = "900 150px Arial"; x.fillText("NVDA IS", 76, 320); x.fillText(isGuilty ? "COOKED." : "FREE.", 76, 480);
    x.save(); x.translate(540, 650); x.rotate(-0.07);
    x.strokeStyle = isGuilty ? "#e63b2e" : "#2fbf71"; x.lineWidth = 12; x.strokeRect(-320, -85, 640, 170);
    x.fillStyle = isGuilty ? "#ff6b5e" : "#5ee2a0"; x.font = "900 110px Arial"; x.textAlign = "center";
    x.fillText(isGuilty ? "GUILTY" : "ACQUITTED", 0, 42); x.restore();
    x.textAlign = "left"; x.fillStyle = "#dbe6ff"; x.font = "44px Arial";
    x.fillText(`${guiltyPct}% of the jury voted guilty`, 80, 880);
    x.fillText("The community is the jury · Built on Base", 80, 950);
    const a = document.createElement("a");
    a.download = "ticker-court-verdict.png"; a.href = c.toDataURL("image/png"); a.click();
    showToast("Verdict card downloaded 🖼️");
  }
  async function invite() {
    try { await navigator.clipboard.writeText(inviteLink); } catch { /* clipboard unavailable */ }
    if (!s!.invited) setS({ ...s!, invited: true, points: s!.points + 25 });
    showToast("Invite link copied · +25 pts 🤝");
  }

  const tabs: { id: Tab; icon: string; label: string }[] = [
    { id: "trial", icon: "⚖️", label: "Trial" },
    { id: "memes", icon: "▣", label: "Memes" },
    { id: "judge", icon: "⬢", label: "Judge" },
    { id: "cases", icon: "▤", label: "Cases" },
    { id: "rewards", icon: "★", label: "Rewards" },
  ];

  return (
    <main className="shell">
      {tab === "trial" && (
        <section className="screen">
          <div className="topbar"><span>⚖️ TICKER COURT</span><span className="pts">★ {s.points} pts</span></div>
          <div className="hero">
            <div className="case-no"><span className="live-dot" />CASE NO. 001 · TODAY&apos;S TRIAL</div>
            <h1>NVDA IS<br />COOKED?</h1>
            <p className="charge"><b>The charge:</b> pumping before earnings and making the whole timeline FOMO. The People vs NVIDIA — you are the jury.</p>
            {price?.ok ? (
              <span className="price-chip">NVDA ${price.price?.toFixed(2)} · {price.changePct! >= 0 ? "+" : ""}{price.changePct}% today · {price.source} {price.asOf}</span>
            ) : (
              <span className="price-chip">Demo case · NVDA +6.2% pre-earnings (example)</span>
            )}
          </div>

          <div className="card">
            <div className="vote-row"><span style={{ color: "var(--red)" }}>GUILTY {guiltyPct}%</span><span style={{ color: "var(--blue)" }}>SET HIM FREE {100 - guiltyPct}%</span></div>
            <div className="vote-bar"><div className="vote-fill" style={{ width: guiltyPct + "%" }} /></div>
            <p className="small" style={{ marginTop: 10 }}>{(guiltyCount + freeCount).toLocaleString()} jurors voted · example jury counts for the demo case, your vote is real on this device</p>
            <div className="btn-row">
              <button className={"btn " + (s.vote === "guilty" ? "picked-guilty" : "guilty")} onClick={() => castVote("guilty")}>{s.vote === "guilty" ? "✓ Guilty" : "Guilty"}</button>
              <button className={"btn " + (s.vote === "free" ? "picked-free" : "free")} onClick={() => castVote("free")}>{s.vote === "free" ? "✓ Set free" : "Set him free"}</button>
            </div>
            <p className="small center" style={{ marginTop: 12 }}>{s.vote ? "Vote locked · one vote per juror · +50 pts earned" : "Vote to earn 50 pts · one vote per juror"}</p>
          </div>

          <div className="eyebrow">VERDICT COUNTDOWN · EARNINGS NIGHT</div>
          <div className="countdown">
            <div><b>{String(hh).padStart(2, "0")}</b><span>HOURS</span></div>
            <div><b>{String(mm).padStart(2, "0")}</b><span>MINUTES</span></div>
            <div><b>{String(ss).padStart(2, "0")}</b><span>SECONDS</span></div>
          </div>
          <p className="small" style={{ marginTop: 10 }}>The AI Judge delivers the verdict when the timer ends. File your meme evidence before then.</p>

          <p className="footer-note">Ticker Court is a meme game. Points only — no betting, no token, no real stock trading.<br />Built on Base · Base Sepolia testnet</p>
        </section>
      )}

      {tab === "memes" && (
        <section className="screen">
          <div className="topbar"><span>MEME EVIDENCE</span><span className="pts">★ {s.points} pts</span></div>
          <h2 className="section-title">Drop your<br />evidence</h2>
          <p className="small" style={{ marginTop: 10 }}>Prosecution or defense — the funniest exhibit wins the jury. Filing earns 30 pts, jury upvotes earn 5 pts.</p>

          <div className="side-pick">
            <button className={memeSide === "pros" ? "on-pros" : ""} onClick={() => setMemeSide("pros")}>🔴 Prosecution</button>
            <button className={memeSide === "def" ? "on-def" : ""} onClick={() => setMemeSide("def")}>🟢 Defense</button>
          </div>
          <textarea value={memeText} onChange={(e) => setMemeText(e.target.value)} maxLength={220}
            placeholder={memeSide === "pros" ? "Your honour, NVDA pumped and I was still in cash…" : "Free my ticker, earnings were just too strong…"} />
          <button className="btn primary" style={{ marginTop: 12 }} onClick={fileMeme}>+ File meme evidence</button>

          <div className="eyebrow">EXHIBITS · {allMemes.length} FILED</div>
          {allMemes.map((m) => (
            <article key={m.id} className={"meme " + m.side}>
              <div className="tag">{m.side === "pros" ? "🔴 PROSECUTION" : "🟢 DEFENSE"}{m.example && <span className="example-tag">EXAMPLE</span>}</div>
              <p>“{m.text}”</p>
              <div className="meta">
                <span>{m.author}</span>
                <button className={"upvote" + (s.upvoted.includes(m.id) ? " done" : "")} onClick={() => upvote(m.id)}>
                  ▲ {m.votes + (s.upvoted.includes(m.id) ? 1 : 0)}
                </button>
              </div>
            </article>
          ))}
          <p className="footer-note">Your exhibits save on this device. Example exhibits are seed content for the demo case.</p>
        </section>
      )}

      {tab === "judge" && (
        <section className="screen">
          <div className="topbar"><span>⬢ AI JUDGE</span><span className="pts">★ {s.points} pts</span></div>
          <div className="card" style={{ marginTop: 18 }}>
            <div className="small" style={{ letterSpacing: ".18em", fontWeight: 800 }}>CASE NO. 001 · NVDA · {guiltyPct}% GUILTY</div>
            <VerdictFlip isGuilty={isGuilty} guiltyPct={guiltyPct} />
            <p className="roast">“{roast}”</p>
            <p className="small" style={{ marginTop: 12 }}>— The AI Judge, after reviewing {(guiltyCount + freeCount).toLocaleString()} jury votes and {allMemes.length} exhibits</p>
            <div className="sentence"><b>The sentence:</b> {isGuilty
              ? "the community treasury funds a meme bounty for the winning prosecution. Top jurors take the points."
              : "NVDA walks free and the defense takes the meme bounty. Prosecution, appeal next week."}</div>
            {!s.vote && <p className="small" style={{ marginTop: 12 }}>You haven&apos;t voted yet — <button style={{ background: "none", color: "var(--blue)", fontWeight: 900, fontSize: 12 }} onClick={() => setTab("trial")}>join the jury first →</button></p>}
          </div>

          <button className="btn primary" style={{ marginTop: 16 }} onClick={shareVerdict}>Share verdict card {s.shared ? "" : "· +20 pts"}</button>
          <button className="btn ghost" style={{ marginTop: 10 }} onClick={downloadCard}>Download verdict PNG</button>

          <OnchainPanel guiltyPct={guiltyPct} isGuilty={isGuilty} treasuryChoice={s.treasury} showToast={showToast} />

        </section>
      )}

      {tab === "cases" && (
        <section className="screen">
          <div className="topbar"><span>▤ CASES</span><span className="pts">★ {s.points} pts</span></div>
          <h2 className="section-title">Case files</h2>
          <p className="small" style={{ marginTop: 10 }}>Nominate tomorrow&apos;s defendant, track appeals, and browse past verdicts — every case the jury has heard.</p>

          <div className="eyebrow">NOMINATE TOMORROW&apos;S CASE</div>
          <h2 className="section-title" style={{ marginTop: 8 }}>Who&apos;s next<br />on trial?</h2>
          {NOMINEES.map((n) => {
            const total = NOMINEES.reduce((a, b) => a + b.seed, 0) + (s.nominate ? 1 : 0);
            const pct = Math.round(((n.seed + (s.nominate === n.ticker ? 1 : 0)) / total) * 100);
            return (
              <button key={n.ticker} className={"choice" + (s.nominate === n.ticker ? " on" : "")}
                onClick={() => { if (s.nominate) { showToast("Nomination locked 🔒"); return; } setS({ ...s, nominate: n.ticker, points: s.points + 15 }); showToast(`+15 pts · ${n.ticker} nominated`); }}>
                <span><b>{n.ticker}</b><br /><span className="small">{n.charge}</span></span><span className="pct">{pct}%</span>
              </button>
            );
          })}
          <p className="small" style={{ marginTop: 10 }}>Example nomination counts · your nomination is real on this device · +15 pts</p>

          <div className="card dark">
            <h3>↩️ Appeal court</h3>
            <p style={{ marginTop: 10, lineHeight: 1.6, fontSize: 15 }}><b>COIN</b> was found guilty last week. If it dumps 10% before Friday, it earns a <b>Redemption Arc</b> appeal trial — same jury, second chance.</p>
            <p className="small" style={{ marginTop: 8 }}>Appeal status: <b style={{ color: "var(--gold)" }}>PENDING PRICE MOVE</b> · demo case</p>
          </div>

          <div className="eyebrow">CASE ARCHIVE</div>
          <h2 className="section-title" style={{ marginTop: 8 }}>Past verdicts</h2>
          <div className="card dark" style={{ marginTop: 14 }}>
            {ARCHIVE.map((a) => (
              <div key={a.ticker} className="archive-item">
                <div><b>{a.ticker}</b><div className="small">{a.charge} · {a.split}</div></div>
                <span className={"verdict-pill " + a.cls}>{a.verdict}</span>
              </div>
            ))}
            <p className="small" style={{ marginTop: 12 }}>Demo archive — past cases shown as examples until daily trials run live.</p>
          </div>
          <p className="footer-note">New case every day. Nominate, appeal, and check the archive right here.</p>
        </section>
      )}

      {tab === "rewards" && (
        <section className="screen">
          <div className="topbar"><span>★ REWARDS</span><span className="pts">🔥 {s.streak}-day streak</span></div>
          <div className="points-hero">
            <div className="case-no">YOUR JUROR POINTS</div>
            <div className="num">{s.points} pts</div>
            <p style={{ fontSize: 14, opacity: .92, lineHeight: 1.55 }}>Vote · file memes · nominate · invite. Points only — no token, no fake payouts.</p>
          </div>

          <div className="badges">
            <div className={"badge " + (s.vote ? "earned" : "locked")}><div className="icon">⚖️</div><b>I Was There</b><span>{s.vote ? "Earned ✓" : "Vote in a trial"}</span></div>
            <div className={"badge " + (filedPros ? "earned" : "locked")}><div className="icon">🔴</div><b>Top Prosecutor</b><span>{filedPros ? "Earned ✓" : "File prosecution meme"}</span></div>
            <div className={"badge " + (s.streak >= 7 ? "earned" : "locked")}><div className="icon">🔥</div><b>7-Day Juror</b><span>{Math.min(s.streak, 7)}/7 days</span></div>
          </div>

          <div className="eyebrow">TREASURY VOTE · POINTS ONLY</div>
          <h2 className="section-title" style={{ marginTop: 8 }}>How should the<br />treasury spend?</h2>
          {TREASURY.map((t) => {
            const total = TREASURY.reduce((a, b) => a + b.seed, 0) + (s.treasury ? 1 : 0);
            const pct = Math.round(((t.seed + (s.treasury === t.id ? 1 : 0)) / total) * 100);
            return (
              <button key={t.id} className={"choice" + (s.treasury === t.id ? " on" : "")}
                onClick={() => { if (s.treasury) { showToast("Treasury vote locked 🔒"); return; } setS({ ...s, treasury: t.id, points: s.points + 15 }); showToast("+15 pts · Treasury vote counted"); }}>
                <span>{t.label}</span><span className="pct">{pct}%</span>
              </button>
            );
          })}
          <p className="small" style={{ marginTop: 10 }}>Example counts · treasury holds points in v1, real sponsor money comes later · +15 pts</p>

          <div className="eyebrow">TOP JURORS · THIS WEEK</div>
          <div className="row-item"><span>1&nbsp; @degenlawyer <span className="example-tag">EXAMPLE</span></span><b>1,920</b></div>
          <div className="row-item"><span>2&nbsp; @scalpsniper <span className="example-tag">EXAMPLE</span></span><b>1,640</b></div>
          <div className="row-item you"><span>You ({s.jurorId})</span><b>{s.points} pts</b></div>
          <p className="small" style={{ marginTop: 10 }}>Example jurors until real Farcaster jurors join after deploy. Your points are real on this device.</p>

          <OnchainPanel guiltyPct={guiltyPct} isGuilty={isGuilty} treasuryChoice={s.treasury} showToast={showToast} />

          <div className="card dark">
            <h3>🤝 Invite a juror</h3>
            <p className="small" style={{ marginTop: 10, wordBreak: "break-all" }}>{inviteLink}</p>
            <button className="btn primary" style={{ marginTop: 14 }} onClick={invite}>Copy invite link {s.invited ? "" : "· +25 pts"}</button>
          </div>
          <p className="footer-note">Earn: vote 50 · file meme 30 · invite 25 · share verdict 20 · nominate 15 · treasury 15 · upvote 5</p>
        </section>
      )}

      {toast && <div className="toast">{toast}</div>}
      <nav className="tabbar">
        {tabs.map((t) => (
          <button key={t.id} className={tab === t.id ? "active" : ""} onClick={() => setTab(t.id)}>
            <span className="ticon">{t.icon}</span>{t.label}
          </button>
        ))}
      </nav>
    </main>
  );
}
