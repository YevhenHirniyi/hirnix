import { LEGAL } from '@/config/legal';
import type { LegalDocs } from '../types';

/** Translation of ./uk.ts (v1.0, 2026-12-05) — keep in sync. */

const provider = `**${LEGAL.name}**, self-employed sole trader in the Czech Republic (${LEGAL.form})
IČO (company ID) ${LEGAL.ico}
${LEGAL.street}, ${LEGAL.postalCode} ${LEGAL.city}, Czech Republic
Email: {email} · Phone: {phone}`;

export const enDocs: LegalDocs = {
  gdpr: {
    meta: {
      title: 'GDPR: your rights',
      description: 'How Hirnix complies with the GDPR: who the controller is, what your rights are, how to exercise them and where to complain.',
    },
    h1: 'GDPR: your rights and data protection',
    effective: 'Effective from 5 December 2026 · Version 1.0',
    sections: [
      {
        h: 'In short',
        blocks: [
          'We only collect the data we need to reply to your request and improve the site: name, phone and email from the form, and anonymised visit statistics. Behaviour analytics and ad measurement only run with your consent. We do not sell data.',
          'Full details are in the [Privacy policy](/privacy) and on the [Cookies](/cookies) page.',
        ],
      },
      { h: 'Who the controller is', blocks: [provider] },
      {
        h: 'Your rights',
        blocks: [
          { ul: [
            '**Access** — find out which of your data we process and get a copy (Art. 15 GDPR).',
            '**Rectification** — correct inaccurate or complete incomplete data (Art. 16).',
            '**Erasure** — have your data deleted when there is no longer a reason to process it (Art. 17).',
            '**Restriction** — temporarily restrict processing, for example while we check accuracy (Art. 18).',
            '**Portability** — receive your data in a machine-readable format (Art. 20).',
            '**Objection** — object to processing based on legitimate interest (Art. 21).',
            '**Withdrawing consent** — at any time, via “Cookie settings” at the bottom of the page or by email (Art. 7(3)).',
          ] },
        ],
      },
      {
        h: 'How to exercise your rights',
        blocks: [
          'Write to {email} saying which right you want to use and the contact you used with us. If we are unsure the request came from you, we will ask you to confirm your identity.',
          'It is free of charge. We reply within one month; in complex cases this can be extended by two more months, and we will let you know.',
        ],
      },
      {
        h: 'If you are a client of a salon that uses Hirnix',
        blocks: [
          'Bookings, contact details and visit history in the Hirnix CRM are managed by the salon or beauty pro — they are the controller of that data. Please contact them first about your rights. If you write to us, we will pass your request on to the salon and help them handle it.',
        ],
      },
      {
        h: 'Security',
        blocks: [
          'The site only works over a secure connection (HTTPS). Only we have access to requests, and the services that process data on our behalf do so under GDPR-compliant contracts.',
        ],
      },
      {
        h: 'Complaints',
        blocks: [
          'If you believe we are breaching your rights, you can complain to the Úřad pro ochranu osobních údajů (ÚOOÚ), Pplk. Sochora 27, 170 00 Praha 7, [uoou.gov.cz](https://uoou.gov.cz), or to the supervisory authority in your EU country. We would appreciate it if you wrote to us first — we will try to put things right.',
        ],
      },
    ],
  },

  terms: {
    meta: {
      title: 'Terms of use',
      description: 'Terms of use of Hirnix for beauty pros and studios: free trial, plans, payment and auto-renewal, cancellation, data and liability.',
    },
    h1: 'Hirnix terms of use',
    effective: 'Effective from 5 December 2026 · Version 1.0',
    sections: [
      {
        h: '1. Who provides the service',
        blocks: [
          'These terms govern the use of the Hirnix CRM (the “service”), available at hirnix.biz. The provider of the service is:',
          provider,
          'Registered in the Czech Trade Register (Živnostenský rejstřík). Referred to below as “we”.',
        ],
      },
      {
        h: '2. Who the service is for',
        blocks: [
          'The service is intended only for businesses — beauty pros and studios who use it for their business activity (the “customer”). By registering or entering into an agreement with us, the customer confirms they act as a business. Consumer protection provisions do not apply to this relationship.',
        ],
      },
      {
        h: '3. Agreement and free trial',
        blocks: [
          { ul: [
            'The agreement is concluded when we give the customer access to the service based on their request or a written arrangement.',
            'The first 2 weeks of use are free. During the trial, the customer can stop using the service at any time without any payment.',
            'To keep using the service after the trial, the customer chooses a plan and a billing period.',
          ] },
        ],
      },
      {
        h: '4. Plans and prices',
        blocks: [
          { ul: [
            '**Solo** — for one specialist. **Studio** — for a team of up to 5 specialists. Both plans have the same features.',
            'Billed monthly, every 6 months (10% discount) or yearly (25% discount).',
            'Current prices are shown on the [Pricing](/conditions) page in the currency of the customer’s country (CZK, PLN or EUR). We are not VAT-registered, so prices are final.',
            'We may change prices with at least 30 days’ notice. The new price applies from the next billing period; a period already paid for is not affected.',
          ] },
        ],
      },
      {
        h: '5. Payment and automatic renewal',
        blocks: [
          { ul: [
            'Payment is made by card in advance for the chosen period through Stripe (Stripe Payments Europe, Ltd., Ireland). Card details are processed by Stripe — we never see or store them.',
            'The subscription renews automatically for the same period, and payment is taken at the start of each new period until the customer cancels.',
            'If a payment fails, we will notify the customer. If it cannot be completed within 7 days, access to the service may be suspended until payment; the customer’s data is kept.',
          ] },
        ],
      },
      {
        h: '6. Cancellation, plan changes and termination',
        blocks: [
          { ul: [
            'The customer can cancel automatic renewal at any time by writing to us at {email}.',
            'Cancellation takes effect at the end of the paid period: until then the service remains fully available. Fees for the unused part of the period are not refunded.',
            'Switching to another plan or period takes effect from the next billing period, unless agreed otherwise with us.',
            'After the agreement ends, the customer can request an export of their data for 30 days. After that the data is deleted, except where the law requires us to keep it.',
          ] },
        ],
      },
      {
        h: '7. Customer obligations',
        blocks: [
          { ul: [
            'Use the service lawfully and in line with these terms.',
            'Keep login details safe and take responsibility for actions taken from their account and their specialists’ accounts.',
            'Not try to bypass plan limits, access other customers’ data or disrupt the service.',
            'Have a lawful basis for processing the data of their own clients that they enter into the service, and inform those clients about it.',
          ] },
        ],
      },
      {
        h: '8. Customer data and the GDPR',
        blocks: [
          'Data the customer enters into the service (bookings, clients, services, specialists) belongs to the customer. For the personal data of the customer’s clients, the customer is the controller and we are the processor (Art. 28 GDPR). We therefore:',
          { ul: [
            'process this data only to provide the service and on the customer’s instructions;',
            'keep it confidential and apply appropriate technical and organisational security measures;',
            'use only vetted sub-processors (hosting, database, message delivery) bound by GDPR-compliant contracts; the current list is available on request;',
            'help the customer respond to their clients’ requests to exercise their rights, and report personal data breaches without undue delay;',
            'return or delete the data after the agreement ends, as described in section 6.',
          ] },
          'How we process the data of website visitors is described in the [Privacy policy](/privacy) and on the [GDPR](/gdpr) page.',
        ],
      },
      {
        h: '9. Availability and support',
        blocks: [
          { ul: [
            'We aim to keep the service running continuously but do not guarantee uninterrupted operation. We try to schedule maintenance outside working hours.',
            'We develop the service and may change or improve its features without materially reducing the core features of a paid plan.',
            'Support is available via Telegram, WhatsApp, Viber and email.',
          ] },
        ],
      },
      {
        h: '10. Liability',
        blocks: [
          { ul: [
            'We are not liable for lost profits, lost clients or other indirect damage.',
            'Our total liability is limited to the amount the customer paid us in the last 12 months.',
            'These limits do not apply to damage caused intentionally or through gross negligence, or in other cases where the law does not allow liability to be limited.',
          ] },
        ],
      },
      {
        h: '11. Rights to the service',
        blocks: ['The service, its software, design and the Hirnix brand belong to us. For the term of the agreement the customer receives a non-exclusive right to use the service according to the chosen plan.'],
      },
      {
        h: '12. Suspension and termination by us',
        blocks: ['We may suspend access or terminate the agreement if the customer materially breaches these terms or the law and does not remedy the breach after our notice. In case of a serious threat to the security of the service or other customers, we may suspend access immediately.'],
      },
      {
        h: '13. Changes to these terms',
        blocks: ['We may change these terms with at least 30 days’ notice by email. If the customer disagrees, they can cancel the subscription before the changes take effect; continued use after that date means acceptance of the new terms.'],
      },
      {
        h: '14. Governing law and disputes',
        blocks: [
          'These terms and the agreement are governed by the laws of the Czech Republic, in particular the Civil Code (Act No. 89/2012 Coll.). The UN Convention on Contracts for the International Sale of Goods does not apply. Disputes are decided by the competent courts of the Czech Republic; we always try to reach an agreement first.',
          'For questions about these terms, write to {email}.',
        ],
      },
    ],
  },
};
