// Local storage for circles. Phase 1 keeps everything on the device.
// Nothing leaves the phone. A real shared circle with a server is a
// later phase.
import { Circle, demoCircle, normalizeCircle } from "./circle";

const KEY = "ajo-circles-v1";
const DEMO_SEEN_KEY = "ajo-demo-seen-v1";

export function loadCircles(): Circle[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as Circle[];
    return Array.isArray(parsed) ? parsed.map(normalizeCircle) : [];
  } catch {
    return [];
  }
}

export function saveCircles(circles: Circle[]): void {
  try {
    window.localStorage.setItem(KEY, JSON.stringify(circles));
  } catch {
    // Storage full or blocked. The app still works for the session.
  }
}

/** First visit: seed the demo circle so the home screen shows a real example. */
export function ensureDemo(): Circle[] {
  const existing = loadCircles();
  if (existing.length > 0) return existing;
  if (typeof window !== "undefined") {
    if (window.localStorage.getItem(DEMO_SEEN_KEY)) return existing;
    window.localStorage.setItem(DEMO_SEEN_KEY, "1");
  }
  const seeded = [demoCircle()];
  saveCircles(seeded);
  return seeded;
}

// Demo wallet. Phase 1 has no real wallet connection yet, so the
// wallet is a demo one, clearly labelled as such. It never claims to
// be a real wallet and it never moves real money.
export type DemoWallet = { address: string; label: string };

const WALLET_KEY = "ajo-demo-wallet-v1";

export function loadDemoWallet(): DemoWallet | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(WALLET_KEY);
    return raw ? (JSON.parse(raw) as DemoWallet) : null;
  } catch {
    return null;
  }
}

export function connectDemoWallet(): DemoWallet {
  const address = "Demo" + Math.random().toString(36).slice(2, 8).toUpperCase();
  const wallet = { address, label: "Demo wallet" };
  try {
    window.localStorage.setItem(WALLET_KEY, JSON.stringify(wallet));
  } catch {
    // Ignore storage errors.
  }
  return wallet;
}

export function disconnectDemoWallet(): void {
  try {
    window.localStorage.removeItem(WALLET_KEY);
  } catch {
    // Ignore storage errors.
  }
}
