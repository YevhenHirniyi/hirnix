import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { SiteHeader } from '@/components/site/SiteHeader';
import { SiteFooter } from '@/components/site/SiteFooter';
import { pageMetadata } from '@/config/seo';
import { LEGAL } from '@/config/legal';
import contacts from '@/config/contacts';
import { ROUTES } from '@/config/site/routes';
import type { LangParams } from '@/app/[lang]/params';

/**
 * Impressum (§ 5 DDG, § 18 Abs. 2 MStV) — German version only. Other
 * languages show provider details in the footer.
 */
const IMPRESSUM_PATH = '/de/impressum';

export const dynamicParams = false;
export function generateStaticParams() {
  return [{ lang: 'de' }];
}

async function assertDe({ params }: LangParams) {
  if ((await params).lang !== 'de') notFound();
}

export async function generateMetadata(props: LangParams): Promise<Metadata> {
  await assertDe(props);
  return pageMetadata({
    path: IMPRESSUM_PATH,
    locale: 'de',
    title: 'Impressum',
    description: `Impressum von Hirnix: Anbieter ${LEGAL.name}, Einzelunternehmer in Tschechien (${LEGAL.form}), IČO ${LEGAL.ico}, ${LEGAL.city}.`,
  });
}

export default async function ImpressumPage(props: LangParams) {
  await assertDe(props);
  return (
    <>
      <SiteHeader locale="de" ctaHref={`/de${ROUTES.contact.path}`} />
      <main id="main" style={{ paddingTop: 120, paddingBottom: 80 }}>
        <div className="container" style={{ maxWidth: 760 }}>
          <h1 style={{ fontSize: 36, fontWeight: 800, letterSpacing: '-0.03em', marginBottom: 48 }}>
            Impressum
          </h1>

          <section className="legal-prose">
            <h2>Angaben gemäß § 5 DDG</h2>
            <p>
              <strong>{LEGAL.name}</strong><br />
              Einzelunternehmer ({LEGAL.form}), Anbieter des Dienstes Hirnix<br />
              {LEGAL.street}<br />
              {LEGAL.postalCode} {LEGAL.city}<br />
              Tschechische Republik
            </p>

            <h2>Kontakt</h2>
            <p>
              Telefon: {contacts.phoneDisplay}<br />
              E-Mail: <a href={contacts.email}>{contacts.emailDisplay}</a>
            </p>

            <h2>Registereintrag</h2>
            <p>
              Eingetragen im tschechischen Gewerberegister ({LEGAL.register})<br />
              Identifikationsnummer (IČO): {LEGAL.ico}
            </p>

            <h2>Verantwortlich für den Inhalt nach § 18 Abs. 2 MStV</h2>
            <p>
              {LEGAL.name}<br />
              {LEGAL.street}, {LEGAL.postalCode} {LEGAL.city}, Tschechische Republik
            </p>

            <h2>Verbraucherstreitbeilegung</h2>
            <p>
              Wir sind nicht bereit und nicht verpflichtet, an Streitbeilegungsverfahren vor einer
              Verbraucherschlichtungsstelle teilzunehmen.
            </p>

            <h2>Datenschutz</h2>
            <p>
              Informationen zur Verarbeitung personenbezogener Daten finden Sie in unserer{' '}
              <a href={`/de${ROUTES.privacy.path}`}>Datenschutzerklärung</a>.
            </p>
          </section>
        </div>
      </main>
      <SiteFooter locale="de" />
    </>
  );
}
