// Ajo home page. Views: home, create, circle, circles. Bottom
// navigation: Home, Create, Circles. All state lives in this file
// and is saved to local storage on the device.
"use client";

import { useEffect, useState } from "react";
import dynamic from "next/dynamic";
import PriceBar from "../components/PriceBar";
import WalletButton from "../components/WalletButton";
import HomeView from "../components/HomeView";
import CreateView from "../components/CreateView";
import CircleView from "../components/CircleView";
import { usePrices } from "../lib/usePrices";
import { ensureDemo, loadCircles, saveCircles } from "../lib/store";
import {
  isFinished,
  potCoin,
  potUsdLive,
  totalRounds,
  type Circle,
} from "../lib/circle";
import { coinAmount, money } from "../lib/format";
import { card, GREEN, GREEN_SOFT, MUTED, sectionTitle } from "../components/ui";

// Real wallet provider is client only (adapter talks to wallet
// extensions), so it loads with ssr:false. The layout stays a
// server component.
const SolanaWalletProvider = dynamic(
  () => import("../components/SolanaWalletProvider"),
  { ssr: false }
);

type View =
  | { name: "home" }
  | { name: "create"; template?: string }
  | { name: "circle"; id: string }
  | { name: "circles" };

export default function Page() {
  const prices = usePrices();
  const [circles, setCircles] = useState<Circle[]>([]);
  const [view, setView] = useState<View>({ name: "home" });
  const [ready, setReady] = useState(false);

  useEffect(() => {
    setCircles(ensureDemo());
    setReady(true);
  }, []);

  // Deep link: #circle-<id> opens that circle on load.
  useEffect(() => {
    if (!ready) return;
    const hash = window.location.hash;
    if (hash.startsWith("#circle-")) {
      const id = hash.slice("#circle-".length);
      if (circles.some((c) => c.id === id)) setView({ name: "circle", id });
    }
  }, [ready, circles]);

  const update = (next: Circle[]) => {
    setCircles(next);
    saveCircles(next);
  };

  const openCircle = (id: string) => setView({ name: "circle", id });
  const active =
    view.name === "circle" ? circles.find((c) => c.id === view.id) : undefined;
  const nav: { key: "home" | "create" | "circles"; label: string }[] = [
    { key: "home", label: "Home" },
    { key: "create", label: "Create" },
    { key: "circles", label: "Circles" },
  ];
  const navActive =
    view.name === "home" || view.name === "circle"
      ? "home"
      : view.name === "create"
        ? "create"
        : "circles";

  return (
    <SolanaWalletProvider>
    <div
      style={{
        maxWidth: 480,
        margin: "0 auto",
        minHeight: "100vh",
        background: "#fff",
        paddingBottom: 96,
      }}
    >
      <header
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          padding: "14px 20px",
          borderBottom: "1px solid #e3e8e5",
        }}
      >
        <button
          data-testid="home-link"
          onClick={() => setView({ name: "home" })}
          className="press"
          style={{
            border: "none",
            background: "none",
            fontSize: 20,
            fontWeight: 800,
            letterSpacing: "-0.02em",
            cursor: "pointer",
            padding: 0,
            minHeight: 44,
            minWidth: 44,
            textAlign: "left",
          }}
        >
          Ajo
        </button>
        <WalletButton />
      </header>
      <PriceBar prices={prices} />
      {!ready ? (
        <div style={{ padding: 40, textAlign: "center", color: MUTED }}>
          Loading.
        </div>
      ) : view.name === "create" ? (
        <CreateView
          prices={prices}
          initialTemplate={view.template}
          onBack={() => setView({ name: "home" })}
          onSave={(circle) => {
            update([...circles, circle]);
            setView({ name: "circle", id: circle.id });
          }}
        />
      ) : view.name === "circle" && active ? (
        <CircleView
          circle={active}
          prices={prices}
          onBack={() => setView({ name: "home" })}
          onChange={(next) =>
            update(circles.map((c) => (c.id === next.id ? next : c)))
          }
          onDelete={() => {
            update(circles.filter((c) => c.id !== active.id));
            setView({ name: "home" });
          }}
        />
      ) : view.name === "circles" ? (
        <div style={{ padding: "28px 20px 40px" }}>
          <h1 style={{ fontSize: 32, lineHeight: 1.15, margin: "0 0 8px" }}>
            Your circles
          </h1>
          <p style={{ fontSize: 15, color: MUTED, margin: "0 0 24px" }}>
            Every circle on this device, active and finished.
          </p>
          {circles.length === 0 && (
            <p style={{ fontSize: 15, color: MUTED }}>
              No circles yet. Create your first one.
            </p>
          )}
          {circles.map((c) => (
            <button
              key={c.id}
              data-testid={`nav-open-circle-${c.id}`}
              onClick={() => openCircle(c.id)}
              className="press"
              style={{
                ...card,
                display: "block",
                width: "100%",
                textAlign: "left",
                padding: 18,
                marginBottom: 10,
                cursor: "pointer",
              }}
            >
              <div style={{ fontSize: 17, fontWeight: 800 }}>{c.name}</div>
              <div style={{ fontSize: 14, color: MUTED, marginTop: 4 }}>
                {isFinished(c)
                  ? "Finished"
                  : `Round ${Math.min(c.currentRound, totalRounds(c))} of ${totalRounds(c)}`}{" "}
                · {c.members.length} people ·{" "}
                {coinAmount(c.amountCoin, c.saveCoin)} each week · Pot{" "}
                {coinAmount(potCoin(c), c.saveCoin)} (
                {money(potUsdLive(c, prices), "USD")})
              </div>
              {c.history.length > 0 && (
                <div style={{ fontSize: 13, color: GREEN, fontWeight: 700, marginTop: 6 }}>
                  {c.history.length} payout{c.history.length === 1 ? "" : "s"} so far
                </div>
              )}
            </button>
          ))}
          <div style={{ marginTop: 20 }}>
            <button
              data-testid="circles-create"
              onClick={() => setView({ name: "create" })}
              className="press"
              style={{
                display: "block",
                width: "100%",
                minHeight: 52,
                borderRadius: 999,
                border: "none",
                background: GREEN,
                color: "#fff",
                fontWeight: 700,
                fontSize: 17,
                cursor: "pointer",
              }}
            >
              Create a circle
            </button>
          </div>
          <p style={{ fontSize: 13, color: MUTED, textAlign: "center", margin: "12px 0 0" }}>
            Demo. No real money moves.
          </p>
        </div>
      ) : (
        <HomeView
          circles={circles}
          prices={prices}
          onCreate={() => setView({ name: "create" })}
          onCreateTemplate={(id) => setView({ name: "create", template: id })}
          onOpen={openCircle}
        />
      )}
      <footer
        style={{
          borderTop: "1px solid #e3e8e5",
          padding: "18px 20px 28px",
          fontSize: 13,
          lineHeight: 1.6,
          color: MUTED,
        }}
      >
        Ajo. Save together, take turns. Demo. No real money moves. Prices
        by CoinGecko API. Built for the CoinGecko Long Tail hackathon,
        Consumer Apps track.
      </footer>

      {/* Bottom navigation */}
      <nav
        aria-label="Main"
        style={{
          position: "fixed",
          bottom: 0,
          left: "50%",
          transform: "translateX(-50%)",
          width: "100%",
          maxWidth: 480,
          background: "#fff",
          borderTop: "1px solid #e3e8e5",
          display: "flex",
          padding: "8px 12px calc(8px + env(safe-area-inset-bottom))",
          zIndex: 40,
        }}
      >
        {nav.map((n) => {
          const isOn = navActive === n.key;
          return (
            <button
              key={n.key}
              data-testid={`nav-${n.key}`}
              onClick={() =>
                setView(
                  n.key === "home"
                    ? { name: "home" }
                    : n.key === "create"
                      ? { name: "create" }
                      : { name: "circles" }
                )
              }
              aria-current={isOn ? "page" : undefined}
              className="press"
              style={{
                flex: 1,
                minHeight: 48,
                border: "none",
                background: isOn ? GREEN_SOFT : "none",
                color: isOn ? GREEN : MUTED,
                fontWeight: isOn ? 800 : 600,
                fontSize: 15,
                borderRadius: 999,
                cursor: "pointer",
              }}
            >
              {n.label}
            </button>
          );
        })}
      </nav>
    </div>
    </SolanaWalletProvider>
  );
}
