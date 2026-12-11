import { useEffect, useRef, useState } from 'react';

/**
 * Coordinated motion driver that animates confirmed numeric balances (ZT, XP,
 * streak) from a single shared requestAnimationFrame timeline so every visual
 * counter moves together as one continuous event.
 *
 * Strictly reflects confirmed values — never fabricates unconfirmed grants.
 */
export function useCoordinatedCounters(
  targets: { tokens: number; xp: number; streak: number },
  reducedMotion: boolean
): {
  tokens: number;
  xp: number;
  streak: number;
  motionProgress: number;
  isAnimating: boolean;
} {
  const [display, setDisplay] = useState({
    tokens: targets.tokens,
    xp: targets.xp,
    streak: targets.streak,
    motionProgress: 1,
    isAnimating: false,
  });

  const currentRef = useRef({
    tokens: targets.tokens,
    xp: targets.xp,
    streak: targets.streak,
  });

  useEffect(() => {
    const start = { ...currentRef.current };
    const changed =
      start.tokens !== targets.tokens ||
      start.xp !== targets.xp ||
      start.streak !== targets.streak;

    if (!changed) return;

    if (reducedMotion || typeof window === 'undefined') {
      currentRef.current = { ...targets };
      setDisplay({
        tokens: targets.tokens,
        xp: targets.xp,
        streak: targets.streak,
        motionProgress: 1,
        isAnimating: false,
      });
      return;
    }

    const duration = 560;
    const startTime = performance.now();
    let frameId = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - startTime) / duration);
      // Smooth exponential ease-out matching Zenyth's Apple/visionOS motion curve
      const eased = t === 1 ? 1 : 1 - Math.pow(2, -10 * t);

      const nextTokens = Math.round(start.tokens + (targets.tokens - start.tokens) * eased);
      const nextXp = Math.round(start.xp + (targets.xp - start.xp) * eased);
      const nextStreak = Math.round(start.streak + (targets.streak - start.streak) * eased);

      currentRef.current = {
        tokens: nextTokens,
        xp: nextXp,
        streak: nextStreak,
      };

      setDisplay({
        tokens: nextTokens,
        xp: nextXp,
        streak: nextStreak,
        motionProgress: eased,
        isAnimating: t < 1,
      });

      if (t < 1) {
        frameId = window.requestAnimationFrame(tick);
      }
    };

    frameId = window.requestAnimationFrame(tick);
    return () => window.cancelAnimationFrame(frameId);
  }, [targets.tokens, targets.xp, targets.streak, reducedMotion]);

  return display;
}
