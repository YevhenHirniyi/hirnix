'use client';

import { useSyncExternalStore } from 'react';
import { ArrowUpRight, Send } from 'lucide-react';
import type { GiftCopy } from '@/config/gift/uk';
import { GIFT_PATH } from '@/config/gift/settings';
import { getHandoff, trackGift, type GiftHandoff } from './client';

const noop = () => () => {};
// Stable snapshots for useSyncExternalStore (the handoff never changes on this page).
let cached: GiftHandoff | null | undefined;
const read = () => (cached === undefined ? (cached = getHandoff()) : cached);

export function GiftThanks({ t }: { t: GiftCopy['thanks'] }) {
  const mounted = useSyncExternalStore(noop, () => true, () => false);
  const h = useSyncExternalStore(noop, read, () => null);

  if (!mounted) return <div className="gf-steps gf-steps--loading" aria-busy="true" />;

  if (!h) {
    return (
      <div className="gf-card gf-empty">
        <p>{t.noToken}</p>
        <a className="gf-submit" href={`${GIFT_PATH}${typeof window !== 'undefined' ? window.location.search : ''}`}>{t.backToForm}</a>
      </div>
    );
  }

  const [guide, telegram, mail] = t.steps;
  return (
    <>
      <p className="gf-thanks-lead">{h.name ? t.leadNamed.replace('{name}', h.name) : t.lead}</p>
      <ol className="gf-steps">
        <li className="gf-step">
          <span className="gf-step-n" aria-hidden>1</span>
          <div>
            <h2 className="gf-step-title">{guide.title}</h2>
            <p>{guide.text}</p>
            <a className="gf-btn-outline" href={h.guideUrl} target="_blank" rel="noopener" onClick={() => trackGift('gift_guide_click')}>
              {guide.action}<ArrowUpRight size={18} strokeWidth={2.4} aria-hidden />
            </a>
          </div>
        </li>
        {h.botUrl && (
          <li className="gf-step gf-step--main">
            <span className="gf-step-n" aria-hidden>2</span>
            <div>
              <h2 className="gf-step-title">{telegram.title}</h2>
              <p>{telegram.text}</p>
              <a className="gf-submit gf-tg" href={h.botUrl} onClick={() => trackGift('gift_telegram_click')}>
                <Send size={20} strokeWidth={2.2} aria-hidden />{telegram.action}
              </a>
            </div>
          </li>
        )}
        <li className="gf-step">
          <span className="gf-step-n" aria-hidden>{h.botUrl ? 3 : 2}</span>
          <div>
            <h2 className="gf-step-title">{mail.title}</h2>
            <p>{mail.text}</p>
          </div>
        </li>
      </ol>
    </>
  );
}
