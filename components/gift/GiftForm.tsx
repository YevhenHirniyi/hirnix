'use client';

import { useEffect, useId, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { ArrowRight, Loader2 } from 'lucide-react';
import PhoneInput, { isValidPhoneNumber } from 'react-phone-number-input';
import type { GiftCopy } from '@/config/gift/uk';
import {
  CLIENT_COUNTS, COUNTRIES, GIFT_LANDING_VARIANT, GIFT_THANKS_PATH, OCCUPATIONS, WORK_SETUPS,
} from '@/config/gift/settings';
import { readConsent } from '@/components/site/legal/consent';
import { normalizeInstagram } from '@/lib/trial-rules';
import { markGiftDone, newId, readCookie, setHandoff, trackGift } from './client';

type Field = 'name' | 'email' | 'phone' | 'instagram' | 'country' | 'occupation' | 'occupationOther' | 'workSetup' | 'clients' | 'consent';
const FIELD_ORDER: Field[] = ['name', 'email', 'phone', 'instagram', 'country', 'occupation', 'occupationOther', 'workSetup', 'clients', 'consent'];
type ErrorKey = keyof GiftCopy['form']['errors'];

const PASSED_PARAMS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term', 'fbclid'] as const;
const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

export function GiftForm({ t, privacyHref }: { t: GiftCopy['form']; privacyHref: string }) {
  const uid = useId();
  const router = useRouter();
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState<string | undefined>(undefined);
  const [instagram, setInstagram] = useState('');
  const [country, setCountry] = useState('');
  const [occupation, setOccupation] = useState('');
  const [occupationOther, setOccupationOther] = useState('');
  const [workSetup, setWorkSetup] = useState('');
  const [clients, setClients] = useState('');
  const [consent, setConsent] = useState(false);
  const [website, setWebsite] = useState(''); // honeypot
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  const [formError, setFormError] = useState('');
  const [sending, setSending] = useState(false);

  // Same ids on every retry: the server and Meta see one lead, one event.
  const leadId = useRef('');
  const eventId = useRef('');
  const started = useRef(false);
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    leadId.current = newId();
    eventId.current = `lead-${newId()}`;
  }, []);

  const onStart = () => {
    if (started.current) return;
    started.current = true;
    trackGift('gift_form_start');
  };

  const ids = (f: string) => ({ input: `${uid}-${f}`, err: `${uid}-${f}-err` });

  function validate(): Partial<Record<Field, string>> {
    const e: Partial<Record<Field, string>> = {};
    if (!name.trim()) e.name = t.errors.name;
    if (!isEmail(email)) e.email = t.errors.email;
    if (!phone) e.phone = t.errors.phoneRequired;
    else if (!isValidPhoneNumber(phone)) e.phone = t.errors.phone;
    if (!instagram.trim()) e.instagram = t.errors.instagramRequired;
    else if (!normalizeInstagram(instagram)) e.instagram = t.errors.instagram;
    if (!country) e.country = t.errors.country;
    if (!occupation) e.occupation = t.errors.occupation;
    else if (occupation === 'other' && !occupationOther.trim()) e.occupationOther = t.errors.occupationOther;
    if (!workSetup) e.workSetup = t.errors.workSetup;
    if (!clients) e.clients = t.errors.clients;
    if (!consent) e.consent = t.errors.consent;
    return e;
  }

  function focusFirstError(e: Partial<Record<Field, string>>) {
    const first = FIELD_ORDER.find((f) => e[f]);
    if (!first) return;
    const el = formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`);
    el?.focus();
  }

  async function onSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    if (sending) return;
    const e = validate();
    setErrors(e);
    setFormError('');
    if (Object.keys(e).length) {
      focusFirstError(e);
      return;
    }

    const params = new URLSearchParams(window.location.search);
    const attribution: Record<string, string> = {
      landing_variant: GIFT_LANDING_VARIANT,
      client_time: new Date().toISOString(),
      browser_lang: navigator.language || '',
    };
    for (const k of PASSED_PARAMS) {
      const v = params.get(k);
      if (v) attribution[k] = v;
    }

    setSending(true);
    // A hanging request (weak mobile signal) must not lock the button.
    const abort = new AbortController();
    const timer = setTimeout(() => abort.abort(), 20_000);
    try {
      const res = await fetch('/api/gift', {
        method: 'POST',
        signal: abort.signal,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: name.trim(), email: email.trim(), phone: phone ?? '', instagram: instagram.trim(), country, occupation,
          occupationOther: occupation === 'other' ? occupationOther.trim() : null, workSetup, clients,
          consent, website, leadId: leadId.current, eventId: eventId.current,
          adConsent: readConsent() === 'granted', fbp: readCookie('_fbp'), fbc: readCookie('_fbc'),
          attribution, sourceUrl: window.location.href,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        if (res.status === 400 && Array.isArray(data.fields)) {
          const fe: Partial<Record<Field, string>> = {};
          for (const f of data.fields as Field[]) if (f in t.errors) fe[f] = t.errors[f as ErrorKey];
          setErrors(fe);
          focusFirstError(fe);
        } else {
          setFormError(res.status === 429 ? t.errors.rate : t.errors.server);
        }
        setSending(false);
        return;
      }

      // Browser half of the Lead event; the server sends the same event_id.
      window.fbq?.('track', 'Lead', { content_name: 'christmas_guide' }, { eventID: eventId.current });
      trackGift('gift_form_submit', { country, occupation, workSetup, clients });
      markGiftDone();
      setHandoff({ name: name.trim(), guideUrl: data.guideUrl, botUrl: data.botUrl ?? null });
      // Keep the campaign parameters on the thanks URL.
      router.push(`${GIFT_THANKS_PATH}${window.location.search}`);
    } catch {
      // Network error: the button stays usable for another try.
      setFormError(t.errors.network);
      setSending(false);
    } finally {
      clearTimeout(timer);
    }
  }

  const n = ids('name');
  const em = ids('email');
  const ph = ids('phone');
  const ig = ids('instagram');
  const co = ids('country');
  const oc = ids('occupation');
  const oo = ids('occupationOther');
  const ws = ids('workSetup');
  const cl = ids('clients');
  const cs = ids('consent');

  return (
    <form ref={formRef} className="gf-form" onSubmit={onSubmit} onFocus={onStart} noValidate aria-labelledby={`${uid}-title`}>
      <h2 id={`${uid}-title`} className="gf-form-title">{t.title}</h2>
      <p className="gf-form-sub">{t.subtitle}</p>

      <div className="gf-field">
        <label htmlFor={n.input} className="gf-label">{t.name}</label>
        <input
          id={n.input} data-field="name" className="gf-input" type="text" name="given-name"
          autoComplete="given-name" autoCapitalize="words" enterKeyHint="next" maxLength={80}
          placeholder={t.namePlaceholder} value={name}
          onChange={(e) => { setName(e.target.value); if (errors.name) setErrors({ ...errors, name: undefined }); }}
          aria-invalid={Boolean(errors.name)} aria-describedby={errors.name ? n.err : undefined}
        />
        {errors.name && <p id={n.err} className="gf-error">{errors.name}</p>}
      </div>

      <div className="gf-field">
        <label htmlFor={em.input} className="gf-label">{t.email}</label>
        <input
          id={em.input} data-field="email" className="gf-input" type="email" name="email" inputMode="email"
          autoComplete="email" autoCapitalize="off" autoCorrect="off" spellCheck={false} enterKeyHint="next" maxLength={200}
          placeholder={t.emailPlaceholder} value={email}
          onChange={(e) => { setEmail(e.target.value); if (errors.email) setErrors({ ...errors, email: undefined }); }}
          onBlur={() => { if (email && !isEmail(email)) setErrors((p) => ({ ...p, email: t.errors.email })); }}
          aria-invalid={Boolean(errors.email)} aria-describedby={errors.email ? em.err : undefined}
        />
        {errors.email && <p id={em.err} className="gf-error">{errors.email}</p>}
      </div>

      <div className="gf-field">
        <label htmlFor={ph.input} className="gf-label">{t.phone}</label>
        <PhoneInput
          id={ph.input} data-field="phone" className="gf-phone" international
          defaultCountry={country === 'pl' ? 'PL' : 'CZ'}
          autoComplete="tel" enterKeyHint="next" value={phone}
          onChange={(v) => { setPhone(v); if (errors.phone) setErrors((p) => ({ ...p, phone: undefined })); }}
          onBlur={() => { if (phone && !isValidPhoneNumber(phone)) setErrors((p) => ({ ...p, phone: t.errors.phone })); }}
          aria-invalid={Boolean(errors.phone)} aria-describedby={errors.phone ? ph.err : undefined}
        />
        {errors.phone && <p id={ph.err} className="gf-error">{errors.phone}</p>}
      </div>

      <div className="gf-field">
        <label htmlFor={ig.input} className="gf-label">{t.instagram}</label>
        <input
          id={ig.input} data-field="instagram" className="gf-input" type="text" name="instagram" inputMode="url"
          autoComplete="off" autoCapitalize="off" autoCorrect="off" spellCheck={false} enterKeyHint="next" maxLength={200}
          placeholder={t.instagramPlaceholder} value={instagram}
          onChange={(e) => { setInstagram(e.target.value); if (errors.instagram) setErrors({ ...errors, instagram: undefined }); }}
          onBlur={() => { if (instagram.trim() && !normalizeInstagram(instagram)) setErrors((p) => ({ ...p, instagram: t.errors.instagram })); }}
          aria-invalid={Boolean(errors.instagram)} aria-describedby={errors.instagram ? ig.err : undefined}
        />
        {errors.instagram && <p id={ig.err} className="gf-error">{errors.instagram}</p>}
      </div>

      <fieldset className="gf-field" aria-describedby={errors.country ? co.err : undefined}>
        <legend className="gf-label">{t.country}</legend>
        <div className="gf-choices gf-choices--2">
          {COUNTRIES.map((c, i) => (
            <label key={c} className="gf-choice gf-choice--lg">
              <input
                type="radio" name={`${uid}-country`} value={c} checked={country === c}
                data-field={i === 0 ? 'country' : undefined}
                onChange={() => { setCountry(c); setErrors((p) => ({ ...p, country: undefined })); }}
              />
              <span>{t.countries[c]}</span>
            </label>
          ))}
        </div>
        {errors.country && <p id={co.err} className="gf-error">{errors.country}</p>}
      </fieldset>

      <fieldset className="gf-field" aria-describedby={errors.occupation ? oc.err : undefined}>
        <legend className="gf-label">{t.occupation}</legend>
        <div className="gf-choices gf-choices--2">
          {OCCUPATIONS.map((o, i) => (
            <label key={o} className="gf-choice">
              <input
                type="radio" name={`${uid}-occupation`} value={o} checked={occupation === o}
                data-field={i === 0 ? 'occupation' : undefined}
                onChange={() => { setOccupation(o); setErrors((p) => ({ ...p, occupation: undefined })); }}
              />
              <span>{t.occupations[o]}</span>
            </label>
          ))}
        </div>
        {errors.occupation && <p id={oc.err} className="gf-error">{errors.occupation}</p>}
        {occupation === 'other' && (
          <div className="gf-other">
            <label htmlFor={oo.input} className="gf-label gf-label--sub">{t.occupationOther}</label>
            <input
              id={oo.input} data-field="occupationOther" className="gf-input" type="text" maxLength={80}
              autoCapitalize="sentences" enterKeyHint="next" placeholder={t.occupationOtherPlaceholder} value={occupationOther}
              onChange={(e) => { setOccupationOther(e.target.value); if (errors.occupationOther) setErrors({ ...errors, occupationOther: undefined }); }}
              aria-invalid={Boolean(errors.occupationOther)} aria-describedby={errors.occupationOther ? oo.err : undefined}
            />
            {errors.occupationOther && <p id={oo.err} className="gf-error">{errors.occupationOther}</p>}
          </div>
        )}
      </fieldset>

      <fieldset className="gf-field" aria-describedby={errors.workSetup ? ws.err : undefined}>
        <legend className="gf-label">{t.workSetup}</legend>
        <div className="gf-choices">
          {WORK_SETUPS.map((w, i) => (
            <label key={w} className="gf-choice">
              <input
                type="radio" name={`${uid}-work`} value={w} checked={workSetup === w}
                data-field={i === 0 ? 'workSetup' : undefined}
                onChange={() => { setWorkSetup(w); setErrors((p) => ({ ...p, workSetup: undefined })); }}
              />
              <span>{t.workSetups[w]}</span>
            </label>
          ))}
        </div>
        {errors.workSetup && <p id={ws.err} className="gf-error">{errors.workSetup}</p>}
      </fieldset>

      <fieldset className="gf-field" aria-describedby={errors.clients ? cl.err : undefined}>
        <legend className="gf-label">{t.clients}</legend>
        <div className="gf-choices gf-choices--3">
          {CLIENT_COUNTS.map((c, i) => (
            <label key={c} className="gf-choice">
              <input
                type="radio" name={`${uid}-clients`} value={c} checked={clients === c}
                data-field={i === 0 ? 'clients' : undefined}
                onChange={() => { setClients(c); setErrors((p) => ({ ...p, clients: undefined })); }}
              />
              <span>{t.clientCounts[c]}</span>
            </label>
          ))}
        </div>
        {errors.clients && <p id={cl.err} className="gf-error">{errors.clients}</p>}
      </fieldset>

      <div className="gf-field">
        <label className="gf-consent">
          <input
            type="checkbox" data-field="consent" checked={consent}
            onChange={(e) => { setConsent(e.target.checked); if (e.target.checked) setErrors((p) => ({ ...p, consent: undefined })); }}
            aria-invalid={Boolean(errors.consent)} aria-describedby={errors.consent ? cs.err : undefined}
          />
          <span>{t.consent}</span>
        </label>
        <a className="gf-consent-link" href={privacyHref} target="_blank" rel="noopener">{t.privacy}</a>
        {errors.consent && <p id={cs.err} className="gf-error">{errors.consent}</p>}
      </div>

      {/* Honeypot: hidden from people and assistive tech; bots fill it. */}
      <div className="gf-hp" aria-hidden="true">
        <label>Website<input type="text" name="website" tabIndex={-1} autoComplete="off" value={website} onChange={(e) => setWebsite(e.target.value)} /></label>
      </div>

      <button type="submit" className="gf-submit" disabled={sending} aria-busy={sending}>
        {sending
          ? <><Loader2 className="gf-spin" size={20} aria-hidden />{t.sending}</>
          : <>{t.submit}<ArrowRight size={20} strokeWidth={2.4} aria-hidden /></>}
      </button>
      <p className="gf-error gf-error--form" role="alert">{formError}</p>
      <p className="gf-trust">{t.trust}</p>
    </form>
  );
}
