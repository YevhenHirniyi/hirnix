import { Fragment, type ReactNode } from 'react';
import type { Metadata } from 'next';
import contacts from '@/config/contacts';
import { localizedMetadata } from '@/config/seo';
import { localePath, type Locale } from '@/config/site/i18n';
import { getLegal } from '@/config/site/legal';
import type { CookieTable, LegalBlock } from '@/config/site/legal/types';
import { ROUTES } from '@/config/site/routes';
import { SiteHeader } from '@/components/site/SiteHeader';
import { SiteFooter } from '@/components/site/SiteFooter';

export type LegalKind = 'privacy' | 'cookies' | 'gdpr' | 'terms';
type Kind = LegalKind;

export function legalMetadata(locale: Locale, kind: Kind): Metadata {
  const doc = getLegal(locale)[kind];
  return localizedMetadata({ locale, path: ROUTES[kind].path, title: doc.meta.title, description: doc.meta.description });
}

const TOKEN = /(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\)|\{email\}|\{phone\})/g;

/** Renders **bold**, [label](href), {email} and {phone}; "\n" becomes <br />. */
function inline(text: string, locale: Locale): ReactNode {
  return text.split('\n').map((line, li) => (
    <Fragment key={li}>
      {li > 0 && <br />}
      {line.split(TOKEN).map((part, i) => {
        if (part.startsWith('**')) return <strong key={i}>{part.slice(2, -2)}</strong>;
        if (part === '{email}') return <a key={i} href={contacts.email}>{contacts.emailDisplay}</a>;
        if (part === '{phone}') return <Fragment key={i}>{contacts.phoneDisplay}</Fragment>;
        const link = part.match(/^\[([^\]]+)\]\(([^)]+)\)$/);
        if (link) {
          const [, label, href] = link;
          return href.startsWith('/')
            ? <a key={i} href={localePath(locale, href)}>{label}</a>
            : <a key={i} href={href} target="_blank" rel="noopener noreferrer">{label}</a>;
        }
        return part;
      })}
    </Fragment>
  ));
}

function Table({ table }: { table: CookieTable }) {
  return (
    <table className="legal-table">
      <thead>
        <tr>{table.headers.map((h) => <th key={h}>{h}</th>)}</tr>
      </thead>
      <tbody>
        {table.rows.map((r) => (
          <tr key={r[1] + r[2]}>
            {r.map((cell, i) => (
              <td key={i} data-label={table.headers[i]}>{i === 1 ? <code>{cell}</code> : cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/** Privacy, cookies, GDPR or terms page in any locale; text in config/site/legal/. */
export function LegalPage({ locale, kind }: { locale: Locale; kind: Kind }) {
  const legal = getLegal(locale);
  const doc = legal[kind];
  const block = (b: LegalBlock, i: number) => {
    if (typeof b === 'string') return <p key={i}>{inline(b, locale)}</p>;
    if ('h4' in b) return <h3 key={i}>{b.h4}</h3>;
    if ('ul' in b) return <ul key={i}>{b.ul.map((li, j) => <li key={j}>{inline(li, locale)}</li>)}</ul>;
    return <Table key={i} table={legal.cookies.table} />;
  };

  return (
    <>
      <SiteHeader locale={locale} path={ROUTES[kind].path} ctaHref={localePath(locale, ROUTES.contact.path)} />
      <main id="main" className="legal-main">
        <div className="container legal-container">
          <h1 className="legal-h1">{doc.h1}</h1>
          <p className="legal-effective">{doc.effective}</p>
          <div className="legal-prose">
            {doc.sections.map((s) => (
              <section key={s.h}>
                <h2>{s.h}</h2>
                {s.blocks.map(block)}
              </section>
            ))}
          </div>
        </div>
      </main>
      <SiteFooter locale={locale} />
    </>
  );
}
