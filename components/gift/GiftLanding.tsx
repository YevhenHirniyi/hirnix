import {
  ArrowUpRight, BriefcaseBusiness, CalendarRange, CalendarX2, Check, ClipboardCheck, Clock3, IdCard, MessagesSquare,
  PackageCheck, Search, Sparkles, Star, UsersRound, Zap,
} from 'lucide-react';
import Link from 'next/link';
import { ROUTES } from '@/config/site/routes';
import { SiteFooter } from '@/components/site/SiteFooter';
import type { GiftCopy } from '@/config/gift/uk';
import { Garland, GiftBox, Snow, Tree } from './Art';
import { GiftForm } from './GiftForm';
import { GiftThanks } from './GiftThanks';
import { StickyCta } from './StickyCta';

const ICONS = {
  audit: ClipboardCheck,
  clock: Clock3,
  chat: MessagesSquare,
  package: PackageCheck,
  calendar: CalendarRange,
  card: IdCard,
  zap: Zap,
  cancel: CalendarX2,
} as const;

const ABOUT_ICONS = { briefcase: BriefcaseBusiness, check: Check, star: Star } as const;
const CHIP_ICONS = { clock: Clock3, users: UsersRound, search: Search } as const;

const FORM_ID = 'gift-form';

/** Page frame: garland, logo only (no site menu), footer. */
function Shell({ children, hero, compact }: { children?: React.ReactNode; hero: React.ReactNode; compact?: boolean }) {
  return (
    <div className="gf">
      <header className={`gf-hero${compact ? ' gf-hero--compact' : ''}`}>
        <Snow />
        <Garland />
        <div className="gf-col gf-hero-inner">
          <Link className="gf-logo" href="/" aria-label="Hirnix">hirnix<span aria-hidden>.</span></Link>
          {hero}
        </div>
      </header>
      <main id="main" className="gf-main">{children}</main>
      <SiteFooter locale="uk" />
    </div>
  );
}

function Title({ before, accent }: { before: string; accent: string }) {
  return <h1 className="gf-h1">{before}<em>{accent}</em></h1>;
}

export function GiftLanding({ t }: { t: GiftCopy }) {
  return (
    <Shell
      hero={(
        <>
          <Tree className="gf-hero-tree" />
          <p className="gf-eyebrow">{t.hero.eyebrow}</p>
          <Title before={t.hero.titleBefore} accent={t.hero.titleAccent} />
          <p className="gf-lead">{t.hero.lead}</p>
        </>
      )}
    >
      <div className="gf-col">
        <section id={FORM_ID} className="gf-card gf-form-card" aria-label={t.form.title}>
          <GiftBox className="gf-form-gift" />
          <GiftForm t={t.form} privacyHref={ROUTES.privacy.path} />
        </section>

        <section className="gf-section" aria-labelledby="gf-inside">
          <h2 id="gf-inside" className="gf-h2">{t.inside.title}</h2>
          <p className="gf-section-lead">{t.inside.lead}</p>
          <ul className="gf-inside">
            {t.inside.items.map((item) => {
              const Icon = ICONS[item.icon as keyof typeof ICONS];
              return (
                <li key={item.title}>
                  <span className="gf-icon" aria-hidden><Icon size={22} strokeWidth={2} /></span>
                  <div>
                    <h3>{item.title}</h3>
                    <p>{item.text}</p>
                  </div>
                </li>
              );
            })}
          </ul>
          <p className="gf-bonus"><Sparkles size={18} aria-hidden />{t.inside.bonus}</p>
        </section>

        <section className="gf-section" aria-labelledby="gf-facts">
          <h2 id="gf-facts" className="gf-h2">{t.facts.title}</h2>
          <ul className="gf-facts">
            {t.facts.items.map((f) => (
              <li key={f.value} className="gf-card gf-fact">
                <p className="gf-fact-value">{f.value}</p>
                <p className="gf-fact-text">{f.text}</p>
                <p className="gf-source">{t.facts.sourceLabel}: {f.source}</p>
              </li>
            ))}
          </ul>
        </section>

        <section className="gf-section" aria-labelledby="gf-about">
          <div className="gf-about">
            <div className="gf-about-art" aria-hidden>
              <Tree className="gf-about-tree" />
              <GiftBox className="gf-about-gift" />
            </div>
            <p className="gf-about-eyebrow">{t.about.eyebrow}</p>
            <h2 id="gf-about" className="gf-about-title">{t.about.titleBefore}<em>{t.about.titleAccent}</em></h2>
            <ul className="gf-about-points">
              {t.about.points.map((p) => {
                const Icon = ABOUT_ICONS[p.icon as keyof typeof ABOUT_ICONS];
                return (
                  <li key={p.icon}>
                    <span className={`gf-about-icon gf-about-icon--${p.icon}`} aria-hidden><Icon size={22} strokeWidth={2} /></span>
                    <p>{p.text}</p>
                  </li>
                );
              })}
            </ul>
            <ul className="gf-about-chips">
              {t.about.chips.map((c) => {
                const Icon = CHIP_ICONS[c.icon as keyof typeof CHIP_ICONS];
                return (
                  <li key={c.icon}>
                    <span aria-hidden><Icon size={16} strokeWidth={2.2} /></span>
                    {c.text}
                  </li>
                );
              })}
            </ul>
          </div>
          <Link className="gf-about-link" href="/">
            {t.about.link}<ArrowUpRight size={18} strokeWidth={2.4} aria-hidden />
          </Link>
        </section>
      </div>
      <StickyCta label={t.sticky} targetId={FORM_ID} />
    </Shell>
  );
}

export function GiftThanksPage({ t }: { t: GiftCopy }) {
  return (
    <Shell
      compact
      hero={(
        <>
          <GiftBox className="gf-hero-tree gf-hero-tree--gift" />
          <p className="gf-eyebrow">{t.thanks.eyebrow}</p>
          <Title before={t.thanks.titleBefore} accent={t.thanks.titleAccent} />
        </>
      )}
    >
      <div className="gf-col gf-thanks">
        <GiftThanks t={t.thanks} />
      </div>
    </Shell>
  );
}
