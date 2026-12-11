import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  computeOriginSurfaceDelta,
  MOTION_TOKENS,
  type OriginRect,
} from '../../lib/motion-system';
import {
  getRecentInteractionOrigin,
  resolveLiveOriginRect,
  type InteractionOriginSnapshot,
} from '../../hooks/useMotionPrimitives';

interface OriginModalSurfaceProps {
  open: boolean;
  onClose: () => void;
  reducedMotion: boolean;
  variant?: 'center' | 'drawer-right';
  zIndexClass?: string;
  backdropClassName?: string;
  containerClassName?: string;
  surfaceClassName?: string;
  testId?: string;
  ariaLabel?: string;
  ariaLabelledBy?: string;
  children: React.ReactNode;
}

function measureRect(el: HTMLElement | null): OriginRect | null {
  if (!el || !el.isConnected) return null;
  const r = el.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return null;
  return { left: r.left, top: r.top, width: r.width, height: r.height };
}

/**
 * Reversible origin-anchored portal modal / drawer / detail sheet.
 *
 * - Opens directly from the triggering card, row, avatar, or button via FLIP.
 * - Reverses smoothly back toward the live origin rect when dismissed (with a
 *   graceful quiet fade fallback if the origin scrolled off-screen or unmounted).
 * - Portaled into document.body so ancestor transforms never break fixed layout.
 * - Fully interruptible and compliant with Reduced Motion.
 */
