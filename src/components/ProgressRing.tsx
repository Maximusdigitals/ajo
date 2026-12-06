// Progress ring: round X of N as a ring, not just a bar. The ring
// animates with a spring (Motion) from its current value, so it never
// jumps. Sampled live in verification: the stroke offset must move.
"use client";

import { motion, useReducedMotion } from "motion/react";

export default function ProgressRing({
  round,
  total,
  size = 120,
}: {
  round: number;
  total: number;
  size?: number;
}) {
  const reduce = useReducedMotion();
  const stroke = 10;
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  const done = Math.max(0, Math.min(total, round - 1));
  const frac = total > 0 ? done / total : 0;
  return (
    <div
      data-testid="progress-ring"
      data-fraction={frac.toFixed(3)}
      style={{ position: "relative", width: size, height: size, flexShrink: 0 }}
    >
      <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
        <circle
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#e3e8e5"
          strokeWidth={stroke}
        />
        <motion.circle
          data-testid="progress-ring-arc"
          cx={size / 2}
          cy={size / 2}
          r={r}
          fill="none"
          stroke="#0e6b4f"
          strokeWidth={stroke}
          strokeLinecap="round"
          strokeDasharray={c}
          initial={{ strokeDashoffset: c }}
          animate={{ strokeDashoffset: c * (1 - frac) }}
          transition={
            reduce
              ? { duration: 0 }
              : { type: "spring", stiffness: 90, damping: 20 }
          }
        />
      </svg>
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <div style={{ fontSize: 20, fontWeight: 800, lineHeight: 1.1 }}>
          {Math.min(round, total)} of {total}
        </div>
        <div style={{ fontSize: 12, color: "#5c6b64" }}>rounds</div>
      </div>
    </div>
  );
}
