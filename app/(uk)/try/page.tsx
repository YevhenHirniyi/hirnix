import type { Metadata } from 'next';
import Script from 'next/script';
import { TrialForm } from '@/components/site/TrialForm';
import { giftUk } from '@/config/gift/uk';
import { getCopy } from '@/config/site/copy';
import { ROUTES } from '@/config/site/routes';
import { leadFromCookie, trialPrefill } from '@/lib/gift/trial';
import './try.css';

// Opened from the gift bot inside Telegram: only the trial form. Not linked from the site.
export const dynamic = 'force-dynamic';
export const metadata: Metadata = {
  title: { absolute: `${giftUk.tryPage.title} — Hirnix` },
  robots: { index: false, follow: false },
};

export default async function TryPage() {
  const copy = getCopy('uk');
  const lead = await leadFromCookie();
  const t = giftUk.tryPage;
  return (
    <main id="main" className="try">
      <header className="try-head">
        <p className="try-logo">hirnix<span aria-hidden>.</span></p>
        <h1>{t.title}</h1>
        <p>{lead ? t.leadKnown : t.lead}</p>
      </header>
      <div className="try-card">
        <TrialForm
          t={copy.demo.trial}
          common={copy.common.form}
          locale="uk"
          privacyHref={ROUTES.privacy.path}
          page="gift-bot"
          submitLabel={copy.demo.cta.submit}
          prefill={lead ? trialPrefill(lead) : undefined}
        />
      </div>
      {/* Full height, and a downward scroll in the form must not close the page. */}
      <Script id="tg-sdk" src="https://telegram.org/js/telegram-web-app.js" strategy="beforeInteractive" />
      <Script id="tg-init" strategy="afterInteractive">
        {`(function(){var w=window.Telegram&&window.Telegram.WebApp;if(!w||!w.initData&&w.platform==='unknown')return;w.ready();w.expand();if(w.isVersionAtLeast('7.7'))w.disableVerticalSwipes();})();`}
      </Script>
    </main>
  );
}
