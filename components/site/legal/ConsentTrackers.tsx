'use client';

import { useSyncExternalStore } from 'react';
import Script from 'next/script';
import { MetaPixel } from '@/components/site/MetaPixel';
import { readConsent, serverConsent, subscribeConsent } from './consent';

/** Loads Plerdy and Meta Pixel only after the visitor accepted cookies. */
export function ConsentTrackers() {
  const consent = useSyncExternalStore(subscribeConsent, readConsent, serverConsent);
  if (consent !== 'granted') return null;
  return (
    <>
      <MetaPixel />
      <Script id="plerdy" strategy="afterInteractive">
        {`(function(w,d){
  if(w.__plerdyCode)return;
  w.__plerdyCode=1;
  w._protocol=w.location.protocol=="https:"?"https://":"http://";
  w._site_hash_code="88bde5cc61a4360ca02023839010e6a8";
  w._suid=80669;
  var s=d.createElement("script");
  s.async=true;
  s.referrerPolicy="strict-origin-when-cross-origin";
  s.src="https://a.plerdy.com/public/js/click/main.js?v="+Math.random();
  d.head.appendChild(s);
})(window,document);`}
      </Script>
    </>
  );
}
