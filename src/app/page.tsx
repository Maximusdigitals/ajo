// Ajo home page. Three views: home, create, circle. All state lives
// in this file and is saved to local storage on the device.
"use client";

import { useEffect, useState } from "react";
import PriceBar from "../components/PriceBar";
import WalletButton from "../components/WalletButton";
import HomeView from "../components/HomeView";
import CreateView from "../components/CreateView";
import CircleView from "../components/CircleView";
import { usePrices } from "../lib/usePrices";
import { ensureDemo, loadCircles, saveCircles } from "../lib/store";
import type { Circle } from "../lib/circle";

type View =
  | { name: "home" }
  | { name: "create" }
  | { name: "circle"; id: string };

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

  return (
    <div
      style={{
        maxWidth: 480,
        margin: "0 auto",
        minHeight: "100vh",
        background: "#fff",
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
        <div style={{ padding: 40, textAlign: "center", color: "#5c6b64" }}>
          Loading.
        </div>
      ) : view.name === "create" ? (
        <CreateView
          prices={prices}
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
      ) : (
        <HomeView
          circles={circles}
          prices={prices}
          onCreate={() => setView({ name: "create" })}
          onOpen={openCircle}
        />
      )}
      <footer
        style={{
          borderTop: "1px solid #e3e8e5",
          padding: "18px 20px 28px",
          fontSize: 13,
          lineHeight: 1.6,
          color: "#5c6b64",
        }}
      >
        Ajo. Save together, take turns. Demo. No real money moves. Prices
        by CoinGecko API. Built for the CoinGecko Long Tail hackathon,
        Consumer Apps track.
      </footer>
    </div>
  );
}
