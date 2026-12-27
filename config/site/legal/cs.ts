import { LEGAL } from '@/config/legal';
import type { LegalCopy } from './types';

/** Translation of ./uk.ts (v2.0, 2026-11-29) — keep in sync. */

const provider = `**${LEGAL.name}**, fyzická osoba podnikající (${LEGAL.form})
IČO ${LEGAL.ico}
${LEGAL.street}, ${LEGAL.postalCode} ${LEGAL.city}, Česká republika
Zapsán v živnostenském rejstříku
E-mail: {email} · Telefon: {phone}`;

export const csLegal: LegalCopy = {
  privacy: {
    meta: {
      title: 'Ochrana osobních údajů',
      description: 'Jak Hirnix zpracovává osobní údaje návštěvníků webu hirnix.studio: kdo je správce, co shromažďujeme, proč, komu údaje předáváme a jaká máte práva.',
    },
    h1: 'Zásady ochrany osobních údajů',
    effective: 'Platné od 26. prosince 2026 · Verze 2.1',
    sections: [
      {
        h: '1. Kdo odpovídá za vaše údaje',
        blocks: [
          'Tyto zásady se vztahují na web **hirnix.studio** a všechny jeho jazykové verze. Správcem osobních údajů je poskytovatel služby Hirnix:',
          provider,
          'Dále jen „my“. Pověřence pro ochranu osobních údajů (DPO) jsme nejmenovali, protože nám to zákon neukládá. S jakýmikoli dotazy k údajům pište na {email}.',
          'Tyto zásady se nevztahují na údaje, které naši zákazníci vedou v CRM Hirnix (rezervace, databáze klientů apod.). U nich je správcem sám zákazník a my je zpracováváme jeho jménem na základě smlouvy.',
        ],
      },
      {
        h: '2. Jaké údaje zpracováváme',
        blocks: [
          { h4: 'Poptávka přes formulář na webu' },
          { ul: [
            'jméno, telefon a e-mail;',
            'nepovinně: způsob práce, název podniku, odkaz na web nebo Instagram, komentář;',
            'údaje o poptávce: stránka a tlačítko, ze kterých byla odeslána, jazyk webu a značky kampaně (UTM), pokud jste přišli přes reklamní odkaz.',
          ] },
          { h4: 'Registrace v našem telegramovém botu' },
          { ul: [
            'jméno, uživatelské jméno a ID chatu z vašeho profilu na Telegramu;',
            'telefonní číslo, které sami sdílíte tlačítkem nebo napíšete, obor a forma práce a země;',
            'pokud jste přišli z reklamy: značky kampaně (UTM), identifikátor kliknutí Meta a typ prohlížeče;',
            'vaše odpovědi na průzkumy a stisknutí tlačítek v botu.',
          ] },
          { h4: 'Přímá komunikace' },
          'Pokud nám napíšete na Telegram, WhatsApp, Viber nebo e-mail či zavoláte, vidíme vaše jméno nebo přezdívku, číslo nebo adresu a obsah zpráv.',
          { h4: 'Údaje o návštěvě webu' },
          { ul: [
            'anonymní statistiky zobrazení a rychlosti stránek (Vercel Web Analytics, Speed Insights);',
            'pouze s vaším souhlasem: kliknutí, posouvání a pohyb po stránce (Plerdy) a zobrazení stránek pro měření reklamy v Meta — na Facebooku a Instagramu (Meta Pixel);',
            'technické údaje, které prohlížeč odesílá automaticky: IP adresa, typ zařízení a prohlížeče, odkazující stránka.',
            'země zjištěná podle IP adresy — abychom zobrazili ceny v měně vaší země (ukládáme jen kód země v cookie hx-cc).',
          ] },
          'Podrobnosti o cookies najdete na stránce [Cookies](/cookies).',
        ],
      },
      {
        h: '3. Proč a na jakém právním základě',
        blocks: [
          { ul: [
            '**Odpověď na poptávku, ukázka platformy a příprava nabídky** — opatření před uzavřením smlouvy na vaši žádost (čl. 6 odst. 1 písm. b) GDPR).',
            '**Plnění smlouvy a podpora po spuštění** — plnění smlouvy (čl. 6 odst. 1 písm. b) GDPR).',
            '**Účetnictví a evidence**, pokud uzavřeme smlouvu — právní povinnost (čl. 6 odst. 1 písm. c) GDPR).',
            '**Zobrazení cen v měně vaší země** (země podle IP adresy) — náš oprávněný zájem zobrazovat správné ceny (čl. 6 odst. 1 písm. f) GDPR).',
            '**Anonymní statistiky návštěvnosti a rychlosti webu** — náš oprávněný zájem web zlepšovat (čl. 6 odst. 1 písm. f) GDPR). Vercel Web Analytics nepoužívá cookies.',
            '**Zaslání průvodce a užitečných zpráv na Telegramu a měření reklamy, která vás do bota přivedla** — váš souhlas (čl. 6 odst. 1 písm. a) GDPR). Zprávy lze vypnout v menu bota, souhlas odvolat e-mailem na {email}.',
            '**Analýza chování na stránkách (Plerdy) a měření reklamy (Meta Pixel)** — váš souhlas (čl. 6 odst. 1 písm. a) GDPR). Tyto nástroje se zapnou až poté, co v liště kliknete na „Souhlasím“. Souhlas můžete kdykoli odvolat.',
          ] },
          'Neprovádíme vůči vám automatizované rozhodování ani k němu nevytváříme profily.',
        ],
      },
      {
        h: '4. Komu údaje předáváme',
        blocks: [
          'Údaje neprodáváme. Zpracovávají je pouze služby, bez kterých web a komunikace s vámi nefungují:',
          { ul: [
            '**Vercel Inc.** (USA) — hosting webu, Web Analytics a Speed Insights;',
            '**Supabase Inc.** (USA) — databáze, kde se ukládají poptávky;',
            '**Google LLC** (USA) — Google Sheets, kam se poptávky kopírují pro další práci;',
            '**Telegram** — provoz našeho bota a oznámení o nové poptávce, které dostáváme my;',
            '**Plerdy** — analýza kliknutí a posouvání (s vaším souhlasem);',
            '**Meta Platforms Ireland Ltd.** — Meta Pixel a Conversions API pro měření reklamy (s vaším souhlasem); telefonní číslo či e-mail předáváme pouze v hashované podobě;',
            '**Stripe Payments Europe, Ltd.** (Irsko) — platby kartou za předplatné CRM; údaje o kartě nevidíme ani neukládáme;',
            'komunikační aplikace a e-mailová služba, přes které jste se nás sami rozhodli kontaktovat.',
          ] },
          'Některé z těchto společností zpracovávají údaje mimo Evropský hospodářský prostor, mimo jiné v USA. Předání probíhá na základě rozhodnutí Evropské komise o odpovídající ochraně (EU-US Data Privacy Framework) nebo standardních smluvních doložek schválených Komisí. Údaje můžeme předat i orgánům veřejné moci, pokud to vyžaduje zákon.',
        ],
      },
      {
        h: '5. Jak dlouho údaje uchováváme',
        blocks: [
          { ul: [
            'poptávky a komunikace, pokud nedojde k uzavření smlouvy — až 2 roky od posledního kontaktu;',
            'údaje zákazníků — po dobu trvání smlouvy a 3 roky po jejím skončení; účetní doklady — po dobu stanovenou českými předpisy (obvykle až 10 let);',
            'značky kliknutí z reklamy a nedokončené registrace v botu — do 30 dnů, poté zůstává jen anonymní statistika;',
            'statistiky a cookies — po dobu uvedenou na stránce [Cookies](/cookies).',
          ] },
          'O dřívější smazání poptávky můžete požádat na {email}.',
        ],
      },
      {
        h: '6. Vaše práva',
        blocks: [
          'Podle GDPR máte právo:',
          { ul: [
            'zjistit, jaké vaše údaje zpracováváme, a získat jejich kopii;',
            'požadovat opravu nebo výmaz údajů či omezení zpracování;',
            'vznést námitku proti zpracování na základě oprávněného zájmu;',
            'získat údaje v běžném strojově čitelném formátu (přenositelnost);',
            'kdykoli odvolat souhlas — to nemá vliv na zpracování provedené před odvoláním;',
            'podat stížnost u dozorového úřadu — Úřad pro ochranu osobních údajů (ÚOOÚ), Pplk. Sochora 27, 170 00 Praha 7, [uoou.gov.cz](https://uoou.gov.cz), nebo u úřadu ve své zemi EU.',
          ] },
          'Svá práva můžete uplatnit na {email}. Odpovíme do jednoho měsíce.',
        ],
      },
      {
        h: '7. Musíte údaje poskytnout?',
        blocks: ['Ne. Bez jména, telefonu a e-mailu však na poptávku nemůžeme odpovědět. Další pole formuláře jsou nepovinná.'],
      },
      {
        h: '8. Změny zásad',
        blocks: ['Zásady aktualizujeme, když se změní služby nebo způsob zpracování údajů. Aktuální verze a datum účinnosti jsou vždy na této stránce.'],
      },
    ],
  },

  cookies: {
    meta: {
      title: 'Cookies',
      description: 'Jaké cookies a podobné technologie web hirnix.studio používá: statistiky, analýza chování, měření reklamy, doba uložení a správa souhlasu.',
    },
    h1: 'Cookies',
    effective: 'Platné od 29. listopadu 2026 · Verze 2.0',
    sections: [
      {
        h: 'Co jsou cookies',
        blocks: ['Cookies jsou malé soubory, které web ukládá do vašeho prohlížeče. Podobně funguje localStorage. Níže je vše, co web hirnix.studio ukládá do prohlížeče nebo zapíná během návštěvy.'],
      },
      {
        h: 'Co používáme',
        blocks: [
          { ul: [
            '**Nezbytné** — potřebné pro funkce, které sami používáte, včetně zapamatování vaší volby ohledně cookies. Nevyžadují souhlas.',
            '**Statistiky** — anonymní počty bez cookies (Vercel). Na základě našeho oprávněného zájmu.',
            '**Analýza chování a reklama** — Plerdy a Meta Pixel. Zapnou se až po vašem souhlasu v liště.',
          ] },
          { table: true },
        ],
      },
      {
        h: 'Jak cookies spravovat',
        blocks: [
          'Svou volbu můžete kdykoli změnit přes odkaz „Nastavení cookies“ v patičce každé stránky. Uložené cookies můžete také smazat nebo zablokovat v nastavení prohlížeče — web funguje i bez nich. S dotazy ke cookies pište na {email}.',
          { ul: [
            '[Google Chrome](https://support.google.com/chrome/answer/95647?hl=cs)',
            '[Mozilla Firefox](https://support.mozilla.org/cs/kb/cookies-informace-ktere-o-vas-weby-uchovavaji)',
            '[Safari](https://support.apple.com/cs-cz/guide/safari/sfri11471/mac)',
          ] },
          'Reklamu od Meta můžete spravovat také v [nastavení reklam na Facebooku](https://www.facebook.com/adpreferences).',
        ],
      },
      {
        h: 'Další informace',
        blocks: ['Kdo jsme, komu údaje předáváme a jaká máte práva — viz [Zásady ochrany osobních údajů](/privacy).'],
      },
    ],
    table: {
      headers: ['Kategorie', 'Název', 'Služba', 'Doba', 'Účel'],
      rows: [
        ['Nezbytné', 'hx-consent (localStorage)', 'Hirnix', 'dokud volbu nezměníte nebo nevymažete data prohlížeče', 'Pamatuje si, zda jste souhlasili s analytickými a reklamními cookies.'],
        ['Nezbytné', 'hx-lang-hint (localStorage)', 'Hirnix', 'dokud nevymažete data prohlížeče', 'Pamatuje si, že jste zavřeli nabídku jiné jazykové verze nebo si jazyk vybrali sami.'],
        ['Nezbytné', 'hx-cc', 'Hirnix', '1 den', 'Kód země zjištěný podle IP adresy, abychom zobrazili ceny ve vaší měně.'],
        ['Nezbytné', 'hx-try', 'Hirnix', '1 den', 'Když otevřete formulář zkušebního období z našeho telegramového bota: předvyplní údaje, které jste botovi už dali.'],
        ['Statistiky', '— (bez cookies)', 'Vercel Web Analytics', 'neukládá se v prohlížeči', 'Anonymně počítá zobrazení stránek. Návštěvníka rozpozná jen v rámci jednoho dne podle hashe, bez cookies.'],
        ['Statistiky', '— (bez cookies)', 'Vercel Speed Insights', 'neukládá se v prohlížeči', 'Měří rychlost načítání stránek.'],
        ['Analýza chování', 'cookies a localStorage Plerdy', 'Plerdy', 'podle pravidel Plerdy, až 1 rok', 'Zaznamenává kliknutí, posouvání a pohyb po stránce, abychom viděli, co je na webu nejasné. Pouze se souhlasem.'],
        ['Reklama', '_fbp', 'Meta (hirnix.studio)', '90 dní', 'Meta Pixel: propojuje zobrazení stránek s reklamami na Facebooku a Instagramu, abychom viděli jejich výsledky. Pouze se souhlasem.'],
        ['Reklama', 'fr', 'Meta (facebook.com)', '90 dní', 'Nastavuje Meta, pokud jste v tomto prohlížeči přihlášeni k Facebooku nebo Instagramu; slouží k reklamě. Pouze se souhlasem.'],
      ],
    },
  },

  consent: {
    title: 'Tento web používá cookies',
    text: 'Cookies používáme k analýze návštěvnosti webu a měření účinnosti reklamy.',
    policyLink: 'Více informací',
    accept: 'Souhlasím',
    reject: 'Odmítnout',
    settings: 'Nastavení cookies',
  },
};
