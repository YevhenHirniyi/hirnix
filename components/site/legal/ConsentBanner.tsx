'use client';

import { useEffect, useState, useSyncExternalStore } from 'react';
import type { ConsentCopy } from '@/config/site/legal/types';
import { OPEN_EVENT, readConsent, serverConsent, subscribeConsent, writeConsent } from './consent';

/**
 * Cookie banner: shown until the visitor accepts or declines, and again when
 * the footer "Cookie settings" link is used. Accept and decline are equally
 * prominent (EDPB guidance / ÚOOÚ).
 */
export function ConsentBanner({ t, policyHref }: { t: ConsentCopy; policyHref: string }) {
  const consent = useSyncExternalStore(subscribeConsent, readConsent, serverConsent);
  // null until mounted, so the banner never renders on the server.
  const mounted = useSyncExternalStore(() => () => {}, () => true, () => false);
  const [reopened, setReopened] = useState(false);

  useEffect(() => {
    const open = () => setReopened(true);
    window.addEventListener(OPEN_EVENT, open);
    return () => window.removeEventListener(OPEN_EVENT, open);
  }, []);

  if (!mounted || (consent && !reopened)) return null;

  const choose = (v: 'granted' | 'denied') => { setReopened(false); writeConsent(v); };

  return (
    <div className="cc" role="dialog" aria-modal="false" aria-labelledby="cc-title" aria-describedby="cc-text">
      <p className="cc-title" id="cc-title">{t.title}</p>
      <p className="cc-text" id="cc-text">
        {t.text} <a href={policyHref}>{t.policyLink}</a>
      </p>
      <div className="cc-actions">
        <button type="button" className="cc-btn" onClick={() => choose('denied')}>{t.reject}</button>
        <button type="button" className="cc-btn cc-btn--primary" onClick={() => choose('granted')}>{t.accept}</button>
      </div>
    </div>
  );
}

/** Footer link that reopens the banner. */
export function ConsentSettingsLink({ label }: { label: string }) {
  return (
    <button type="button" className="cc-settings" onClick={() => window.dispatchEvent(new Event(OPEN_EVENT))}>
      {label}
    </button>
  );
}
