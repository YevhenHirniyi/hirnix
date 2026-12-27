import { LEGAL } from '@/config/legal';
import type { LegalCopy } from './types';

/** Translation of ./uk.ts (v2.0, 2026-11-29) — keep in sync. */

const provider = `**${LEGAL.name}**, self-employed sole trader in the Czech Republic (${LEGAL.form})
IČO (company ID) ${LEGAL.ico}
${LEGAL.street}, ${LEGAL.postalCode} ${LEGAL.city}, Czech Republic
Registered in the Czech Trade Register (${LEGAL.register})
Email: {email} · Phone: {phone}`;

export const enLegal: LegalCopy = {
  privacy: {
    meta: {
      title: 'Privacy policy',
      description: 'How Hirnix processes the personal data of hirnix.studio visitors: who is responsible, what we collect, why, who we share it with and what your rights are.',
    },
    h1: 'Privacy policy',
    effective: 'Effective from 26 December 2026 · Version 2.1',
    sections: [
      {
        h: '1. Who is responsible for your data',
        blocks: [
          'This policy applies to **hirnix.studio** and all its language versions. The controller of personal data is the provider of the Hirnix service:',
          provider,
          'Referred to below as “we”. We have not appointed a data protection officer (DPO), as the law does not require us to. For any data questions, write to {email}.',
          'This policy does not cover data our customers keep in the Hirnix CRM (bookings, client lists and so on). For that data the customer is the controller, and we process it on their behalf under a contract.',
        ],
      },
      {
        h: '2. What data we process',
        blocks: [
          { h4: 'Requests sent through the website form' },
          { ul: [
            'name, phone and email;',
            'optionally: how you work, business name, link to your website or Instagram, a comment;',
            'request details: the page and button it was sent from, the site language and campaign tags (UTM) if you arrived via an ad link.',
          ] },
          { h4: 'Registration in our Telegram bot' },
          { ul: [
            'name, username and chat ID from your Telegram profile;',
            'the phone number you share with a button or type in, your field of work, how you work and your country;',
            'if you came from an ad: campaign tags (UTM), the Meta click ID and browser type;',
            'your answers to surveys and the buttons you tap in the bot.',
          ] },
          { h4: 'Direct messages' },
          'If you message us on Telegram, WhatsApp, Viber or by email, or call us, we see your name or username, number or address and the content of your messages.',
          { h4: 'Website visit data' },
          { ul: [
            'anonymised statistics on page views and page speed (Vercel Web Analytics, Speed Insights);',
            'only with your consent: clicks, scrolling and movement on the page (Plerdy) and page views for measuring Meta ads on Facebook and Instagram (Meta Pixel);',
            'technical data your browser sends automatically: IP address, device and browser type, referring page.',
            'your country, detected from your IP address, to show prices in your country’s currency (we keep only the country code in the hx-cc cookie).',
          ] },
          'Details on cookies are on the [Cookies](/cookies) page.',
        ],
      },
      {
        h: '3. Why and on what legal basis',
        blocks: [
          { ul: [
            '**Replying to your request, showing you the platform and preparing an offer** — steps prior to entering into a contract at your request (Art. 6(1)(b) GDPR).',
            '**Performing the contract and supporting you after onboarding** — performance of a contract (Art. 6(1)(b) GDPR).',
            '**Accounting and record-keeping** if we have a contract — legal obligation (Art. 6(1)(c) GDPR).',
            '**Showing prices in your country’s currency** (country from IP address) — our legitimate interest in showing correct prices (Art. 6(1)(f) GDPR).',
            '**Anonymised visit and speed statistics** — our legitimate interest in making the site better (Art. 6(1)(f) GDPR). Vercel Web Analytics does not use cookies.',
            '**Sending the guide and useful messages in Telegram and measuring the ad that brought you to the bot** — your consent (Art. 6(1)(a) GDPR). You can turn messages off in the bot menu and withdraw consent by writing to {email}.',
            '**Page behaviour analysis (Plerdy) and ad measurement (Meta Pixel)** — your consent (Art. 6(1)(a) GDPR). These tools only switch on after you click “Accept” in the banner. You can withdraw consent at any time.',
          ] },
          'We do not make automated decisions about you or build profiles for such decisions.',
        ],
      },
      {
        h: '4. Who we share data with',
        blocks: [
          'We do not sell data. It is processed only by services the site and our communication with you depend on:',
          { ul: [
            '**Vercel Inc.** (USA) — website hosting, Web Analytics and Speed Insights;',
            '**Supabase Inc.** (USA) — the database where requests are stored;',
            '**Google LLC** (USA) — Google Sheets, where requests are copied for us to work with;',
            '**Telegram** — running our bot and the new-request notification we receive;',
            '**Plerdy** — click and scroll analysis (with your consent);',
            '**Meta Platforms Ireland Ltd.** — Meta Pixel and Conversions API for ad measurement (with your consent); a phone number or e-mail is only sent in hashed form;',
            '**Stripe Payments Europe, Ltd.** (Ireland) — card payments for CRM subscriptions; we never see or store card details;',
            'the messengers and email service you chose to contact us through.',
          ] },
          'Some of these companies process data outside the European Economic Area, including in the USA. Such transfers rely on the European Commission’s adequacy decision (EU-US Data Privacy Framework) or on standard contractual clauses approved by the Commission. We may also disclose data to public authorities where the law requires it.',
        ],
      },
      {
        h: '5. How long we keep data',
        blocks: [
          { ul: [
            'requests and messages, if no contract follows — up to 2 years from the last contact;',
            'customer data — for the term of the contract and 3 years after it ends; accounting records — as long as Czech law requires (usually up to 10 years);',
            'ad click tags and unfinished registrations in the bot — up to 30 days, after that only anonymous statistics remain;',
            'statistics and cookies — within the periods listed on the [Cookies](/cookies) page.',
          ] },
          'You can ask us to delete your request sooner — write to {email}.',
        ],
      },
      {
        h: '6. Your rights',
        blocks: [
          'Under the GDPR you have the right to:',
          { ul: [
            'find out which of your data we process and get a copy;',
            'have your data corrected or erased, or its processing restricted;',
            'object to processing based on legitimate interest;',
            'receive your data in a common machine-readable format (portability);',
            'withdraw consent at any time — this does not affect processing carried out before withdrawal;',
            'lodge a complaint with the supervisory authority — Úřad pro ochranu osobních údajů (ÚOOÚ), Pplk. Sochora 27, 170 00 Praha 7, [uoou.gov.cz](https://uoou.gov.cz), or with the authority in your EU country.',
          ] },
          'To exercise your rights, write to {email}. We will reply within one month.',
        ],
      },
      {
        h: '7. Do you have to provide data?',
        blocks: ['No. But without your name, phone and email we cannot reply to your request. The extra form fields are optional.'],
      },
      {
        h: '8. Changes to this policy',
        blocks: ['We update this policy when our services or ways of processing data change. The current version and its effective date are always on this page.'],
      },
    ],
  },

  cookies: {
    meta: {
      title: 'Cookies',
      description: 'Which cookies and similar technologies hirnix.studio uses: statistics, behaviour analysis, ad measurement, retention periods and managing your consent.',
    },
    h1: 'Cookies',
    effective: 'Effective from 29 November 2026 · Version 2.0',
    sections: [
      {
        h: 'What cookies are',
        blocks: ['Cookies are small files a website stores in your browser. localStorage works in a similar way. Below is everything hirnix.studio stores in your browser or switches on during your visit.'],
      },
      {
        h: 'What we use',
        blocks: [
          { ul: [
            '**Necessary** — needed for features you use yourself, including remembering your cookie choice. No consent required.',
            '**Statistics** — anonymised counts without cookies (Vercel). Based on our legitimate interest.',
            '**Behaviour analysis and advertising** — Plerdy and Meta Pixel. Switched on only after you consent in the banner.',
          ] },
          { table: true },
        ],
      },
      {
        h: 'Managing cookies',
        blocks: [
          'You can change your choice at any time via the “Cookie settings” link at the bottom of every page. You can also delete stored cookies or block them in your browser settings — the site works without them. For questions about cookies, write to {email}.',
          { ul: [
            '[Google Chrome](https://support.google.com/chrome/answer/95647)',
            '[Mozilla Firefox](https://support.mozilla.org/en-US/kb/cookies-information-websites-store-on-your-computer)',
            '[Safari](https://support.apple.com/guide/safari/sfri11471/mac)',
          ] },
          'You can also manage Meta advertising in your [Facebook ad preferences](https://www.facebook.com/adpreferences).',
        ],
      },
      {
        h: 'More information',
        blocks: ['Who we are, who we share data with and what your rights are — see the [Privacy policy](/privacy).'],
      },
    ],
    table: {
      headers: ['Category', 'Name', 'Service', 'Duration', 'Purpose'],
      rows: [
        ['Necessary', 'hx-consent (localStorage)', 'Hirnix', 'until you change your choice or clear browser data', 'Remembers whether you consented to analytics and advertising cookies.'],
        ['Necessary', 'hx-lang-hint (localStorage)', 'Hirnix', 'until you clear browser data', 'Remembers that you closed the hint about another language version or picked a language yourself.'],
        ['Necessary', 'hx-cc', 'Hirnix', '1 day', 'Country code detected from your IP address, to show prices in your currency.'],
        ['Necessary', 'hx-try', 'Hirnix', '1 day', 'When you open the trial form from our Telegram bot: fills in the details you already gave the bot.'],
        ['Statistics', '— (no cookies)', 'Vercel Web Analytics', 'not stored in the browser', 'Counts page views anonymously. Recognises a visitor only within one day using a hash, without cookies.'],
        ['Statistics', '— (no cookies)', 'Vercel Speed Insights', 'not stored in the browser', 'Measures page loading speed.'],
        ['Behaviour analysis', 'Plerdy cookies and localStorage', 'Plerdy', 'per Plerdy’s rules, up to 1 year', 'Records clicks, scrolling and movement on the page so we can see what is unclear. Only with consent.'],
        ['Advertising', '_fbp', 'Meta (hirnix.studio)', '90 days', 'Meta Pixel: links page views to ads shown on Facebook and Instagram so we can see their results. Only with consent.'],
        ['Advertising', 'fr', 'Meta (facebook.com)', '90 days', 'Set by Meta if you are logged in to Facebook or Instagram in this browser; used for advertising. Only with consent.'],
      ],
    },
  },

  consent: {
    title: 'This website uses cookies',
    text: 'We use cookies to analyse our traffic and measure the performance of our ads.',
    policyLink: 'Learn more',
    accept: 'Accept',
    reject: 'Decline',
    settings: 'Cookie settings',
  },
};