export function OriginModalSurface({
  open,
  onClose,
  reducedMotion,
  variant = 'center',
  zIndexClass = 'z-[80]',
  backdropClassName = 'bg-black/58 backdrop-blur-[10px]',
  containerClassName,
  surfaceClassName = '',
  testId,
  ariaLabel,
  ariaLabelledBy,
  children,
}: OriginModalSurfaceProps) {
  const [rendered, setRendered] = useState(open);
  const [phase, setPhase] = useState<'open' | 'closing'>('open');

  const surfaceRef = useRef<HTMLDivElement | null>(null);
  const backdropRef = useRef<HTMLDivElement | null>(null);
  const originSnapshotRef = useRef<InteractionOriginSnapshot | null>(null);
  const surfaceAnimRef = useRef<Animation | null>(null);
  const backdropAnimRef = useRef<Animation | null>(null);
  const cachedChildrenRef = useRef<React.ReactNode>(children);
  const prevOpenRef = useRef<boolean>(false);

  if (open) {
    cachedChildrenRef.current = children;
  }

  // Capture triggering element rect on rising edge of `open`
  if (open && !prevOpenRef.current) {
    originSnapshotRef.current = getRecentInteractionOrigin();
  }
  prevOpenRef.current = open;

  // Escape-to-close while active
  useEffect(() => {
    if (!open) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [open, onClose]);

  // Coordinate mount/unmount lifecycle for reversible exit animation
  useEffect(() => {
    if (open) {
      setRendered(true);
      setPhase('open');
      return;
    }

    if (!rendered) return;

    if (reducedMotion) {
      surfaceAnimRef.current?.cancel();
      backdropAnimRef.current?.cancel();
      surfaceAnimRef.current = null;
      backdropAnimRef.current = null;
      setRendered(false);
      return;
    }

    setPhase('closing');
  }, [open, rendered, reducedMotion]);

  // Execute compositor-only WAAPI FLIP open and reverse-origin dismissal
  useLayoutEffect(() => {
    if (!rendered) return;
    const surface = surfaceRef.current;
    const backdrop = backdropRef.current;
    if (!surface) return;

    surfaceAnimRef.current?.cancel();
    backdropAnimRef.current?.cancel();
    surfaceAnimRef.current = null;
    backdropAnimRef.current = null;

    if (reducedMotion || typeof surface.animate !== 'function') {
      if (phase === 'closing') {
        setRendered(false);
      }
      return;
    }

    const originRect = resolveLiveOriginRect(originSnapshotRef.current);
    const targetRect = measureRect(surface);
    const delta = computeOriginSurfaceDelta(
      originRect,
      targetRect,
      { width: window.innerWidth, height: window.innerHeight },
      variant
    );

    const originTransform = `translate3d(${delta.dx.toFixed(1)}px, ${delta.dy.toFixed(1)}px, 0) scale(${delta.scaleX.toFixed(3)}, ${delta.scaleY.toFixed(3)})`;
    const restingTransform = 'translate3d(0, 0, 0) scale(1, 1)';

    if (phase === 'open') {
      const sAnim = surface.animate(
        [
          { opacity: delta.hasOrigin ? 0.35 : 0, transform: originTransform },
          { opacity: 1, transform: restingTransform },
        ],
        {
          duration: MOTION_TOKENS.duration.expand,
          easing: MOTION_TOKENS.easing.standard,
          fill: 'none',
        }
      );
      surfaceAnimRef.current = sAnim;
      sAnim.onfinish = () => {
        if (surfaceAnimRef.current === sAnim) surfaceAnimRef.current = null;
      };

      if (backdrop && typeof backdrop.animate === 'function') {
        const bAnim = backdrop.animate([{ opacity: 0 }, { opacity: 1 }], {
          duration: MOTION_TOKENS.duration.slide,
          easing: MOTION_TOKENS.easing.standard,
          fill: 'none',
        });
        backdropAnimRef.current = bAnim;
        bAnim.onfinish = () => {
          if (backdropAnimRef.current === bAnim) backdropAnimRef.current = null;
        };
      }
    } else {
      const sAnim = surface.animate(
        [
          { opacity: 1, transform: restingTransform },
          { opacity: 0, transform: originTransform },
        ],
        {
          duration: MOTION_TOKENS.duration.close,
          easing: MOTION_TOKENS.easing.exit,
          fill: 'forwards',
        }
      );
      surfaceAnimRef.current = sAnim;

      if (backdrop && typeof backdrop.animate === 'function') {
        const bAnim = backdrop.animate([{ opacity: 1 }, { opacity: 0 }], {
          duration: MOTION_TOKENS.duration.close,
          easing: MOTION_TOKENS.easing.exit,
          fill: 'forwards',
        });
        backdropAnimRef.current = bAnim;
      }

      sAnim.onfinish = () => {
        if (surfaceAnimRef.current === sAnim) {
          surfaceAnimRef.current = null;
          backdropAnimRef.current = null;
          setRendered(false);
        }
      };
    }

    return () => {
      surfaceAnimRef.current?.cancel();
      backdropAnimRef.current?.cancel();
      surfaceAnimRef.current = null;
      backdropAnimRef.current = null;
    };
  }, [rendered, phase, variant, reducedMotion]);

  if (!rendered || typeof document === 'undefined') return null;

  const defaultContainer =
    variant === 'drawer-right'
      ? `fixed inset-0 ${zIndexClass} flex justify-end`
      : `fixed inset-0 ${zIndexClass} flex items-center justify-center p-4 sm:p-6`;

  return createPortal(
    <div
      data-testid={testId}
      data-motion-state={phase}
      role="dialog"
      aria-modal="true"
      aria-label={ariaLabel}
      aria-labelledby={ariaLabelledBy}
      className={`${containerClassName ?? defaultContainer} ${
        phase === 'closing' ? 'pointer-events-none' : ''
      }`}
    >
      {/* Dimmed Backdrop */}
      <div
        ref={backdropRef}
        aria-hidden="true"
        onClick={onClose}
        className={`fixed inset-0 ${backdropClassName}`}
      />

      {/* Origin-Anchored Surface */}
      <div
        ref={surfaceRef}
        className={`relative z-10 ${surfaceClassName}`}
        style={{ willChange: 'transform, opacity' }}
        onClick={(e) => e.stopPropagation()}
      >
        {open ? children : cachedChildrenRef.current}
      </div>
    </div>,
    document.body
  );
}
