import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import {
  computeGeniePopoverGeometry,
  MOTION_TOKENS,
  type OriginRect,
} from '../../lib/motion-system';

interface OriginPopoverProps {
  open: boolean;
  anchorRef: React.RefObject<HTMLElement | null>;
  reducedMotion: boolean;
  className?: string;
  testId?: string;
  role?: string;
  ariaLabel?: string;
  children: React.ReactNode;
}

function measureRect(el: HTMLElement | null): OriginRect | null {
  if (!el || !el.isConnected) return null;
  const r = el.getBoundingClientRect();
  if (r.width <= 0 || r.height <= 0) return null;
  return { left: r.left, top: r.top, width: r.width, height: r.height };
}

/**
 * Genie-inspired contextual popover & dropdown surface.
 * Emerges continuously from its triggering pill/button with subtle funnel geometry
 * and smoothly returns back into the trigger when dismissed. Fully interruptible.
 */
export function OriginPopover({
  open,
  anchorRef,
  reducedMotion,
  className = '',
  testId,
  role,
  ariaLabel,
  children,
}: OriginPopoverProps) {
  const [rendered, setRendered] = useState(open);
  const [phase, setPhase] = useState<'open' | 'closing'>('open');

  const panelRef = useRef<HTMLDivElement | null>(null);
  const animRef = useRef<Animation | null>(null);
  const cachedChildrenRef = useRef<React.ReactNode>(children);

  if (open) {
    cachedChildrenRef.current = children;
  }

  // Synchronize mount/unmount lifecycle with smooth reversible Genie dismissal
  useEffect(() => {
    if (open) {
      setRendered(true);
      setPhase('open');
      return;
    }

    if (!rendered) return;

    if (reducedMotion) {
      if (animRef.current) {
        animRef.current.cancel();
        animRef.current = null;
      }
      setRendered(false);
      return;
    }

    setPhase('closing');
  }, [open, rendered, reducedMotion]);

  // Run compositor-only WAAPI Genie emergence / reverse dismissal
  useLayoutEffect(() => {
    if (!rendered) return;
    const panel = panelRef.current;
    if (!panel) return;

    if (animRef.current) {
      animRef.current.cancel();
      animRef.current = null;
    }

    if (reducedMotion || typeof panel.animate !== 'function') {
      if (phase === 'closing') {
        setRendered(false);
      }
      return;
    }

    const triggerRect = measureRect(anchorRef.current);
    const panelRect = measureRect(panel);
    const geom = computeGeniePopoverGeometry(triggerRect, panelRect, {
      width: window.innerWidth,
      height: window.innerHeight,
    });

    panel.style.transformOrigin = `${geom.originXPercent.toFixed(1)}% ${geom.originYPercent.toFixed(1)}%`;

    const collapsedTransform = `translate3d(${geom.startDx.toFixed(1)}px, ${geom.startDy.toFixed(1)}px, 0) scale(${geom.startScaleX.toFixed(3)}, ${geom.startScaleY.toFixed(3)})`;
    const expandedTransform = 'translate3d(0, 0, 0) scale(1, 1)';

    if (phase === 'open') {
      const anim = panel.animate(
        [
          { opacity: 0, transform: collapsedTransform },
          { opacity: 1, transform: expandedTransform },
        ],
        {
          duration: MOTION_TOKENS.duration.genie,
          easing: MOTION_TOKENS.easing.spring,
          fill: 'none',
        }
      );
      animRef.current = anim;
      anim.onfinish = () => {
        if (animRef.current === anim) animRef.current = null;
      };
    } else {
      const anim = panel.animate(
        [
          { opacity: 1, transform: expandedTransform },
          { opacity: 0, transform: collapsedTransform },
        ],
        {
          duration: MOTION_TOKENS.duration.genieClose,
          easing: MOTION_TOKENS.easing.exit,
          fill: 'forwards',
        }
      );
      animRef.current = anim;
      anim.onfinish = () => {
        if (animRef.current === anim) {
          animRef.current = null;
          setRendered(false);
        }
      };
    }

    return () => {
      if (animRef.current) {
        animRef.current.cancel();
        animRef.current = null;
      }
    };
  }, [rendered, phase, anchorRef, reducedMotion]);

  if (!rendered) return null;

  return (
    <div
      ref={panelRef}
      data-testid={testId}
      data-motion-state={phase}
      role={role}
      aria-label={ariaLabel}
      className={`${className} ${phase === 'closing' ? 'pointer-events-none' : ''}`}
      style={{ willChange: 'transform, opacity' }}
    >
      {open ? children : cachedChildrenRef.current}
    </div>
  );
}
