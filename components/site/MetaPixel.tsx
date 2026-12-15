import { Suspense } from "react";
import Script from "next/script";
import { MetaPixelRouteTracker } from "@/components/site/MetaPixelRouteTracker";
import { META_PIXEL_ID as PIXEL_ID } from "@/config/meta";

/**
 * Meta (Facebook) Pixel. Mounted by ConsentTrackers only after cookie consent; no <noscript>
 * fallback, since without JS there is no way to consent. The init snippet fires the
 * first PageView; the tracker sends one on each App Router navigation.
 */
export function MetaPixel() {
  return (
    <>
      <Script id="meta-pixel" strategy="afterInteractive">
        {`!function(f,b,e,v,n,t,s)
{if(f.fbq)return;n=f.fbq=function(){n.callMethod?
n.callMethod.apply(n,arguments):n.queue.push(arguments)};
if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';
n.queue=[];t=b.createElement(e);t.async=!0;
t.src=v;s=b.getElementsByTagName(e)[0];
s.parentNode.insertBefore(t,s)}(window, document,'script',
'https://connect.facebook.net/en_US/fbevents.js');
fbq('init', '${PIXEL_ID}');
fbq('track', 'PageView');`}
      </Script>
      <Suspense fallback={null}>
        <MetaPixelRouteTracker />
      </Suspense>
    </>
  );
}
