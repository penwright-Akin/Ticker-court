"use client";

/* CSS 3D animation for Ticker Court — no Three.js, light for Warpcast.
   Splash: flipping card (spinning ticker coin -> GUILTY stamp slam),
   animated shadow, "Court is in session" with animated dots.
   Judge tab: same 3D flip treatment for the verdict reveal. */

export function CourtSplash() {
  return (
    <main className="shell">
      <div className="tc-splash" role="status" aria-label="Court is in session">
        <div className="tc-splash-eyebrow">TICKER COURT</div>
        <div className="tc-stage">
          <div className="tc-card tc-card-loop">
            <div className="tc-face tc-front">
              <div className="tc-coin">NVDA</div>
              <div className="tc-front-title">IS NVDA<br />COOKED?</div>
              <div className="tc-front-sub">The jury is voting…</div>
            </div>
            <div className="tc-face tc-back">
              <div className="tc-back-eyebrow">AI JUDGE VERDICT</div>
              <div className="tc-stamp tc-stamp-loop">GUILTY</div>
              <div className="tc-back-sub">Recorded on Base Sepolia</div>
            </div>
          </div>
        </div>
        <div className="tc-shadow" />
        <p className="tc-session">
          Court is in session
          <span className="tc-dots" aria-hidden="true"><span>.</span><span>.</span><span>.</span></span>
        </p>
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
