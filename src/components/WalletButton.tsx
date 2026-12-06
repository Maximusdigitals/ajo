// Wallet connect, phase 2b. A real Solana wallet on devnet
// (Phantom or Solflare) via the wallet adapter, plus the clearly
// labelled demo wallet from phase 1. If no wallet is installed the
// screen says so in plain words and links to install Phantom. It
// never fakes a connection and it never moves real money: the
// connected wallet is on devnet only, and circle money is demo.
"use client";

import { useEffect, useState } from "react";
import { useConnection, useWallet } from "@solana/wallet-adapter-react";
import {
  WalletNotReadyError,
  WalletReadyState,
} from "@solana/wallet-adapter-base";
import {
  connectDemoWallet,
  disconnectDemoWallet,
  loadDemoWallet,
  type DemoWallet,
} from "../lib/store";
import { shortAddress } from "../lib/solana";
import { GREEN, MUTED } from "./ui";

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

const sheetBtn: React.CSSProperties = {
  ...btn,
  width: "100%",
  marginBottom: 8,
  textAlign: "left",
};

export default function WalletButton() {
  const { connection } = useConnection();
  const { publicKey, connected, connecting, select, connect, disconnect, wallets } =
    useWallet();
  const [demo, setDemo] = useState<DemoWallet | null>(() => loadDemoWallet());
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<{
    text: string;
    installName: string;
    installHref: string;
  } | null>(null);
  const [balance, setBalance] = useState<number | null>(null);

  useEffect(() => {
    let alive = true;
    if (!publicKey) {
      setBalance(null);
      return;
    }
    connection
      .getBalance(publicKey)
      .then((lamports) => {
        if (alive) setBalance(lamports / 1_000_000_000);
      })
      .catch(() => {
        if (alive) setBalance(null);
      });
    return () => {
      alive = false;
    };
  }, [publicKey, connection]);

  /** True only when the wallet extension is actually present. The
      adapters report Loadable even with nothing installed (Solflare
      can load its SDK), so readyState alone is not proof. */
  const isInstalled = (name: "Phantom" | "Solflare", adapter: { readyState: WalletReadyState }): boolean => {
    if (adapter.readyState === WalletReadyState.Installed) return true;
    if (typeof window === "undefined") return false;
    const w = window as unknown as Record<string, { solana?: unknown } | undefined>;
    if (name === "Phantom") return !!w.phantom?.solana;
    return !!(window as unknown as Record<string, unknown>).solflare;
  };

  const connectReal = async (name: "Phantom" | "Solflare") => {
    setError(null);
    // Install links verified live 2026-12-06: both return HTTP 200.
    const installHref =
      name === "Phantom"
        ? "https://phantom.com/download"
        : "https://www.solflare.com/";
    const notInstalled = {
      text: `No ${name} wallet found on this device. Install ${name} first, then come back and connect.`,
      installName: name,
      installHref,
    };
    try {
      const found = wallets.find((w) => w.adapter.name === name);
      if (!found || !isInstalled(name, found.adapter)) {
        setError(notInstalled);
        return;
      }
      select(found.adapter.name);
      await connect();
      setOpen(false);
    } catch (e) {
      if (e instanceof WalletNotReadyError) {
        setError(notInstalled);
      } else if (e instanceof Error && e.message) {
        setError({
          text: `Could not connect. ${e.message}`,
          installName: name,
          installHref,
        });
      } else {
        // An empty connect failure with no wallet present is the
        // not-installed case, not a real connection problem.
        setError(notInstalled);
      }
    }
  };

  const disconnectReal = async () => {
    try {
      await disconnect();
    } catch {
      // Already disconnected.
    }
    setBalance(null);
  };

  if (connected && publicKey) {
    const address = publicKey.toBase58();
    return (
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <span
          data-testid="wallet-balance"
          style={{ fontSize: 13, color: MUTED, whiteSpace: "nowrap" }}
        >
          {balance === null ? "Devnet" : `${balance.toFixed(2)} SOL · Devnet`}
        </span>
        <button
          data-testid="wallet-connected"
          onClick={disconnectReal}
          style={btn}
          aria-label="Disconnect wallet"
        >
          {shortAddress(address)} · Tap to disconnect
        </button>
      </div>
    );
  }

  if (demo) {
    return (
      <button
        data-testid="wallet-connected"
        onClick={() => {
          disconnectDemoWallet();
          setDemo(null);
        }}
        style={btn}
        aria-label="Disconnect demo wallet"
      >
        {demo.address} · Demo
      </button>
    );
  }

  return (
    <>
      <button
        data-testid="wallet-connect"
        onClick={() => {
          setError(null);
          setOpen(true);
        }}
        style={btn}
      >
        {connecting ? "Connecting." : "Connect wallet"}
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
            <p style={{ fontSize: 15, lineHeight: 1.55, color: MUTED, margin: "0 0 20px" }}>
              Connect a real Solana wallet on devnet. It never moves real
              money. Circle money stays demo.
            </p>
            <button
              data-testid="wallet-connect-phantom"
              onClick={() => connectReal("Phantom")}
              className="press"
              style={sheetBtn}
            >
              Phantom
            </button>
            <button
              data-testid="wallet-connect-solflare"
              onClick={() => connectReal("Solflare")}
              className="press"
              style={sheetBtn}
            >
              Solflare
            </button>
            {error && (
              <div
                role="alert"
                data-testid="wallet-error"
                style={{
                  background: "#fdf0ec",
                  border: "1px solid #e8b4a5",
                  borderRadius: 12,
                  padding: "12px 14px",
                  marginBottom: 12,
                  fontSize: 14,
                  lineHeight: 1.5,
                }}
              >
                {error.text}{" "}
                <a
                  data-testid={`wallet-install-${error.installName.toLowerCase()}`}
                  href={error.installHref}
                  target="_blank"
                  rel="noreferrer"
                  style={{ color: GREEN, fontWeight: 700 }}
                >
                  Install {error.installName}
                </a>
              </div>
            )}
            <button
              data-testid="wallet-connect-demo"
              onClick={() => {
                setDemo(connectDemoWallet());
                setOpen(false);
              }}
              className="press"
              style={{ ...sheetBtn, border: "1px dashed #d5dbd7", color: MUTED }}
            >
              Or connect a demo wallet (not real)
            </button>
            <button
              onClick={() => setOpen(false)}
              className="press"
              style={{ ...btn, border: "none", width: "100%", marginTop: 4, color: MUTED }}
            >
              Not now
            </button>
          </div>
        </div>
      )}
    </>
  );
}
