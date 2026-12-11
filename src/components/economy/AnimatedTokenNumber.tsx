import { useEffect, useRef, useState } from 'react';

interface AnimatedTokenNumberProps {
  value: number;
  reducedMotion?: boolean;
  className?: string;
  prefix?: string;
  suffix?: string;
}

/**
 * Smoothly interpolates confirmed token or summary values without synthetic jitter.
 */
export function AnimatedTokenNumber({
  value,
  reducedMotion = false,
  className = '',
  prefix = '',
  suffix = '',
}: AnimatedTokenNumberProps) {
  const [displayed, setDisplayed] = useState(value);
  const currentRef = useRef(value);
  const rafRef = useRef<number | null>(null);

  useEffect(() => {
    if (reducedMotion || currentRef.current === value) {
      currentRef.current = value;
      setDisplayed(value);
      return;
    }

    const startVal = currentRef.current;
    const diff = value - startVal;
    const duration = 380;
    const startTime = performance.now();

    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
    }

    const tick = (now: number) => {
      const elapsed = now - startTime;
      const t = Math.min(1, elapsed / duration);
      // Ease-out expo
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);
      const next = Math.round(startVal + diff * eased);
      currentRef.current = next;
      setDisplayed(next);

      if (t < 1) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        currentRef.current = value;
        setDisplayed(value);
        rafRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) {
        cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      }
    };
  }, [value, reducedMotion]);

  return (
    <span className={className}>
      {prefix}
      {displayed.toLocaleString()}
      {suffix}
    </span>
  );
}
