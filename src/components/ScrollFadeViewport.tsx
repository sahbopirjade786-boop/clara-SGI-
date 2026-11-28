import React, { useEffect, useRef, useCallback } from 'react';

interface ScrollFadeViewportProps {
  children: React.ReactNode;
  variant?: 'timeline' | 'compact';
  enabled?: boolean;
  wrapperClassName?: string;
  className?: string;
  scrollRef?: React.RefObject<HTMLDivElement | null>;
  contentVersion?: number | string;
  onScroll?: (e: React.UIEvent<HTMLDivElement>) => void;
}

/**
 * Zero-lag GPU-composited scroll fade viewport (ChatGPT-style).
 * Smoothly fades top lines out (opacity 1 -> 0) while scrolling down
 * and fades them back in (opacity 0 -> 1) while scrolling back up,
 * updating CSS custom properties via rAF with zero React re-renders or layout shift.
 */
export const ScrollFadeViewport: React.FC<ScrollFadeViewportProps> = ({
  children,
  variant = 'timeline',
  enabled = true,
  wrapperClassName = '',
  className = '',
  scrollRef,
  contentVersion,
  onScroll,
}) => {
  const shellRef = useRef<HTMLDivElement | null>(null);
  const internalScrollRef = useRef<HTMLDivElement | null>(null);
  const rafIdRef = useRef<number | null>(null);
  const lastStateRef = useRef<{ top: string; bottom: string }>({ top: '', bottom: '' });

  const setMergedScrollRef = useCallback(
    (node: HTMLDivElement | null) => {
      internalScrollRef.current = node;
      if (scrollRef && 'current' in scrollRef) {
        (scrollRef as React.MutableRefObject<HTMLDivElement | null>).current = node;
      }
    },
    [scrollRef]
  );

  const syncFadeMask = useCallback(() => {
    const shell = shellRef.current;
    const scroller = internalScrollRef.current;
    if (!shell || !scroller) return;

    if (!enabled) {
      if (lastStateRef.current.top !== '1' || lastStateRef.current.bottom !== '1') {
        shell.style.setProperty('--clara-top-alpha-0', '1');
        shell.style.setProperty('--clara-top-alpha-1', '1');
        shell.style.setProperty('--clara-top-alpha-2', '1');
        shell.style.setProperty('--clara-top-alpha-3', '1');
        shell.style.setProperty('--clara-bottom-alpha-0', '1');
        shell.style.setProperty('--clara-bottom-alpha-1', '1');
        lastStateRef.current = { top: '1', bottom: '1' };
      }
      return;
    }

    const maxScroll = Math.max(0, scroller.scrollHeight - scroller.clientHeight);
    if (maxScroll <= 2) {
      if (lastStateRef.current.top !== '0' || lastStateRef.current.bottom !== '0') {
        shell.style.setProperty('--clara-top-alpha-0', '1');
        shell.style.setProperty('--clara-top-alpha-1', '1');
        shell.style.setProperty('--clara-top-alpha-2', '1');
        shell.style.setProperty('--clara-top-alpha-3', '1');
        shell.style.setProperty('--clara-bottom-alpha-0', '1');
        shell.style.setProperty('--clara-bottom-alpha-1', '1');
        lastStateRef.current = { top: '0', bottom: '0' };
      }
      return;
    }

    const topRampPx = variant === 'compact' ? 24 : 44;
    const bottomRampPx = variant === 'compact' ? 16 : 28;

    const rawTop = Math.min(1, Math.max(0, scroller.scrollTop / topRampPx));
    const t = rawTop * rawTop * (3 - 2 * rawTop); // Smoothstep S-curve

    const distBottom = Math.max(0, maxScroll - scroller.scrollTop);
    const rawBottom = Math.min(1, Math.max(0, distBottom / bottomRampPx));
    const b = rawBottom * rawBottom * (3 - 2 * rawBottom);

    const topKey = t.toFixed(3);
    const bottomKey = b.toFixed(3);

    if (lastStateRef.current.top !== topKey) {
      shell.style.setProperty('--clara-top-alpha-0', (1 - t).toFixed(3));
      shell.style.setProperty('--clara-top-alpha-1', (1 - 0.85 * t).toFixed(3));
      shell.style.setProperty('--clara-top-alpha-2', (1 - 0.52 * t).toFixed(3));
      shell.style.setProperty('--clara-top-alpha-3', (1 - 0.18 * t).toFixed(3));
      lastStateRef.current.top = topKey;
    }

    if (lastStateRef.current.bottom !== bottomKey) {
      shell.style.setProperty('--clara-bottom-alpha-1', (1 - 0.35 * b).toFixed(3));
      shell.style.setProperty('--clara-bottom-alpha-0', (1 - 0.88 * b).toFixed(3));
      lastStateRef.current.bottom = bottomKey;
    }
  }, [enabled, variant]);

  const scheduleSync = useCallback(() => {
    if (rafIdRef.current !== null) return;
    rafIdRef.current = window.requestAnimationFrame(() => {
      rafIdRef.current = null;
      syncFadeMask();
    });
  }, [syncFadeMask]);

  useEffect(() => {
    syncFadeMask();
  }, [syncFadeMask, contentVersion]);

  useEffect(() => {
    const scroller = internalScrollRef.current;
    if (!scroller) return;

    const handleNativeScroll = () => {
      scheduleSync();
    };

    scroller.addEventListener('scroll', handleNativeScroll, { passive: true });

    let resizeObserver: ResizeObserver | null = null;
    if (typeof ResizeObserver !== 'undefined') {
      resizeObserver = new ResizeObserver(() => {
        scheduleSync();
      });
      resizeObserver.observe(scroller);
    }

    return () => {
      scroller.removeEventListener('scroll', handleNativeScroll);
      if (resizeObserver) resizeObserver.disconnect();
      if (rafIdRef.current !== null) {
        window.cancelAnimationFrame(rafIdRef.current);
        rafIdRef.current = null;
      }
    };
  }, [scheduleSync]);

  const shellClasses = enabled
    ? `clara-scroll-fade-shell ${variant === 'compact' ? 'clara-scroll-fade-compact' : ''} ${wrapperClassName}`
    : wrapperClassName;

  return (
    <div ref={shellRef} className={shellClasses.trim()}>
      <div
        ref={setMergedScrollRef}
        onScroll={onScroll}
        className={`${className} overscroll-y-contain`.trim()}
      >
        {children}
      </div>
    </div>
  );
};
