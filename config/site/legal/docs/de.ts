import { LEGAL } from '@/config/legal';
import type { LegalDocs } from '../types';

/** Translation of ./uk.ts (v1.0, 2026-12-05) — keep in sync. */

const provider = `**${LEGAL.name}**, Einzelunternehmer in Tschechien (${LEGAL.form})
IČO (tschechische Identifikationsnummer) ${LEGAL.ico}
${LEGAL.street}, ${LEGAL.postalCode} ${LEGAL.city}, Tschechische Republik
E-Mail: {email} · Telefon: {phone}`;

export const deDocs: LegalDocs = {
  gdpr: {
    meta: {
      title: 'DSGVO: Ihre Rechte',
      description: 'Wie Hirnix die DSGVO einhält: wer verantwortlich ist, welche Rechte Sie haben, wie Sie sie ausüben und wo Sie sich beschweren können.',
    },
    h1: 'DSGVO: Ihre Rechte und Datenschutz',
    effective: 'Gültig ab 5. Dezember 2026 · Version 1.0',
    sections: [
      {
        h: 'Kurz gesagt',
        blocks: [
          'Wir erheben nur die Daten, die wir brauchen, um Ihre Anfrage zu beantworten und die Website zu verbessern: Name, Telefon und E-Mail aus dem Formular sowie anonymisierte Besucherstatistiken. Verhaltensanalyse und Werbemessung laufen nur mit Ihrer Einwilligung. Wir verkaufen keine Daten.',
          'Alle Details finden Sie in der [Datenschutzerklärung](/privacy) und auf der Seite [Cookies](/cookies).',
        ],
      },
      { h: 'Verantwortlicher', blocks: [provider] },
      {
        h: 'Ihre Rechte',
        blocks: [
          { ul: [
            '**Auskunft** — erfahren, welche Ihrer Daten wir verarbeiten, und eine Kopie erhalten (Art. 15 DSGVO).',
            '**Berichtigung** — unrichtige Daten korrigieren oder unvollständige ergänzen (Art. 16).',
            '**Löschung** — die Löschung verlangen, wenn kein Grund für die Verarbeitung mehr besteht (Art. 17).',
            '**Einschränkung** — die Verarbeitung vorübergehend einschränken, etwa während wir die Richtigkeit prüfen (Art. 18).',
            '**Datenübertragbarkeit** — Ihre Daten in einem maschinenlesbaren Format erhalten (Art. 20).',
            '**Widerspruch** — der Verarbeitung auf Grundlage berechtigten Interesses widersprechen (Art. 21).',
            '**Widerruf der Einwilligung** — jederzeit über „Cookie-Einstellungen“ unten auf der Seite oder per E-Mail (Art. 7 Abs. 3).',
          ] },
        ],
      },
      {
        h: 'So üben Sie Ihre Rechte aus',
        blocks: [
          'Schreiben Sie an {email}, welches Recht Sie ausüben möchten und welchen Kontakt Sie bei uns verwendet haben. Wenn wir Zweifel haben, dass die Anfrage von Ihnen stammt, bitten wir um eine Bestätigung Ihrer Identität.',
          'Das ist kostenlos. Wir antworten innerhalb eines Monats; in komplexen Fällen kann sich die Frist um zwei weitere Monate verlängern — darüber informieren wir Sie.',
        ],
      },
      {
        h: 'Wenn Sie Kundin eines Studios sind, das Hirnix nutzt',
        blocks: ['Termine, Kontaktdaten und Besuchshistorie im CRM Hirnix verwaltet das Studio oder die Fachkraft selbst — sie sind für diese Daten verantwortlich. Wenden Sie sich mit Ihren Rechten bitte zuerst an sie. Wenn Sie uns schreiben, leiten wir Ihre Anfrage an das Studio weiter und helfen bei der Bearbeitung.'],
      },
      {
        h: 'Sicherheit',
        blocks: ['Die Website funktioniert nur über eine sichere Verbindung (HTTPS). Zugriff auf Anfragen haben nur wir, und Dienste, die Daten in unserem Auftrag verarbeiten, tun dies auf Grundlage DSGVO-konformer Verträge.'],
      },
      {
        h: 'Beschwerde',
        blocks: ['Wenn Sie meinen, dass wir Ihre Rechte verletzen, können Sie sich beim tschechischen Úřad pro ochranu osobních údajů (ÚOOÚ), Pplk. Sochora 27, 170 00 Praha 7, [uoou.gov.cz](https://uoou.gov.cz), oder bei der Aufsichtsbehörde in Ihrem EU-Land beschweren. Wir freuen uns, wenn Sie uns zuerst schreiben — wir versuchen, alles zu klären.'],
      },
    ],
  },

  terms: {
    meta: {
      title: 'Nutzungsbedingungen',
      description: 'Nutzungsbedingungen von Hirnix für Beauty-Profis und Studios: Testzeitraum, Tarife, Zahlung und automatische Verlängerung, Kündigung, Daten und Haftung.',
    },
    h1: 'Nutzungsbedingungen von Hirnix',
    effective: 'Gültig ab 5. Dezember 2026 · Version 1.0',
    sections: [
      {
        h: '1. Anbieter',
        blocks: [
          'Diese Bedingungen regeln die Nutzung des CRM-Systems Hirnix (der „Dienst“), erreichbar unter hirnix.biz. Anbieter des Dienstes ist:',
          provider,
          'Eingetragen im tschechischen Gewerberegister (Živnostenský rejstřík). Im Folgenden „wir“.',
        ],
      },
      {
        h: '2. Für wen der Dienst ist',
        blocks: ['Der Dienst richtet sich ausschließlich an Unternehmer — Beauty-Profis und Studios, die ihn für ihre gewerbliche oder selbstständige Tätigkeit nutzen (der „Kunde“). Mit der Registrierung oder dem Vertragsschluss bestätigt der Kunde, als Unternehmer zu handeln. Verbraucherschutzvorschriften finden auf dieses Verhältnis keine Anwendung.'],
      },
      {
        h: '3. Vertragsschluss und Testzeitraum',
        blocks: [
          { ul: [
            'Der Vertrag kommt zustande, wenn wir dem Kunden auf Grundlage seiner Anfrage oder einer schriftlichen Vereinbarung Zugang zum Dienst gewähren.',
            'Die ersten 2 Wochen sind kostenlos. Während des Testzeitraums kann der Kunde die Nutzung jederzeit ohne Zahlung beenden.',
            'Um den Dienst nach dem Testzeitraum weiter zu nutzen, wählt der Kunde einen Tarif und einen Zahlungszeitraum.',
          ] },
        ],
      },
      {
        h: '4. Tarife und Preise',
        blocks: [
          { ul: [
            '**Solo** — für eine Person. **Studio** — für ein Team von bis zu 5 Personen. Beide Tarife haben dieselben Funktionen.',
            'Zahlung monatlich, halbjährlich (10 % Rabatt) oder jährlich (25 % Rabatt).',
            'Die aktuellen Preise stehen auf der Seite [Preise](/conditions) in der Währung des Landes des Kunden (CZK, PLN oder EUR). Wir sind nicht umsatzsteuerpflichtig registriert, die Preise sind daher Endpreise.',
            'Wir können die Preise mit einer Frist von mindestens 30 Tagen ändern. Der neue Preis gilt ab dem nächsten Abrechnungszeitraum; ein bereits bezahlter Zeitraum bleibt unberührt.',
          ] },
        ],
      },
      {
        h: '5. Zahlung und automatische Verlängerung',
        blocks: [
          { ul: [
            'Die Zahlung erfolgt per Karte im Voraus für den gewählten Zeitraum über den Zahlungsdienst Stripe (Stripe Payments Europe, Ltd., Irland). Kartendaten verarbeitet Stripe — wir sehen und speichern sie nicht.',
            'Das Abonnement verlängert sich automatisch um denselben Zeitraum; die Zahlung wird zu Beginn jedes neuen Zeitraums eingezogen, bis der Kunde kündigt.',
            'Schlägt eine Zahlung fehl, informieren wir den Kunden. Kann sie nicht innerhalb von 7 Tagen durchgeführt werden, kann der Zugang bis zur Zahlung gesperrt werden; die Daten des Kunden bleiben erhalten.',
          ] },
        ],
      },
      {
        h: '6. Kündigung, Tarifwechsel und Vertragsende',
        blocks: [
          { ul: [
            'Der Kunde kann die automatische Verlängerung jederzeit per E-Mail an {email} kündigen.',
            'Die Kündigung wird zum Ende des bezahlten Zeitraums wirksam: Bis dahin steht der Dienst vollständig zur Verfügung. Für den ungenutzten Teil des Zeitraums erfolgt keine Erstattung.',
            'Ein Wechsel des Tarifs oder Zeitraums gilt ab dem nächsten Abrechnungszeitraum, sofern nichts anderes vereinbart wird.',
            'Nach Vertragsende kann der Kunde noch 30 Tage einen Export seiner Daten anfordern. Danach werden die Daten gelöscht, soweit wir sie nicht gesetzlich aufbewahren müssen.',
          ] },
        ],
      },
      {
        h: '7. Pflichten des Kunden',
        blocks: [
          { ul: [
            'Den Dienst rechtmäßig und gemäß diesen Bedingungen nutzen.',
            'Zugangsdaten schützen und für Handlungen über sein Konto und die Konten seiner Mitarbeitenden einstehen.',
            'Nicht versuchen, Tarifgrenzen zu umgehen, auf fremde Daten zuzugreifen oder den Betrieb zu stören.',
            'Über eine Rechtsgrundlage für die Verarbeitung der Daten seiner eigenen Kunden verfügen, die er in den Dienst eingibt, und diese darüber informieren.',
          ] },
        ],
      },
      {
        h: '8. Kundendaten und DSGVO',
        blocks: [
          'Daten, die der Kunde in den Dienst eingibt (Termine, Kunden, Leistungen, Mitarbeitende), gehören dem Kunden. Für die personenbezogenen Daten seiner Kunden ist der Kunde Verantwortlicher und wir sind Auftragsverarbeiter (Art. 28 DSGVO). Daher:',
          { ul: [
            'verarbeiten wir diese Daten nur zur Erbringung des Dienstes und auf Weisung des Kunden;',
            'wahren wir Vertraulichkeit und treffen geeignete technische und organisatorische Sicherheitsmaßnahmen;',
            'setzen wir nur geprüfte Unterauftragsverarbeiter ein (Hosting, Datenbank, Nachrichtenversand), die durch DSGVO-konforme Verträge gebunden sind; die aktuelle Liste erhalten Sie auf Anfrage;',
            'unterstützen wir den Kunden bei Anfragen seiner Kunden zu ihren Rechten und melden Datenschutzverletzungen unverzüglich;',
            'geben wir die Daten nach Vertragsende zurück oder löschen sie, wie in Abschnitt 6 beschrieben.',
          ] },
          'Wie wir Daten von Website-Besuchern verarbeiten, steht in der [Datenschutzerklärung](/privacy) und auf der Seite [DSGVO](/gdpr).',
        ],
      },
      {
        h: '9. Verfügbarkeit und Support',
        blocks: [
          { ul: [
            'Wir streben einen unterbrechungsfreien Betrieb an, garantieren ihn aber nicht. Geplante Wartungen führen wir möglichst außerhalb der Geschäftszeiten durch.',
            'Wir entwickeln den Dienst weiter und können Funktionen ändern oder verbessern, ohne die Kernfunktionen eines bezahlten Tarifs wesentlich einzuschränken.',
            'Support erhalten Sie per Telegram, WhatsApp, Viber und E-Mail.',
          ] },
        ],
      },
      {
        h: '10. Haftung',
        blocks: [
          { ul: [
            'Wir haften nicht für entgangenen Gewinn, verlorene Kunden oder sonstige mittelbare Schäden.',
            'Unsere Gesamthaftung ist auf den Betrag begrenzt, den der Kunde uns in den letzten 12 Monaten gezahlt hat.',
            'Diese Beschränkungen gelten nicht für vorsätzlich oder grob fahrlässig verursachte Schäden und nicht in anderen Fällen, in denen das Gesetz eine Haftungsbeschränkung nicht zulässt.',
          ] },
        ],
      },
      {
        h: '11. Rechte am Dienst',
        blocks: ['Der Dienst, seine Software, das Design und die Marke Hirnix gehören uns. Für die Vertragslaufzeit erhält der Kunde ein nicht ausschließliches Recht, den Dienst im Umfang des gewählten Tarifs zu nutzen.'],
      },
      {
        h: '12. Sperrung und Kündigung durch uns',
        blocks: ['Wir können den Zugang sperren oder den Vertrag kündigen, wenn der Kunde wesentlich gegen diese Bedingungen oder das Gesetz verstößt und den Verstoß nach unserer Mitteilung nicht behebt. Bei einer ernsthaften Gefahr für die Sicherheit des Dienstes oder anderer Kunden können wir den Zugang sofort sperren.'],
      },
      {
        h: '13. Änderungen der Bedingungen',
        blocks: ['Wir können diese Bedingungen mit einer Ankündigung per E-Mail von mindestens 30 Tagen ändern. Ist der Kunde nicht einverstanden, kann er das Abonnement vor Inkrafttreten kündigen; die weitere Nutzung nach diesem Datum gilt als Zustimmung zu den neuen Bedingungen.'],
      },
      {
        h: '14. Anwendbares Recht und Streitigkeiten',
        blocks: [
          'Diese Bedingungen und der Vertrag unterliegen dem Recht der Tschechischen Republik, insbesondere dem Bürgerlichen Gesetzbuch (zákon č. 89/2012 Sb.). Das UN-Kaufrecht (CISG) findet keine Anwendung. Für Streitigkeiten sind die zuständigen Gerichte der Tschechischen Republik zuständig; wir bemühen uns stets zuerst um eine Einigung.',
          'Bei Fragen zu diesen Bedingungen schreiben Sie an {email}.',
        ],
      },
    ],
  },
};
