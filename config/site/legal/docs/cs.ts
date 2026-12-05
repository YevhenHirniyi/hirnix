import { LEGAL } from '@/config/legal';
import type { LegalDocs } from '../types';

/** Translation of ./uk.ts (v1.0, 2026-12-05) — keep in sync. */

const provider = `**${LEGAL.name}**, fyzická osoba podnikající (${LEGAL.form})
IČO ${LEGAL.ico}
${LEGAL.street}, ${LEGAL.postalCode} ${LEGAL.city}, Česká republika
E-mail: {email} · Telefon: {phone}`;

export const csDocs: LegalDocs = {
  gdpr: {
    meta: {
      title: 'GDPR: vaše práva',
      description: 'Jak Hirnix dodržuje GDPR: kdo je správce údajů, jaká máte práva, jak je uplatnit a kam podat stížnost.',
    },
    h1: 'GDPR: vaše práva a ochrana údajů',
    effective: 'Platné od 5. prosince 2026 · Verze 1.0',
    sections: [
      {
        h: 'Stručně',
        blocks: [
          'Shromažďujeme jen údaje, které potřebujeme k odpovědi na vaši poptávku a ke zlepšování webu: jméno, telefon a e-mail z formuláře a anonymní statistiky návštěvnosti. Analýza chování a měření reklamy běží jen s vaším souhlasem. Údaje neprodáváme.',
          'Podrobnosti najdete v [Zásadách ochrany osobních údajů](/privacy) a na stránce [Cookies](/cookies).',
        ],
      },
      { h: 'Kdo je správcem údajů', blocks: [provider] },
      {
        h: 'Vaše práva',
        blocks: [
          { ul: [
            '**Přístup** — zjistit, jaké vaše údaje zpracováváme, a získat jejich kopii (čl. 15 GDPR).',
            '**Oprava** — opravit nepřesné nebo doplnit neúplné údaje (čl. 16).',
            '**Výmaz** — požadovat smazání údajů, pokud už pro jejich zpracování není důvod (čl. 17).',
            '**Omezení** — dočasně omezit zpracování, například během ověřování přesnosti (čl. 18).',
            '**Přenositelnost** — získat údaje ve strojově čitelném formátu (čl. 20).',
            '**Námitka** — vznést námitku proti zpracování na základě oprávněného zájmu (čl. 21).',
            '**Odvolání souhlasu** — kdykoli přes „Nastavení cookies“ v patičce stránky nebo e-mailem (čl. 7 odst. 3).',
          ] },
        ],
      },
      {
        h: 'Jak práva uplatnit',
        blocks: [
          'Napište na {email}, které právo chcete uplatnit a jaký kontakt jste s námi použili. Pokud si nebudeme jisti, že žádost posíláte vy, požádáme o ověření totožnosti.',
          'Je to zdarma. Odpovíme do jednoho měsíce; ve složitých případech lze lhůtu prodloužit o další dva měsíce — o tom vás budeme informovat.',
        ],
      },
      {
        h: 'Pokud jste klientem salonu, který používá Hirnix',
        blocks: [
          'Rezervace, kontakty a historii návštěv v CRM Hirnix vede salon nebo mistr — ten je správcem těchto údajů. Se svými právy se obracejte nejprve na něj. Pokud napíšete nám, předáme žádost salonu a pomůžeme ji vyřídit.',
        ],
      },
      {
        h: 'Bezpečnost',
        blocks: ['Web funguje pouze přes zabezpečené připojení (HTTPS). K poptávkám máme přístup jen my a služby, které údaje zpracovávají naším jménem, tak činí na základě smluv v souladu s GDPR.'],
      },
      {
        h: 'Stížnost',
        blocks: ['Pokud se domníváte, že porušujeme vaše práva, můžete podat stížnost u Úřadu pro ochranu osobních údajů (ÚOOÚ), Pplk. Sochora 27, 170 00 Praha 7, [uoou.gov.cz](https://uoou.gov.cz), nebo u dozorového úřadu ve své zemi EU. Budeme rádi, když nám nejdřív napíšete — pokusíme se vše napravit.'],
      },
    ],
  },

  terms: {
    meta: {
      title: 'Obchodní podmínky',
      description: 'Obchodní podmínky služby Hirnix pro beauty mistry a studia: zkušební období, tarify, platba a automatické prodlužování, zrušení, údaje a odpovědnost.',
    },
    h1: 'Obchodní podmínky Hirnix',
    effective: 'Platné od 5. prosince 2026 · Verze 1.0',
    sections: [
      {
        h: '1. Kdo službu poskytuje',
        blocks: [
          'Tyto podmínky upravují používání CRM systému Hirnix (dále „služba“), dostupného na adrese hirnix.biz. Poskytovatelem služby je:',
          provider,
          'Zapsán v živnostenském rejstříku. Dále jen „my“.',
        ],
      },
      {
        h: '2. Pro koho je služba určena',
        blocks: ['Služba je určena výhradně podnikatelům — mistrům a studiím, kteří ji využívají pro svou podnikatelskou činnost (dále „zákazník“). Registrací nebo uzavřením smlouvy zákazník potvrzuje, že jedná jako podnikatel. Ustanovení o ochraně spotřebitele se na tento vztah nepoužijí.'],
      },
      {
        h: '3. Uzavření smlouvy a zkušební období',
        blocks: [
          { ul: [
            'Smlouva je uzavřena okamžikem, kdy zákazníkovi zpřístupníme službu na základě jeho žádosti nebo písemné dohody.',
            'První 2 týdny používání jsou zdarma. Během zkušebního období může zákazník kdykoli přestat službu používat bez jakýchkoli plateb.',
            'Pro pokračování po zkušebním období si zákazník vybere tarif a období platby.',
          ] },
        ],
      },
      {
        h: '4. Tarify a ceny',
        blocks: [
          { ul: [
            '**Mistr** — pro jednoho specialistu. **Studio** — pro tým až 5 specialistů. Funkce obou tarifů jsou stejné.',
            'Platba měsíčně, na půl roku (sleva 10 %) nebo na rok (sleva 25 %).',
            'Aktuální ceny jsou uvedeny na stránce [Ceník](/conditions) v měně země zákazníka (CZK, PLN nebo EUR). Nejsme plátci DPH, ceny jsou tedy konečné.',
            'Ceny můžeme změnit s oznámením nejméně 30 dní předem. Nová cena platí od následujícího zúčtovacího období; již zaplacené období se nemění.',
          ] },
        ],
      },
      {
        h: '5. Platba a automatické prodlužování',
        blocks: [
          { ul: [
            'Platba probíhá platební kartou předem za zvolené období prostřednictvím platební služby Stripe (Stripe Payments Europe, Ltd., Irsko). Údaje o kartě zpracovává Stripe — my je nevidíme ani neukládáme.',
            'Předplatné se automaticky prodlužuje o stejné období a platba se strhává na začátku každého nového období, dokud je zákazník nezruší.',
            'Pokud platba neproběhne, budeme zákazníka informovat. Pokud ji nebude možné provést do 7 dní, může být přístup ke službě pozastaven do zaplacení; údaje zákazníka zůstávají zachovány.',
          ] },
        ],
      },
      {
        h: '6. Zrušení, změna tarifu a ukončení',
        blocks: [
          { ul: [
            'Zákazník může automatické prodlužování kdykoli zrušit e-mailem na {email}.',
            'Zrušení nabývá účinnosti na konci zaplaceného období: do té doby je služba plně k dispozici. Platba za nevyužitou část období se nevrací.',
            'Přechod na jiný tarif nebo období platí od následujícího zúčtovacího období, pokud se nedohodneme jinak.',
            'Po skončení smlouvy může zákazník ještě 30 dní požádat o export svých údajů. Poté se údaje smažou, s výjimkou těch, které musíme uchovávat ze zákona.',
          ] },
        ],
      },
      {
        h: '7. Povinnosti zákazníka',
        blocks: [
          { ul: [
            'Používat službu v souladu se zákonem a s těmito podmínkami.',
            'Chránit přihlašovací údaje a odpovídat za činnost provedenou z jeho účtu a z účtů jeho specialistů.',
            'Nepokoušet se obcházet omezení tarifu, získat přístup k cizím údajům nebo narušit provoz služby.',
            'Mít právní základ pro zpracování údajů svých klientů, které do služby vkládá, a informovat je o tomto zpracování.',
          ] },
        ],
      },
      {
        h: '8. Údaje zákazníka a GDPR',
        blocks: [
          'Údaje, které zákazník do služby vkládá (rezervace, klienti, služby, specialisté), patří zákazníkovi. U osobních údajů jeho klientů je zákazník správcem a my zpracovatelem (čl. 28 GDPR). Proto:',
          { ul: [
            'zpracováváme tyto údaje pouze za účelem poskytování služby a podle pokynů zákazníka;',
            'zachováváme mlčenlivost a přijímáme vhodná technická a organizační bezpečnostní opatření;',
            'využíváme jen prověřené dílčí zpracovatele (hosting, databáze, doručování zpráv) vázané smlouvami v souladu s GDPR; aktuální seznam poskytneme na vyžádání;',
            'pomáháme zákazníkovi vyřizovat žádosti jeho klientů o uplatnění práv a bez zbytečného odkladu hlásíme porušení zabezpečení osobních údajů;',
            'po skončení smlouvy údaje vrátíme nebo smažeme, jak je uvedeno v bodě 6.',
          ] },
          'Jak zpracováváme údaje návštěvníků webu, popisují [Zásady ochrany osobních údajů](/privacy) a stránka [GDPR](/gdpr).',
        ],
      },
      {
        h: '9. Dostupnost a podpora',
        blocks: [
          { ul: [
            'Usilujeme o nepřetržitý provoz služby, ale nezaručujeme provoz bez výpadků. Plánovanou údržbu se snažíme provádět mimo pracovní dobu.',
            'Službu rozvíjíme a můžeme měnit nebo vylepšovat její funkce, aniž bychom podstatně omezili hlavní funkce zaplaceného tarifu.',
            'Podpora je k dispozici přes Telegram, WhatsApp, Viber a e-mail.',
          ] },
        ],
      },
      {
        h: '10. Odpovědnost',
        blocks: [
          { ul: [
            'Neodpovídáme za ušlý zisk, ztrátu klientů ani jinou nepřímou škodu.',
            'Naše celková odpovědnost je omezena částkou, kterou nám zákazník zaplatil za posledních 12 měsíců.',
            'Tato omezení se nevztahují na škodu způsobenou úmyslně nebo z hrubé nedbalosti ani na jiné případy, kdy zákon omezení odpovědnosti nepřipouští.',
          ] },
        ],
      },
      {
        h: '11. Práva ke službě',
        blocks: ['Služba, její software, design a značka Hirnix patří nám. Po dobu trvání smlouvy získává zákazník nevýhradní právo službu užívat v rozsahu zvoleného tarifu.'],
      },
      {
        h: '12. Pozastavení a ukončení z naší strany',
        blocks: ['Přístup můžeme pozastavit nebo smlouvu ukončit, pokud zákazník podstatně porušuje tyto podmínky nebo zákon a porušení neodstraní ani po našem upozornění. Při vážném ohrožení bezpečnosti služby nebo jiných zákazníků můžeme přístup pozastavit okamžitě.'],
      },
      {
        h: '13. Změny podmínek',
        blocks: ['Tyto podmínky můžeme změnit s oznámením e-mailem nejméně 30 dní předem. Pokud zákazník se změnami nesouhlasí, může předplatné zrušit před jejich účinností; pokračování v používání po tomto datu znamená souhlas s novými podmínkami.'],
      },
      {
        h: '14. Rozhodné právo a spory',
        blocks: [
          'Tyto podmínky a smlouva se řídí právem České republiky, zejména občanským zákoníkem (zákon č. 89/2012 Sb.). Úmluva OSN o smlouvách o mezinárodní koupi zboží se nepoužije. Spory rozhodují příslušné soudy České republiky; vždy se nejprve snažíme dohodnout.',
          'S dotazy k těmto podmínkám pište na {email}.',
        ],
      },
    ],
  },
};
