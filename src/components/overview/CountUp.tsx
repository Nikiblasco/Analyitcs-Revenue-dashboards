import { useEffect, useRef, useState } from "react";

import {
  hasIntroPlayed,
  motionAllowed,
} from "../../lib/motion";

const DURATION_MS = 900;

type CountUpProps = {
  value: number;
  format: (value: number) => string;
};

/*
 * Shows `value`. On the first load of a visit, and only when the person has
 * not asked for reduced motion, it counts up from 0 once. Later refreshes
 * and page switches show the number straight away.
 */
export default function CountUp({ value, format }: CountUpProps) {
  const [animating, setAnimating] = useState(
    () => motionAllowed() && !hasIntroPlayed() && value > 0,
  );
  const [shown, setShown] = useState(0);

  const latest = useRef(value);

  useEffect(() => {
    latest.current = value;
  }, [value]);

  useEffect(() => {
    if (!animating) {
      return;
    }

    let frame = 0;
    const startedAt = performance.now();

    const step = (time: number) => {
      const progress = Math.min(1, (time - startedAt) / DURATION_MS);
      // ease-out cubic
      const eased = 1 - Math.pow(1 - progress, 3);

      setShown(latest.current * eased);

      if (progress < 1) {
        frame = requestAnimationFrame(step);
      } else {
        setAnimating(false);
      }
    };

    frame = requestAnimationFrame(step);

    return () => cancelAnimationFrame(frame);
  }, [animating]);

  return <>{format(animating ? shown : value)}</>;
}
