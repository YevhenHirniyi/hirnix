import { LEGAL } from '@/config/legal';
import type { LegalCopy } from './types';

/** Translation of ./uk.ts (v2.0, 2026-11-29) — keep in sync. */

const provider = `**${LEGAL.name}**, Einzelunternehmer in Tschechien (${LEGAL.form})
IČO (tschechische Identifikationsnummer) ${LEGAL.ico}
${LEGAL.street}, ${LEGAL.postalCode} ${LEGAL.city}, Tschechische Republik
Eingetragen im tschechischen Gewerberegister (${LEGAL.register})
E-Mail: {email} · Telefon: {phone}`;

export const deLegal: LegalCopy = {
  privacy: {
    meta: {
      title: 'Datenschutzerklärung',
      description: 'Wie Hirnix personenbezogene Daten der Besucher von hirnix.studio verarbeitet: Verantwortlicher, erhobene Daten, Zwecke, Empfänger und Ihre Rechte.',
    },
    h1: 'Datenschutzerklärung',
    effective: 'Gültig ab 26. Dezember 2026 · Version 2.1',
    sections: [
      {
        h: '1. Verantwortlicher',
        blocks: [
          'Diese Erklärung gilt für **hirnix.studio** und alle Sprachversionen der Website. Verantwortlicher für die Verarbeitung personenbezogener Daten ist der Anbieter des Dienstes Hirnix:',
          provider,
          'Im Folgenden „wir“. Einen Datenschutzbeauftragten haben wir nicht benannt, da wir gesetzlich nicht dazu verpflichtet sind. Bei allen Fragen zum Datenschutz schreiben Sie an {email}.',
          'Diese Erklärung gilt nicht für Daten, die unsere Kunden im CRM Hirnix führen (Termine, Kundenkarteien usw.). Für diese Daten ist der Kunde selbst verantwortlich; wir verarbeiten sie in seinem Auftrag auf Grundlage eines Vertrags.',
        ],
      },
      {
        h: '2. Welche Daten wir verarbeiten',
        blocks: [
          { h4: 'Anfrage über das Formular auf der Website' },
          { ul: [
            'Name, Telefon und E-Mail;',
            'freiwillig: Arbeitsweise, Name des Unternehmens, Link zur Website oder zu Instagram, Kommentar;',
            'Angaben zur Anfrage: Seite und Schaltfläche, von der sie gesendet wurde, Sprache der Website und Kampagnenparameter (UTM), wenn Sie über einen Werbelink kamen.',
          ] },
          { h4: 'Registrierung in unserem Telegram-Bot' },
          { ul: [
            'Name, Benutzername und Chat-ID aus Ihrem Telegram-Profil;',
            'die Telefonnummer, die Sie selbst per Schaltfläche teilen oder eingeben, Ihr Tätigkeitsbereich, Ihre Arbeitsform und Ihr Land;',
            'wenn Sie über eine Anzeige kommen: Kampagnen-Tags (UTM), die Meta-Klick-ID und der Browsertyp;',
            'Ihre Antworten auf Umfragen und die im Bot angetippten Schaltflächen.',
          ] },
          { h4: 'Direkte Kommunikation' },
          'Wenn Sie uns über Telegram, WhatsApp, Viber oder per E-Mail schreiben oder anrufen, sehen wir Ihren Namen oder Benutzernamen, Ihre Nummer oder Adresse und den Inhalt der Nachrichten.',
          { h4: 'Daten zum Besuch der Website' },
          { ul: [
            'anonymisierte Statistiken zu Seitenaufrufen und Ladezeiten (Vercel Web Analytics, Speed Insights);',
            'nur mit Ihrer Einwilligung: Klicks, Scrollen und Bewegungen auf der Seite (Plerdy) sowie Seitenaufrufe zur Messung von Meta-Werbung auf Facebook und Instagram (Meta Pixel);',
            'technische Daten, die Ihr Browser automatisch sendet: IP-Adresse, Geräte- und Browsertyp, verweisende Seite.',
            'Ihr Land, ermittelt anhand der IP-Adresse — um Preise in der Währung Ihres Landes anzuzeigen (wir speichern nur den Ländercode im Cookie hx-cc).',
          ] },
          'Details zu Cookies finden Sie auf der Seite [Cookies](/cookies).',
        ],
      },
      {
        h: '3. Zwecke und Rechtsgrundlagen',
        blocks: [
          { ul: [
            '**Beantwortung Ihrer Anfrage, Vorstellung der Plattform und Erstellung eines Angebots** — vorvertragliche Maßnahmen auf Ihre Anfrage (Art. 6 Abs. 1 lit. b DSGVO).',
            '**Erfüllung des Vertrags und Unterstützung nach der Einrichtung** — Vertragserfüllung (Art. 6 Abs. 1 lit. b DSGVO).',
            '**Buchhaltung und Aufbewahrung**, wenn ein Vertrag besteht — rechtliche Verpflichtung (Art. 6 Abs. 1 lit. c DSGVO).',
            '**Anzeige der Preise in der Währung Ihres Landes** (Land anhand der IP-Adresse) — unser berechtigtes Interesse an korrekten Preisangaben (Art. 6 Abs. 1 lit. f DSGVO).',
            '**Anonymisierte Besucher- und Ladezeitstatistiken** — unser berechtigtes Interesse an der Verbesserung der Website (Art. 6 Abs. 1 lit. f DSGVO). Vercel Web Analytics verwendet keine Cookies.',
            '**Zusendung des Leitfadens und nützlicher Nachrichten in Telegram sowie Messung der Anzeige, über die Sie zum Bot gekommen sind** — Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO). Nachrichten können Sie im Bot-Menü abschalten, die Einwilligung per E-Mail an {email} widerrufen.',
            '**Verhaltensanalyse auf den Seiten (Plerdy) und Werbemessung (Meta Pixel)** — Ihre Einwilligung (Art. 6 Abs. 1 lit. a DSGVO, § 25 Abs. 1 TDDDG). Diese Werkzeuge werden erst aktiviert, wenn Sie im Banner auf „Akzeptieren“ klicken. Sie können Ihre Einwilligung jederzeit widerrufen.',
          ] },
          'Wir treffen keine automatisierten Entscheidungen über Sie und erstellen dafür keine Profile.',
        ],
      },
      {
        h: '4. Empfänger der Daten',
        blocks: [
          'Wir verkaufen keine Daten. Verarbeitet werden sie nur von Diensten, ohne die die Website und die Kommunikation mit Ihnen nicht funktionieren:',
          { ul: [
            '**Vercel Inc.** (USA) — Hosting der Website, Web Analytics und Speed Insights;',
            '**Supabase Inc.** (USA) — Datenbank, in der Anfragen gespeichert werden;',
            '**Google LLC** (USA) — Google Sheets, in das Anfragen zur weiteren Bearbeitung kopiert werden;',
            '**Telegram** — Betrieb unseres Bots und Benachrichtigung über eine neue Anfrage, die wir erhalten;',
            '**Plerdy** — Analyse von Klicks und Scrollen (mit Ihrer Einwilligung);',
            '**Meta Platforms Ireland Ltd.** — Meta Pixel und Conversions API zur Werbemessung (mit Ihrer Einwilligung); Telefonnummer oder E-Mail übermitteln wir nur gehasht;',
            '**Stripe Payments Europe, Ltd.** (Irland) — Kartenzahlungen für CRM-Abonnements; Kartendaten sehen und speichern wir nicht;',
            'Messenger und E-Mail-Dienste, über die Sie uns selbst kontaktieren.',
          ] },
          'Einige dieser Unternehmen verarbeiten Daten außerhalb des Europäischen Wirtschaftsraums, unter anderem in den USA. Die Übermittlung erfolgt auf Grundlage des Angemessenheitsbeschlusses der EU-Kommission (EU-US Data Privacy Framework) oder von der Kommission genehmigter Standardvertragsklauseln. Daten können wir auch an Behörden weitergeben, wenn das Gesetz es verlangt.',
        ],
      },
      {
        h: '5. Speicherdauer',
        blocks: [
          { ul: [
            'Anfragen und Korrespondenz ohne anschließenden Vertrag — bis zu 2 Jahre ab dem letzten Kontakt;',
            'Kundendaten — für die Vertragslaufzeit und 3 Jahre nach deren Ende; Buchhaltungsunterlagen — so lange, wie es das tschechische Recht verlangt (in der Regel bis zu 10 Jahre);',
            'Klick-Tags aus Anzeigen und nicht abgeschlossene Registrierungen im Bot — bis zu 30 Tage, danach bleiben nur anonyme Statistiken;',
            'Statistiken und Cookies — innerhalb der auf der Seite [Cookies](/cookies) genannten Fristen.',
          ] },
          'Eine frühere Löschung Ihrer Anfrage können Sie unter {email} verlangen.',
        ],
      },
      {
        h: '6. Ihre Rechte',
        blocks: [
          'Nach der DSGVO haben Sie das Recht:',
          { ul: [
            'Auskunft über Ihre bei uns verarbeiteten Daten und eine Kopie davon zu erhalten;',
            'die Berichtigung oder Löschung Ihrer Daten oder die Einschränkung der Verarbeitung zu verlangen;',
            'der Verarbeitung auf Grundlage berechtigten Interesses zu widersprechen;',
            'Ihre Daten in einem gängigen maschinenlesbaren Format zu erhalten (Datenübertragbarkeit);',
            'eine Einwilligung jederzeit zu widerrufen — die Rechtmäßigkeit der bis dahin erfolgten Verarbeitung bleibt unberührt;',
            'sich bei einer Aufsichtsbehörde zu beschweren — beim tschechischen Úřad pro ochranu osobních údajů (ÚOOÚ), Pplk. Sochora 27, 170 00 Praha 7, [uoou.gov.cz](https://uoou.gov.cz), oder bei der Aufsichtsbehörde in Ihrem EU-Land.',
          ] },
          'Zur Ausübung Ihrer Rechte schreiben Sie an {email}. Wir antworten innerhalb eines Monats.',
        ],
      },
      {
        h: '7. Pflicht zur Bereitstellung',
        blocks: ['Nein. Ohne Namen, Telefon und E-Mail können wir Ihre Anfrage jedoch nicht beantworten. Die zusätzlichen Formularfelder sind freiwillig.'],
      },
      {
        h: '8. Änderungen',
        blocks: ['Wir aktualisieren diese Erklärung, wenn sich Dienste oder die Art der Verarbeitung ändern. Die aktuelle Fassung und ihr Gültigkeitsdatum finden Sie immer auf dieser Seite.'],
      },
    ],
  },

  cookies: {
    meta: {
      title: 'Cookies',
      description: 'Welche Cookies und ähnlichen Technologien hirnix.studio verwendet: Statistik, Verhaltensanalyse, Werbemessung, Speicherdauer und Verwaltung Ihrer Einwilligung.',
    },
    h1: 'Cookies',
    effective: 'Gültig ab 29. November 2026 · Version 2.0',
    sections: [
      {
        h: 'Was Cookies sind',
        blocks: ['Cookies sind kleine Dateien, die eine Website in Ihrem Browser speichert. localStorage funktioniert ähnlich. Unten finden Sie alles, was hirnix.studio in Ihrem Browser speichert oder während Ihres Besuchs aktiviert.'],
      },
      {
        h: 'Was wir verwenden',
        blocks: [
          { ul: [
            '**Notwendig** — erforderlich für Funktionen, die Sie selbst nutzen, einschließlich der Speicherung Ihrer Cookie-Auswahl. Keine Einwilligung nötig.',
            '**Statistik** — anonymisierte Zählungen ohne Cookies (Vercel). Auf Grundlage unseres berechtigten Interesses.',
            '**Verhaltensanalyse und Werbung** — Plerdy und Meta Pixel. Werden erst nach Ihrer Einwilligung im Banner aktiviert.',
          ] },
          { table: true },
        ],
      },
      {
        h: 'Cookies verwalten',
        blocks: [
          'Sie können Ihre Auswahl jederzeit über den Link „Cookie-Einstellungen“ unten auf jeder Seite ändern. Gespeicherte Cookies können Sie auch löschen oder in den Browsereinstellungen blockieren — die Website funktioniert auch ohne sie. Bei Fragen zu Cookies schreiben Sie an {email}.',
          { ul: [
            '[Google Chrome](https://support.google.com/chrome/answer/95647?hl=de)',
            '[Mozilla Firefox](https://support.mozilla.org/de/kb/cookies-informationen-websites-auf-ihrem-computer)',
            '[Safari](https://support.apple.com/de-de/guide/safari/sfri11471/mac)',
          ] },
          'Meta-Werbung können Sie auch in Ihren [Facebook-Werbepräferenzen](https://www.facebook.com/adpreferences) verwalten.',
        ],
      },
      {
        h: 'Weitere Informationen',
        blocks: ['Wer wir sind, an wen wir Daten weitergeben und welche Rechte Sie haben — siehe [Datenschutzerklärung](/privacy).'],
      },
    ],
    table: {
      headers: ['Kategorie', 'Name', 'Dienst', 'Dauer', 'Zweck'],
      rows: [
        ['Notwendig', 'hx-consent (localStorage)', 'Hirnix', 'bis Sie Ihre Auswahl ändern oder Browserdaten löschen', 'Speichert, ob Sie Analyse- und Werbe-Cookies zugestimmt haben.'],
        ['Notwendig', 'hx-lang-hint (localStorage)', 'Hirnix', 'bis Sie Browserdaten löschen', 'Speichert, dass Sie den Hinweis auf eine andere Sprachversion geschlossen oder selbst eine Sprache gewählt haben.'],
        ['Notwendig', 'hx-cc', 'Hirnix', '1 Tag', 'Anhand der IP-Adresse ermittelter Ländercode, um Preise in Ihrer Währung anzuzeigen.'],
        ['Notwendig', 'hx-try', 'Hirnix', '1 Tag', 'Wenn Sie das Testformular aus unserem Telegram-Bot öffnen: füllt Angaben aus, die Sie dem Bot bereits gemacht haben.'],
        ['Statistik', '— (ohne Cookies)', 'Vercel Web Analytics', 'wird nicht im Browser gespeichert', 'Zählt Seitenaufrufe anonym. Erkennt Besucher nur innerhalb eines Tages anhand eines Hash-Werts, ohne Cookies.'],
        ['Statistik', '— (ohne Cookies)', 'Vercel Speed Insights', 'wird nicht im Browser gespeichert', 'Misst die Ladegeschwindigkeit der Seiten.'],
        ['Verhaltensanalyse', 'Plerdy-Cookies und localStorage', 'Plerdy', 'nach den Regeln von Plerdy, bis zu 1 Jahr', 'Erfasst Klicks, Scrollen und Bewegungen auf der Seite, damit wir sehen, was unklar ist. Nur mit Einwilligung.'],
        ['Werbung', '_fbp', 'Meta (hirnix.studio)', '90 Tage', 'Meta Pixel: verknüpft Seitenaufrufe mit Anzeigen auf Facebook und Instagram, damit wir deren Ergebnisse sehen. Nur mit Einwilligung.'],
        ['Werbung', 'fr', 'Meta (facebook.com)', '90 Tage', 'Wird von Meta gesetzt, wenn Sie in diesem Browser bei Facebook oder Instagram angemeldet sind; dient der Werbung. Nur mit Einwilligung.'],
      ],
    },
  },

  consent: {
    title: 'Diese Website verwendet Cookies',
    text: 'Wir verwenden Cookies, um die Nutzung der Website zu analysieren und die Wirkung unserer Werbung zu messen.',
    policyLink: 'Mehr erfahren',
    accept: 'Akzeptieren',
    reject: 'Ablehnen',
    settings: 'Cookie-Einstellungen',
  },
};
