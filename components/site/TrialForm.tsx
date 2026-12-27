'use client';

import { useEffect, useId, useRef, useState } from 'react';
import PhoneInput, { isValidPhoneNumber, type Country } from 'react-phone-number-input';
import { ArrowUpRight, Check, Loader2, Plus, RotateCcw, X } from 'lucide-react';
import contacts, { MESSENGERS } from '@/config/contacts';
import type { SiteCopy } from '@/config/site/copy';
import { isPersonName, isTitle, normalizeInstagram, serviceProblem, type ServiceProblem } from '@/lib/trial-rules';

type Field = 'firstName' | 'lastName' | 'salon' | 'type' | 'email' | 'phone' | 'instagram' | 'services' | 'schedule';

interface Service { id: number; name: string; price: string; duration: string }
interface Day { on: boolean; from: string; to: string }

interface Props {
  t: SiteCopy['demo']['trial'];
  /** Shared form strings: sending / error / retry. */
  common: SiteCopy['common']['form'];
  locale: string;
  privacyHref: string;
  page: string;
  submitLabel: string;
  /** Known answers to start with (the gift bot, app/(uk)/try). */
  prefill?: { firstName?: string; phone?: string; email?: string; instagram?: string; type?: string };
}

const UTM_KEYS = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_content', 'utm_term'];
const DAY_KEYS = ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'] as const;
const FIELD_ORDER: Field[] = ['firstName', 'lastName', 'salon', 'type', 'email', 'phone', 'instagram', 'services', 'schedule'];

