"use client";

import { useEffect, useState } from "react";
import {
  EXPLORER,
  REGISTRY_ADDRESS,
  claimBadgeOnchain,
  connectWallet,
  friendlyError,
  recordTreasuryVoteOnchain,
  recordVerdictOnchain,
  shortAddress,
  type Wallet,
} from "../lib/chain";

type Action = "verdict" | "badge" | "treasury";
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
      showToast("Wallet connected · Base Sepolia ⛓️");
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
            : await recordTreasuryVoteOnchain(w, treasuryChoice!);
      saveTx(action, hash);
      showToast("Recorded on Base Sepolia ⛓️");
    } catch (err) {
      setError(friendlyError(err));
    } finally {
      setBusy(null);
    }
  }

  const rows: { action: Action; label: string; hint: string; disabled?: boolean }[] = [
    { action: "verdict", label: "Record verdict on Base Sepolia", hint: `${isGuilty ? "GUILTY" : "ACQUITTED"} · ${guiltyPct}% guilty · permanent court record` },
    { action: "badge", label: "Claim juror badge", hint: "“I was on the jury” proof for this case" },
    {
      action: "treasury",
      label: "Record treasury vote",
      hint: treasuryChoice ? "Your Rewards-tab treasury choice, onchain" : "Pick a treasury option in Rewards first",
      disabled: !treasuryChoice,
    },
  ];

  return (
    <div className="card dark">
      <h3>⛓️ Onchain · Base Sepolia testnet</h3>
      <p className="small" style={{ marginTop: 10 }}>
        {REGISTRY_ADDRESS ? (
          <>
            Verdicts, badges and treasury votes are recorded in the{" "}
            <a href={`${EXPLORER}/address/${REGISTRY_ADDRESS}`} target="_blank" rel="noreferrer" style={{ color: "#6f9bff", fontWeight: 800 }}>
              VerdictRegistry contract
            </a>{" "}
            on Base Sepolia. Nobody can edit a recorded verdict.
          </>
        ) : (
          <>
            The VerdictRegistry contract is compiled and ready — deployment is pending free testnet
            gas. Until then, each action below sends a <b style={{ color: "#fff" }}>real onchain proof
            transaction</b> from your wallet with the verdict data in its calldata, verifiable on
            BaseScan Sepolia. Testnet only, $0 real money.
          </>
        )}
      </p>

      {wallet ? (
        <p className="small" style={{ marginTop: 12 }}>
          Connected: <b style={{ color: "#fff" }}>{shortAddress(wallet.address)}</b> · Base Sepolia (84532)
        </p>
      ) : (
        <button className="btn primary" style={{ marginTop: 14 }} disabled={busy !== null} onClick={connect}>
          {busy === "connect" ? "Connecting…" : "Connect wallet"}
        </button>
      )}

      <div style={{ display: "grid", gap: 10, marginTop: 14 }}>
        {rows.map((row) => (
          <div key={row.action}>
            {txs[row.action] ? (
              <a
                href={`${EXPLORER}/tx/${txs[row.action]}`}
                target="_blank"
                rel="noreferrer"
                className="btn ghost"
                style={{ display: "block", textAlign: "center", textDecoration: "none", padding: "14px 8px" }}
              >
                ✓ {row.label} — view tx on BaseScan
              </a>
            ) : (
              <button
                className="btn ghost"
                disabled={busy !== null || row.disabled}
                onClick={() => run(row.action)}
              >
                {busy === row.action ? "Confirm in wallet… recording…" : row.label}
              </button>
            )}
            <p className="small" style={{ marginTop: 6 }}>{row.hint}</p>
          </div>
        ))}
      </div>

      {error && (
        <p className="small" style={{ marginTop: 12, color: "#ff7a5c", fontWeight: 700 }}>{error}</p>
      )}
      <p className="small" style={{ marginTop: 12 }}>
        Gas is paid in free Base Sepolia testnet ETH — get some from a Base Sepolia faucet if your
        wallet is empty. Never pay real money for testnet ETH.
      </p>
    </div>
  );
}
