"use client";

import { useEffect, useState } from "react";
import {
  EXPLORER,
  REGISTRY_ADDRESS,
  claimBadgeOnchain,
  connectWallet,
  friendlyError,
  mintVerdictCardOnchain,
  recordTreasuryVoteOnchain,
  recordVerdictOnchain,
  shortAddress,
  type Wallet,
} from "../lib/chain";
import { CheckIcon, FolderIcon, ImageIcon, ScaleIcon, StarIcon } from "./Icons";

function ChevronIcon() {
  return (
    <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m9 5 7 7-7 7" />
    </svg>
  );
}
function ChevronDownIcon() {
  return (
    <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 9 7 7 7-7" />
    </svg>
  );
}

type Action = "verdict" | "badge" | "treasury" | "mint";
type Txs = Partial<Record<Action, string>>;
const TX_KEY = "ticker-court-onchain-txs";

export default function OnchainPanel({
  guiltyPct,
  isGuilty,
  treasuryChoice,
  showToast,
}: {
  guiltyPct: number;
  isGuilty: boolean;
  treasuryChoice: string | null;
  showToast: (msg: string) => void;
}) {
  const [wallet, setWallet] = useState<Wallet | null>(null);
  const [busy, setBusy] = useState<Action | "connect" | null>(null);
  const [error, setError] = useState("");
  const [txs, setTxs] = useState<Txs>({});
  const [showHow, setShowHow] = useState(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(TX_KEY);
      if (raw) setTxs(JSON.parse(raw));
    } catch {
      /* ignore */
    }
  }, []);

  function saveTx(action: Action, hash: string) {
    setTxs((prev) => {
      const next = { ...prev, [action]: hash };
      localStorage.setItem(TX_KEY, JSON.stringify(next));
      return next;
    });
  }

  async function connect(): Promise<Wallet | null> {
    if (wallet) return wallet;
    setBusy("connect");
    setError("");
    try {
      const w = await connectWallet();
      setWallet(w);
      showToast("Wallet connected · Base Sepolia");
      return w;
    } catch (err) {
      setError(friendlyError(err));
      return null;
    } finally {
      setBusy(null);
    }
  }

  async function run(action: Action) {
    setError("");
    const w = await connect();
    if (!w) return;
    setBusy(action);
    try {
      const hash =
        action === "verdict"
          ? await recordVerdictOnchain(w, guiltyPct, isGuilty)
          : action === "badge"
            ? await claimBadgeOnchain(w)
            : action === "mint"
              ? await mintVerdictCardOnchain(w, guiltyPct, isGuilty)
              : await recordTreasuryVoteOnchain(w, treasuryChoice!);
      saveTx(action, hash);
      // Mint and badge are the same onchain proof (claimJurorBadge when the
      // registry is live), so one recorded mint marks the badge too.
      if (action === "mint") saveTx("badge", hash);
      if (action === "badge") saveTx("mint", hash);
      showToast(action === "mint" ? "Verdict card minted · Base Sepolia" : "Recorded on Base Sepolia");
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(null);
    }
  }

  const rows: { action: Action; label: string; hint: string; disabled?: boolean; Icon: (p: { size?: number }) => JSX.Element }[] = [
    { action: "verdict", label: "Record verdict", hint: `${isGuilty ? "GUILTY" : "ACQUITTED"} · ${guiltyPct}% guilty · permanent record`, Icon: ScaleIcon },
    { action: "badge", label: "Claim juror badge", hint: "“I was on the jury” proof for this case", Icon: StarIcon },
    {
      action: "mint",
      label: "Mint verdict card",
      hint: REGISTRY_ADDRESS
        ? "Free onchain juror proof · Base Sepolia"
        : "Registry pending — proof tx + verdict PNG for now",
      Icon: ImageIcon,
    },
    {
      action: "treasury",
      label: "Record treasury vote",
      hint: treasuryChoice ? "Your Rewards-tab treasury choice, onchain" : "Pick a treasury option in Rewards first",
      disabled: !treasuryChoice,
      Icon: FolderIcon,
    },
  ];

  return (
    <div className="card onchain section-gap">
      <div className="onchain-head">
        <h3>Onchain · Base Sepolia</h3>
        <span className="testnet-badge">Testnet</span>
      </div>
      <p className="onchain-sub">
        Put the verdict, your juror badge, the verdict card mint and the treasury vote onchain. Testnet only, $0 real money.
      </p>
      <button
        className={"how-toggle" + (showHow ? " open" : "")}
        aria-expanded={showHow}
        onClick={() => setShowHow(!showHow)}
      >
        How it works <ChevronDownIcon />
      </button>
      {showHow && (
        <>
          <p className="onchain-detail">
            {REGISTRY_ADDRESS ? (
              <>
                Actions are recorded in the{" "}
                <a href={`${EXPLORER}/address/${REGISTRY_ADDRESS}`} target="_blank" rel="noreferrer" style={{ fontWeight: 600 }}>
                  VerdictRegistry contract
                </a>{" "}
                on Base Sepolia. Nobody can edit a recorded verdict.
              </>
            ) : (
              <>
                The VerdictRegistry contract is compiled — deployment is pending free testnet gas.
                Until then, each action sends a <b>real onchain proof transaction</b> from your wallet
                with the verdict data in its calldata, verifiable on BaseScan Sepolia. Minting a verdict
                card works the same way for now, plus the downloadable verdict PNG in the Judge tab.
              </>
            )}
          </p>
          {!REGISTRY_ADDRESS && (
            <div className="onchain-detail mt-8">
              <b>Deploy checklist (owner only)</b>
              <br />1. Fresh deployer wallet — never held real funds.
              <br />2. Free Base Sepolia testnet ETH from a faucet.
              <br />3. Run <b>npm run deploy:sepolia</b> with the key in shell env only.
              <br />4. Set the printed address as NEXT_PUBLIC_VERDICT_REGISTRY_ADDRESS in Vercel, then redeploy.
              <br />Never paste a private key in this app or in chat.
            </div>
          )}
        </>
      )}

      {wallet ? (
        <p className="connected-row">
          <span className="dot" />
          <span>Connected <b>{shortAddress(wallet.address)}</b> · Base Sepolia</span>
        </p>
      ) : (
        <button className="btn primary onchain-connect" disabled={busy !== null} onClick={connect}>
          {busy === "connect" ? "Connecting…" : "Connect wallet"}
        </button>
      )}

      <div className="onchain-rows">
        {rows.map((row) => {
          const done = Boolean(txs[row.action]);
          const inner = (
            <>
              <span className="oc-icon"><row.Icon size={18} /></span>
              <span className="oc-text">
                <span className="oc-label">{busy === row.action ? "Confirm in wallet…" : row.label}</span>
                <span className="oc-hint">{done ? "Recorded · view on BaseScan" : row.hint}</span>
              </span>
              <span className={"oc-end" + (done ? " done" : "")}>
                {done ? <CheckIcon size={18} /> : <ChevronIcon />}
              </span>
            </>
          );
          return done ? (
            <a
              key={row.action}
              href={`${EXPLORER}/tx/${txs[row.action]}`}
              target="_blank"
              rel="noreferrer"
              className="onchain-row"
            >
              {inner}
            </a>
          ) : (
            <button
              key={row.action}
              className="onchain-row"
              disabled={busy !== null || row.disabled}
              onClick={() => run(row.action)}
            >
              {inner}
            </button>
          );
        })}
      </div>

      {error && <p className="onchain-error">{error}</p>}
      <p className="onchain-gas">Gas: free Base Sepolia testnet ETH from a faucet.</p>
    </div>
  );
}
