import { useEffect, useRef, useState } from 'react';

interface AnimatedSeatCountProps {
  seatsTaken: number;
  seatLimit: number;
  reducedMotion: boolean;
}

/**
 * Smoothly animates confirmed seat counts toward their verified state value
 * (never fakes unverified bookings; snaps instantly under reducedMotion).
 */
export function AnimatedSeatCount({
  seatsTaken,
  seatLimit,
  reducedMotion,
}: AnimatedSeatCountProps) {
  const [displayed, setDisplayed] = useState(seatsTaken);
  const [popping, setPopping] = useState(false);
  const prevRef = useRef(seatsTaken);

  useEffect(() => {
    if (prevRef.current === seatsTaken) return;
    const from = prevRef.current;
    const to = seatsTaken;
    prevRef.current = seatsTaken;

    if (reducedMotion) {
      setDisplayed(to);
      return;
    }

    setPopping(true);
    const start = performance.now();
    const duration = 260;
    let rafId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setDisplayed(Math.round(from + (to - from) * eased));
      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        setDisplayed(to);
        window.setTimeout(() => setPopping(false), 120);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [seatsTaken, reducedMotion]);

  return (
    <span
      className={`font-mono-tabular inline-block ${
        reducedMotion ? '' : 'transition-transform duration-200'
      } ${popping ? 'scale-[1.08] text-[var(--z-text)]' : 'scale-100'}`}
    >
      {displayed} / {seatLimit} seats
    </span>
  );
}