const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());
const isTime = (v: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(v);
const filled = (s: Service) => s.name.trim() || s.price.trim() || s.duration.trim();

function newRequestId(): string {
  return typeof crypto !== 'undefined' && 'randomUUID' in crypto
    ? crypto.randomUUID()
    : `${Date.now()}-${Math.random().toString(36).slice(2)}`;
}

export function TrialForm({ t, common, locale, privacyHref, page, submitLabel, prefill }: Props) {
  const uid = useId();
  const nextServiceId = useRef(1);
  const [firstName, setFirstName] = useState(prefill?.firstName ?? '');
  const [lastName, setLastName] = useState('');
  const [salon, setSalon] = useState('');
  const [type, setType] = useState(prefill?.type ?? '');
  const [email, setEmail] = useState(prefill?.email ?? '');
  const [phone, setPhone] = useState<string | undefined>(prefill?.phone);
  const [instagram, setInstagram] = useState(prefill?.instagram ?? '');
  const [services, setServices] = useState<Service[]>([{ id: 0, name: '', price: '', duration: '' }]);
  const [schedule, setSchedule] = useState<Day[]>(
    DAY_KEYS.map((_, i) => ({ on: i < 5, from: '09:00', to: '18:00' })),
  );
  const [errors, setErrors] = useState<Partial<Record<Field, string>>>({});
  // Which cell of which service row is wrong, to highlight it.
  const [badService, setBadService] = useState<{ id: number; cell: 'name' | 'price' | 'dur' } | null>(null);
  const [status, setStatus] = useState<'idle' | 'sending' | 'error' | 'sent'>('idle');

  const requestId = useRef('');
  const cta = useRef('');
  const utm = useRef<Record<string, string>>({});
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    for (const key of UTM_KEYS) {
      const v = params.get(key);
      if (v) utm.current[key] = v.slice(0, 200);
    }
    const onClick = (e: MouseEvent) => {
      const el = (e.target as HTMLElement | null)?.closest<HTMLElement>('[data-cta]');
      if (el?.dataset.cta) cta.current = el.dataset.cta;
    };
    document.addEventListener('click', onClick);
    return () => document.removeEventListener('click', onClick);
  }, []);

  useEffect(() => {
    if (status === 'sent') successRef.current?.focus();
  }, [status]);

  const id = (f: string) => `${uid}-${f}`;

  const validate = (): Partial<Record<Field, string>> => {
    const next: Partial<Record<Field, string>> = {};
    if (!firstName.trim()) next.firstName = t.firstNameRequired;
    else if (!isPersonName(firstName)) next.firstName = t.firstNameInvalid;
    if (!lastName.trim()) next.lastName = t.lastNameRequired;
    else if (!isPersonName(lastName)) next.lastName = t.lastNameInvalid;
    if (!salon.trim()) next.salon = t.salonRequired;
    else if (!isTitle(salon)) next.salon = t.salonInvalid;
    if (!type) next.type = t.typeRequired;
    if (!email.trim()) next.email = common.emailRequired;
    else if (!isEmail(email)) next.email = common.emailInvalid;
    if (!phone) next.phone = common.phoneRequired;
    else if (!isValidPhoneNumber(phone)) next.phone = common.phoneInvalid;
    if (!instagram.trim()) next.instagram = t.instagramRequired;
    else if (!normalizeInstagram(instagram)) next.instagram = t.instagramInvalid;
    const used = services.filter(filled);
    const bad = firstBadService();
    setBadService(bad);
    if (!used.length) next.services = t.servicesRequired;
    else if (bad?.problem) {
      next.services = {
        incomplete: t.servicesRequired, name: t.serviceNameInvalid,
        price: t.servicePriceInvalid, duration: t.serviceDurationInvalid,
      }[bad.problem];
    }
    const workDays = schedule.filter((d) => d.on);
    if (!workDays.length || !workDays.every((d) => isTime(d.from) && isTime(d.to) && d.from < d.to)) {
      next.schedule = t.scheduleRequired;
    }
    return next;
  };

  /** First service row with a problem, and which cell to highlight (an empty one first). */
  const firstBadService = (): { id: number; problem: ServiceProblem; cell: 'name' | 'price' | 'dur' } | null => {
    for (const sv of services.filter(filled)) {
      const problem = serviceProblem(sv);
      if (!problem) continue;
      const cell = problem === 'incomplete'
        ? (!sv.name.trim() ? 'name' : !sv.price.trim() ? 'price' : 'dur')
        : problem === 'duration' ? 'dur' : problem;
      return { id: sv.id, problem, cell };
    }
    return null;
  };

  const clearError = (f: Field) => setErrors((e) => (e[f] ? { ...e, [f]: undefined } : e));

  const updateService = (sid: number, patch: Partial<Service>) => {
    setServices((list) => list.map((s) => (s.id === sid ? { ...s, ...patch } : s)));
    clearError('services');
    setBadService(null);
  };
  const addService = () => {
    const sid = nextServiceId.current++;
    setServices((list) => [...list, { id: sid, name: '', price: '', duration: '' }]);
    // Focus the new row's name once it is rendered.
    requestAnimationFrame(() => document.getElementById(id(`svc-${sid}-name`))?.focus());
  };
  const removeService = (sid: number) => setServices((list) => (list.length > 1 ? list.filter((s) => s.id !== sid) : list));

  const updateDay = (i: number, patch: Partial<Day>) => {
    setSchedule((list) => list.map((d, j) => (j === i ? { ...d, ...patch } : d)));
    clearError('schedule');
  };

  const focusField = (f: Field) => {
    const target: Record<Field, string> = {
      firstName: id('first'), lastName: id('last'), salon: id('salon'), type: id('type-solo'),
      email: id('email'), phone: id('phone'), instagram: id('ig'),
      services: (() => { const b = firstBadService(); return b ? id(`svc-${b.id}-${b.cell}`) : id(`svc-${services[0]?.id}-name`); })(),
      schedule: id('day-0'),
    };
    document.getElementById(target[f])?.focus();
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (status === 'sending') return;

    const found = validate();
    setErrors(found);
    const first = FIELD_ORDER.find((f) => found[f]);
    if (first) { focusField(first); return; }

    if (!requestId.current) requestId.current = newRequestId();
    setStatus('sending');

    try {
      const res = await fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requestId: requestId.current,
          intent: 'trial',
          firstName,
          lastName,
          business: salon,
          format: type,
          email,
          phone: phone ?? '',
          link: instagram,
          services: services.filter(filled).map(({ name, price, duration }) => ({
            name: name.trim(), price: price.trim(), duration: Number(duration),
          })),
          schedule: Object.fromEntries(
            DAY_KEYS.map((k, i) => [k, schedule[i].on ? { from: schedule[i].from, to: schedule[i].to } : null]),
          ),
          context: { page, cta: cta.current, locale, ...utm.current },
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok || !data?.ok) throw new Error('not accepted');
      requestId.current = '';
      setStatus('sent');
    } catch {
      setStatus('error');
    }
  };

  if (status === 'sent') {
    return (
      <div className="cf-success" ref={successRef} tabIndex={-1} role="status">
        <div className="cf-success-icon"><Check size={20} strokeWidth={2.5} aria-hidden /></div>
        <h3>{t.successTitle}</h3>
        <p>{t.successBody}</p>
        <p className="cf-success-meta">
          {t.successContacts}: <strong>{[phone, email.trim()].filter(Boolean).join(' · ')}</strong>
        </p>
      </div>
    );
  }

  const sending = status === 'sending';
  const err = (f: Field) => errors[f] && <p className="cf-error" id={id(`${f}-err`)}>{errors[f]}</p>;
  const aria = (f: Field) => ({ 'aria-invalid': !!errors[f], 'aria-describedby': errors[f] ? id(`${f}-err`) : undefined });

  return (
    <form className="cf" onSubmit={onSubmit} noValidate aria-busy={sending}>
      <div className="cf-pair">
        <div className="cf-field">
          <label htmlFor={id('first')}>{t.firstNameLabel}</label>
          <input id={id('first')} type="text" autoComplete="given-name" value={firstName}
            onChange={(e) => { setFirstName(e.target.value); clearError('firstName'); }} {...aria('firstName')} required />
          {err('firstName')}
        </div>
        <div className="cf-field">
          <label htmlFor={id('last')}>{t.lastNameLabel}</label>
          <input id={id('last')} type="text" autoComplete="family-name" value={lastName}
            onChange={(e) => { setLastName(e.target.value); clearError('lastName'); }} {...aria('lastName')} required />
          {err('lastName')}
        </div>
      </div>

      <div className="cf-field">
        <label htmlFor={id('salon')}>{t.salonLabel}</label>
        <input id={id('salon')} type="text" autoComplete="organization" placeholder={t.salonPlaceholder} value={salon}
          onChange={(e) => { setSalon(e.target.value); clearError('salon'); }} {...aria('salon')} required />
        {err('salon')}
      </div>

      <fieldset className="cf-field" {...aria('type')}>
        <legend className="cf-legend">{t.typeLabel}</legend>
        <div className="cf-choice">
          {t.typeOptions.map((o) => (
            <label key={o.value} className="cf-choice-item">
              <input id={id(`type-${o.value}`)} type="radio" name={id('type')} value={o.value} checked={type === o.value}
                onChange={() => { setType(o.value); clearError('type'); }} />
              <span><strong>{o.label}</strong><small>{o.hint}</small></span>
            </label>
          ))}
        </div>
        {err('type')}
      </fieldset>

      <div className="cf-pair">
        <div className="cf-field">
          <label htmlFor={id('email')}>{t.emailLabel}</label>
          <input id={id('email')} type="email" inputMode="email" autoComplete="email" autoCapitalize="off" spellCheck={false}
            placeholder={common.emailPlaceholder} value={email}
            onChange={(e) => { setEmail(e.target.value); clearError('email'); }} {...aria('email')} required />
          {err('email') || <p className="cf-hint">{t.emailHint}</p>}
        </div>
        <div className="cf-field">
          <label htmlFor={id('phone')}>{common.phoneLabel}</label>
          <PhoneInput
            id={id('phone')}
            defaultCountry={common.phoneCountry ? (common.phoneCountry as Country) : undefined}
            international
            autoComplete="tel"
            value={phone}
            onChange={(v) => { setPhone(v); clearError('phone'); }}
            {...aria('phone')}
            aria-required
          />
          {err('phone')}
        </div>
      </div>

      <div className="cf-field">
        <label htmlFor={id('ig')}>{t.instagramLabel}</label>
        <input id={id('ig')} type="text" inputMode="url" autoCapitalize="off" spellCheck={false}
          placeholder={t.instagramPlaceholder} value={instagram}
          onChange={(e) => { setInstagram(e.target.value); clearError('instagram'); }} {...aria('instagram')} required />
        {err('instagram')}
      </div>

      <fieldset className="cf-field" {...aria('services')}>
        <legend className="cf-legend">{t.servicesLabel}</legend>
        <p className="cf-hint">{t.servicesHint}</p>
        <ul className="cf-services">
          {services.map((s, i) => (
            <li key={s.id} className="cf-service">
              <div className="cf-service-name">
                <label htmlFor={id(`svc-${s.id}-name`)}>{t.serviceName}</label>
                <input id={id(`svc-${s.id}-name`)} aria-invalid={badService?.id === s.id && badService.cell === 'name'} type="text" placeholder={i === 0 ? t.serviceNamePlaceholder : undefined}
                  value={s.name} onChange={(e) => updateService(s.id, { name: e.target.value })} />
              </div>
              <div>
                <label htmlFor={id(`svc-${s.id}-price`)}>{t.servicePrice}</label>
                <input id={id(`svc-${s.id}-price`)} aria-invalid={badService?.id === s.id && badService.cell === 'price'} type="text" inputMode="decimal" placeholder={i === 0 ? t.servicePricePlaceholder : undefined}
                  value={s.price} onChange={(e) => updateService(s.id, { price: e.target.value })} />
              </div>
              <div>
                <label htmlFor={id(`svc-${s.id}-dur`)}>{t.serviceDuration}</label>
                <input id={id(`svc-${s.id}-dur`)} aria-invalid={badService?.id === s.id && badService.cell === 'dur'} type="text" inputMode="numeric" placeholder={i === 0 ? t.serviceDurationPlaceholder : undefined}
                  value={s.duration} onChange={(e) => updateService(s.id, { duration: e.target.value.replace(/\D/g, '').slice(0, 3) })} />
              </div>
              <button type="button" className="cf-icon-btn" onClick={() => removeService(s.id)}
                disabled={services.length === 1} aria-label={`${t.serviceRemove} ${i + 1}`}>
                <X size={16} aria-hidden />
              </button>
            </li>
          ))}
        </ul>
        <button type="button" className="cf-add" onClick={addService}>
          <Plus size={16} aria-hidden />{t.serviceAdd}
        </button>
        {err('services')}
      </fieldset>

      <fieldset className="cf-field" {...aria('schedule')}>
        <legend className="cf-legend">{t.scheduleLabel}</legend>
        <p className="cf-hint">{t.scheduleHint}</p>
        <ul className="cf-schedule">
          {schedule.map((d, i) => (
            <li key={DAY_KEYS[i]} className={`cf-day${d.on ? '' : ' is-off'}`}>
              <label className="cf-day-toggle">
                <input id={id(`day-${i}`)} type="checkbox" checked={d.on} onChange={(e) => updateDay(i, { on: e.target.checked })} />
                <span>{t.days[i]}</span>
              </label>
              {d.on ? (
                <span className="cf-day-hours">
                  <span className="cf-day-sep">{t.from}</span>
                  <input type="time" step={900} value={d.from} aria-label={`${t.days[i]}, ${t.from}`}
                    onChange={(e) => updateDay(i, { from: e.target.value })} />
                  <span className="cf-day-sep">{t.to}</span>
                  <input type="time" step={900} value={d.to} aria-label={`${t.days[i]}, ${t.to}`}
                    onChange={(e) => updateDay(i, { to: e.target.value })} />
                </span>
              ) : (
                <span className="cf-day-off">{t.dayOff}</span>
              )}
            </li>
          ))}
        </ul>
        {err('schedule')}
      </fieldset>

      {status === 'error' && (
        <div className="cf-alert" role="alert">
          <strong>{common.errorTitle}</strong>
          <p>
            {common.errorBody}{' '}
            {MESSENGERS.map((m) => (
              <span key={m.id}>
                <a href={m.href} target="_blank" rel="noopener noreferrer">{m.label}</a>{' · '}
              </span>
            ))}
            <a href={contacts.email}>{contacts.emailDisplay}</a>
          </p>
        </div>
      )}

      <button type="submit" className="btn btn-primary btn-lg cf-submit" disabled={sending}>
        {sending ? (
          <><Loader2 size={18} className="cf-spin" aria-hidden />{common.sending}</>
        ) : status === 'error' ? (
          <><RotateCcw size={16} aria-hidden />{common.retry}</>
        ) : (
          <>{submitLabel}<ArrowUpRight size={18} strokeWidth={2.2} aria-hidden /></>
        )}
      </button>

      <p className="cf-privacy">
        {t.privacyNote} <a href={privacyHref}>{common.privacyLink}</a>
      </p>
    </form>
  );
}
