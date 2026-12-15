'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import { ArrowUp } from 'lucide-react';
import { readConsent, serverConsent, subscribeConsent } from '@/components/site/legal/consent';
import { trackGift } from './client';

/**
 * Mobile sticky button: shown while the form is out of view, scrolls back to
 * it and focuses the first field. Hidden while the cookie banner is open, so
 * the two never overlap.
 */
export function StickyCta({ label, targetId }: { label: string; targetId: string }) {
  const [visible, setVisible] = useState(false);
  const consent = useSyncExternalStore(subscribeConsent, readConsent, serverConsent);

  useEffect(() => {
    const target = document.getElementById(targetId);
    if (!target || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([entry]) => setVisible(!entry.isIntersecting), { threshold: 0 });
    io.observe(target);
    return () => io.disconnect();
  }, [targetId]);

  const show = visible && consent !== '';

  const onClick = () => {
    trackGift('gift_sticky_click');
    const target = document.getElementById(targetId);
    if (!target) return;
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    target.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' });
    target.querySelector<HTMLInputElement>('input:not([tabindex="-1"])')?.focus({ preventScroll: true });
  };

  return (
    <div className={`gf-sticky${show ? ' is-visible' : ''}`} aria-hidden={!show}>
      <button type="button" className="gf-submit gf-sticky-btn" onClick={onClick} tabIndex={show ? 0 : -1}>
        {label}
        <ArrowUp size={20} strokeWidth={2.4} aria-hidden />
      </button>
    </div>
  );
}
