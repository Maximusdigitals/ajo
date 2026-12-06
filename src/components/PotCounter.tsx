// Pot counter: the pot counts up when the page loads, from 0 to the
// live pot, with Motion's animate() driving the value. With Reduce
// Motion on it jumps straight to the final value. Sampled live in
// verification: the on-screen number must change during the count.
"use client";

import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotion } from "motion/react";

export default function PotCounter({
  value,
  format,
  testId = "pot-amount",
}: {
  value: number;
  format: (n: number) => string;
  testId?: string;
}) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(0);
  const first = useRef(true);

  useEffect(() => {
    if (reduce) {
      setShown(value);
      first.current = false;
      return;
    }
    const from = first.current ? 0 : shown;
    first.current = false;
    const controls = animate(from, value, {
      duration: 0.9,
      ease: "easeOut",
      onUpdate: (v) => setShown(v),
    });
    return () => controls.stop();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value, reduce]);

  return (
    <span data-testid={testId} data-value={shown.toFixed(2)}>
      {format(shown)}
    </span>
  );
}
