"use client";

/* CSS 3D animation for Ticker Court — no Three.js, light for Warpcast.
   Splash: one flip (spinning ticker coin -> GUILTY stamp slam), 1.2s max.
   Judge tab: same 3D flip treatment for the verdict reveal.
   Redesigned per spec: dark surfaces only, no white card, no dots loop. */

export function CourtSplash() {
  return (
    <main className="shell">
      <div className="tc-splash" role="status" aria-label="Court is in session">
        <div className="eyebrow" style={{ justifyContent: "center" }}>TICKER COURT</div>
        <div className="tc-stage">
          <div className="tc-card tc-card-loop">
            <div className="tc-face tc-front">
              <div className="tc-coin">NVDA</div>
              <div className="tc-front-title">IS NVDA<br />COOKED?</div>
              <div className="tc-front-sub">The jury is voting</div>
            </div>
            <div className="tc-face tc-back">
              <div className="tc-back-eyebrow">AI JUDGE VERDICT</div>
              <div className="tc-stamp tc-stamp-loop">GUILTY</div>
              <div className="tc-back-sub">Recorded on Base Sepolia</div>
            </div>
          </div>
        </div>
        <div className="tc-shadow" />
        <p className="tc-session">Court is in session</p>
      </div>
    </main>
  );
}

export function VerdictFlip({ isGuilty, guiltyPct }: { isGuilty: boolean; guiltyPct: number }) {
  return (
    <div className="tc-stage tc-stage-judge" aria-label={isGuilty ? "Verdict: guilty" : "Verdict: acquitted"}>
      <div className="tc-card tc-card-once">
        <div className="tc-face tc-front">
          <div className="tc-coin">NVDA</div>
          <div className="tc-front-title">IS NVDA<br />COOKED?</div>
          <div className="tc-front-sub">{guiltyPct}% of the jury voted guilty</div>
        </div>
        <div className="tc-face tc-back">
          <div className="tc-back-eyebrow">AI JUDGE VERDICT</div>
          <div className={"tc-stamp tc-stamp-once" + (isGuilty ? "" : " free")}>
            {isGuilty ? "GUILTY" : "ACQUITTED"}
          </div>
          <div className="tc-back-sub">{guiltyPct}% guilty · Base Sepolia</div>
        </div>
      </div>
    </div>
  );
}
