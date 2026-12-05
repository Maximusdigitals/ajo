// Wallet connect, phase 1. There is no real wallet connection yet, so
// this connects a clearly labelled demo wallet. It never claims to be
// a real wallet and it never moves real money. Real Solana wallet
// connect is a phase 2 item.
"use client";

import { useState } from "react";
import {
  connectDemoWallet,
  disconnectDemoWallet,
  loadDemoWallet,
  type DemoWallet,
} from "../lib/store";

const btn: React.CSSProperties = {
  minHeight: 44,
  padding: "10px 16px",
  borderRadius: 999,
  border: "1px solid #0e6b4f",
  background: "#ffffff",
  color: "#0e6b4f",
  fontWeight: 600,
  fontSize: 15,
  cursor: "pointer",
};

export default function WalletButton() {
  const [wallet, setWallet] = useState<DemoWallet | null>(() => loadDemoWallet());
  const [open, setOpen] = useState(false);

  if (wallet) {
    return (
      <button
        data-testid="wallet-connected"
        onClick={() => {
          disconnectDemoWallet();
          setWallet(null);
        }}
        style={btn}
        aria-label="Disconnect demo wallet"
      >
        {wallet.address} · Demo
      </button>
    );
  }

  return (
    <>
      <button data-testid="wallet-connect" onClick={() => setOpen(true)} style={btn}>
        Connect wallet
      </button>
      {open && (
        <div
          role="dialog"
          aria-label="Connect wallet"
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(20, 32, 27, 0.45)",
            display: "flex",
            alignItems: "flex-end",
            justifyContent: "center",
            zIndex: 50,
          }}
          onClick={() => setOpen(false)}
        >
          <div
            style={{
              background: "#fff",
              width: "100%",
              maxWidth: 480,
              borderRadius: "20px 20px 0 0",
              padding: "24px 20px 32px",
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <h2 style={{ fontSize: 20, margin: "0 0 8px" }}>Connect wallet</h2>
            <p style={{ fontSize: 15, lineHeight: 1.55, color: "#5c6b64", margin: "0 0 8px" }}>
              Ajo is in phase 1. This build connects a demo wallet only.
              It is not a real wallet. It never moves real money.
            </p>
            <p style={{ fontSize: 15, lineHeight: 1.55, color: "#5c6b64", margin: "0 0 20px" }}>
              Real Solana wallet connect comes next, in phase 2.
            </p>
            <button
              data-testid="wallet-connect-demo"
              onClick={() => {
                setWallet(connectDemoWallet());
                setOpen(false);
              }}
              style={{
                ...btn,
                background: "#0e6b4f",
                color: "#fff",
                width: "100%",
              }}
            >
              Connect demo wallet
            </button>
            <button
              onClick={() => setOpen(false)}
              style={{
                ...btn,
                border: "none",
                width: "100%",
                marginTop: 4,
                color: "#5c6b64",
              }}
            >
              Not now
            </button>
          </div>
        </div>
      )}
    </>
  );
}
