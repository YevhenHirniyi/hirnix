import { LEGAL } from '@/config/legal';
import type { LegalCopy } from './types';

/** Translation of ./uk.ts (v2.0, 2026-11-29) — keep in sync. */

const provider = `**${LEGAL.name}**, osoba prowadząca jednoosobową działalność gospodarczą w Czechach (${LEGAL.form})
IČO (czeski numer identyfikacyjny) ${LEGAL.ico}
${LEGAL.street}, ${LEGAL.postalCode} ${LEGAL.city}, Czechy
Wpisany do czeskiego rejestru przedsiębiorców (${LEGAL.register})
E-mail: {email} · Telefon: {phone}`;

export const plLegal: LegalCopy = {
  privacy: {
    meta: {
      title: 'Polityka prywatności',
      description: 'Jak Hirnix przetwarza dane osobowe odwiedzających hirnix.studio: kto jest administratorem, co zbieramy, w jakim celu, komu przekazujemy dane i jakie masz prawa.',
    },
    h1: 'Polityka prywatności',
    effective: 'Obowiązuje od 26 grudnia 2026 r. · Wersja 2.1',
    sections: [
      {
        h: '1. Kto odpowiada za Twoje dane',
        blocks: [
          'Niniejsza polityka dotyczy strony **hirnix.studio** i wszystkich jej wersji językowych. Administratorem danych osobowych jest dostawca usługi Hirnix:',
          provider,
          'Dalej „my”. Nie wyznaczyliśmy inspektora ochrony danych (IOD), ponieważ prawo tego od nas nie wymaga. We wszystkich sprawach dotyczących danych pisz na {email}.',
          'Polityka nie dotyczy danych, które nasi klienci prowadzą w CRM Hirnix (rezerwacje, bazy klientów itp.). Dla tych danych administratorem jest sam klient, a my przetwarzamy je w jego imieniu na podstawie umowy.',
        ],
      },
      {
        h: '2. Jakie dane przetwarzamy',
        blocks: [
          { h4: 'Zgłoszenie przez formularz na stronie' },
          { ul: [
            'imię, telefon i e-mail;',
            'opcjonalnie: sposób pracy, nazwa firmy, link do strony lub Instagrama, komentarz;',
            'dane zgłoszenia: strona i przycisk, z których je wysłano, język strony oraz oznaczenia kampanii (UTM), jeśli trafiłeś do nas z linku reklamowego.',
          ] },
          { h4: 'Rejestracja w naszym bocie na Telegramie' },
          { ul: [
            'imię, nazwa użytkownika i identyfikator czatu z Twojego profilu na Telegramie;',
            'numer telefonu, który sam(a) udostępniasz przyciskiem lub wpisujesz, branża, forma pracy i kraj;',
            'jeśli trafiłeś(-aś) do nas z reklamy: znaczniki kampanii (UTM), identyfikator kliknięcia Meta i typ przeglądarki;',
            'Twoje odpowiedzi na ankiety i kliknięcia przycisków w bocie.',
          ] },
          { h4: 'Bezpośrednia korespondencja' },
          'Jeśli piszesz do nas na Telegramie, WhatsAppie, Viberze lub e-mailem albo dzwonisz, widzimy Twoje imię lub nazwę użytkownika, numer lub adres i treść wiadomości.',
          { h4: 'Dane o odwiedzinach strony' },
          { ul: [
            'anonimowe statystyki wyświetleń i szybkości stron (Vercel Web Analytics, Speed Insights);',
            'tylko za Twoją zgodą: kliknięcia, przewijanie i ruch na stronie (Plerdy) oraz wyświetlenia stron do pomiaru reklam Meta na Facebooku i Instagramie (Meta Pixel);',
            'dane techniczne, które przeglądarka wysyła automatycznie: adres IP, typ urządzenia i przeglądarki, strona odsyłająca.',
            'kraj ustalony na podstawie adresu IP — aby pokazać ceny w walucie Twojego kraju (zapisujemy tylko kod kraju w cookie hx-cc).',
          ] },
          'Szczegóły dotyczące cookies znajdziesz na stronie [Cookies](/cookies).',
        ],
      },
      {
        h: '3. W jakim celu i na jakiej podstawie',
        blocks: [
          { ul: [
            '**Odpowiedź na zgłoszenie, pokazanie platformy i przygotowanie oferty** — działania przed zawarciem umowy na Twoje żądanie (art. 6 ust. 1 lit. b RODO).',
            '**Wykonanie umowy i wsparcie po wdrożeniu** — wykonanie umowy (art. 6 ust. 1 lit. b RODO).',
            '**Księgowość i ewidencja**, jeśli zawrzemy umowę — obowiązek prawny (art. 6 ust. 1 lit. c RODO).',
            '**Pokazywanie cen w walucie Twojego kraju** (kraj na podstawie adresu IP) — nasz prawnie uzasadniony interes w pokazywaniu właściwych cen (art. 6 ust. 1 lit. f RODO).',
            '**Anonimowe statystyki odwiedzin i szybkości strony** — nasz prawnie uzasadniony interes w ulepszaniu strony (art. 6 ust. 1 lit. f RODO). Vercel Web Analytics nie używa cookies.',
            '**Wysłanie poradnika i przydatnych wiadomości na Telegramie oraz pomiar reklamy, z której trafiłeś(-aś) do bota** — Twoja zgoda (art. 6 ust. 1 lit. a RODO). Wiadomości można wyłączyć w menu bota, a zgodę wycofać, pisząc na {email}.',
            '**Analiza zachowań na stronie (Plerdy) i pomiar reklam (Meta Pixel)** — Twoja zgoda (art. 6 ust. 1 lit. a RODO). Te narzędzia włączają się dopiero po kliknięciu „Akceptuję” w banerze. Zgodę możesz wycofać w każdej chwili.',
          ] },
          'Nie podejmujemy wobec Ciebie zautomatyzowanych decyzji i nie tworzymy w tym celu profili.',
        ],
      },
      {
        h: '4. Komu przekazujemy dane',
        blocks: [
          'Nie sprzedajemy danych. Przetwarzają je tylko usługi, bez których strona i kontakt z Tobą nie działają:',
          { ul: [
            '**Vercel Inc.** (USA) — hosting strony, Web Analytics i Speed Insights;',
            '**Supabase Inc.** (USA) — baza danych, w której przechowywane są zgłoszenia;',
            '**Google LLC** (USA) — Google Sheets, do którego kopiowane są zgłoszenia do dalszej pracy;',
            '**Telegram** — działanie naszego bota i powiadomienie o nowym zgłoszeniu, które otrzymujemy my;',
            '**Plerdy** — analiza kliknięć i przewijania (za Twoją zgodą);',
            '**Meta Platforms Ireland Ltd.** — Meta Pixel i Conversions API do pomiaru reklam (za Twoją zgodą); numer telefonu lub e-mail przekazujemy wyłącznie w postaci zahaszowanej;',
            '**Stripe Payments Europe, Ltd.** (Irlandia) — płatności kartą za subskrypcję CRM; danych karty nie widzimy ani nie przechowujemy;',
            'komunikatory i usługa e-mail, przez które sam zdecydowałeś się z nami skontaktować.',
          ] },
          'Część tych firm przetwarza dane poza Europejskim Obszarem Gospodarczym, m.in. w USA. Przekazanie odbywa się na podstawie decyzji Komisji Europejskiej stwierdzającej odpowiedni stopień ochrony (EU-US Data Privacy Framework) lub standardowych klauzul umownych zatwierdzonych przez Komisję. Dane możemy też przekazać organom publicznym, jeśli wymaga tego prawo.',
        ],
      },
      {
        h: '5. Jak długo przechowujemy dane',
        blocks: [
          { ul: [
            'zgłoszenia i korespondencja, jeśli nie dojdzie do zawarcia umowy — do 2 lat od ostatniego kontaktu;',
            'dane klientów — przez czas trwania umowy i 3 lata po jej zakończeniu; dokumenty księgowe — tak długo, jak wymaga prawo czeskie (zwykle do 10 lat);',
            'znaczniki kliknięć z reklam i niedokończone rejestracje w bocie — do 30 dni, potem zostają tylko anonimowe statystyki;',
            'statystyki i cookies — przez okresy podane na stronie [Cookies](/cookies).',
          ] },
          'O wcześniejsze usunięcie zgłoszenia możesz poprosić, pisząc na {email}.',
        ],
      },
      {
        h: '6. Twoje prawa',
        blocks: [
          'Zgodnie z RODO masz prawo:',
          { ul: [
            'dowiedzieć się, jakie Twoje dane przetwarzamy, i otrzymać ich kopię;',
            'żądać sprostowania lub usunięcia danych albo ograniczenia przetwarzania;',
            'wnieść sprzeciw wobec przetwarzania opartego na prawnie uzasadnionym interesie;',
            'otrzymać dane w powszechnym formacie nadającym się do odczytu maszynowego (przenoszenie);',
            'w każdej chwili wycofać zgodę — nie wpływa to na przetwarzanie dokonane przed jej wycofaniem;',
            'wnieść skargę do organu nadzorczego — czeskiego Úřad pro ochranu osobních údajů (ÚOOÚ), Pplk. Sochora 27, 170 00 Praha 7, [uoou.gov.cz](https://uoou.gov.cz), lub do organu w swoim kraju UE, w Polsce — Prezesa Urzędu Ochrony Danych Osobowych ([uodo.gov.pl](https://uodo.gov.pl)).',
          ] },
          'Aby skorzystać ze swoich praw, napisz na {email}. Odpowiemy w ciągu miesiąca.',
        ],
      },
      {
        h: '7. Czy podanie danych jest obowiązkowe',
        blocks: ['Nie. Ale bez imienia, telefonu i e-maila nie będziemy mogli odpowiedzieć na zgłoszenie. Dodatkowe pola formularza są opcjonalne.'],
      },
      {
        h: '8. Zmiany polityki',
        blocks: ['Aktualizujemy tę politykę, gdy zmieniają się usługi lub sposoby przetwarzania danych. Aktualna wersja i data jej obowiązywania są zawsze na tej stronie.'],
      },
    ],
  },

  cookies: {
    meta: {
      title: 'Cookies',
      description: 'Jakich cookies i podobnych technologii używa strona hirnix.studio: statystyki, analiza zachowań, pomiar reklam, okresy przechowywania i zarządzanie zgodą.',
    },
    h1: 'Cookies',
    effective: 'Obowiązuje od 29 listopada 2026 r. · Wersja 2.0',
    sections: [
      {
        h: 'Czym są cookies',
        blocks: ['Cookies to małe pliki, które strona zapisuje w Twojej przeglądarce. Podobnie działa localStorage. Poniżej jest wszystko, co hirnix.studio zapisuje w przeglądarce lub włącza podczas wizyty.'],
      },
      {
        h: 'Czego używamy',
        blocks: [
          { ul: [
            '**Niezbędne** — potrzebne do działania funkcji, z których sam korzystasz, w tym do zapamiętania Twojego wyboru dotyczącego cookies. Nie wymagają zgody.',
            '**Statystyki** — anonimowe zliczenia bez cookies (Vercel). Na podstawie naszego prawnie uzasadnionego interesu.',
            '**Analiza zachowań i reklama** — Plerdy i Meta Pixel. Włączają się dopiero po wyrażeniu zgody w banerze.',
          ] },
          { table: true },
        ],
      },
      {
        h: 'Jak zarządzać cookies',
        blocks: [
          'Swój wybór możesz zmienić w każdej chwili przez link „Ustawienia cookies” w stopce każdej strony. Możesz też usunąć zapisane cookies lub zablokować je w ustawieniach przeglądarki — strona działa także bez nich. W sprawie cookies pisz na {email}.',
          { ul: [
            '[Google Chrome](https://support.google.com/chrome/answer/95647?hl=pl)',
            '[Mozilla Firefox](https://support.mozilla.org/pl/kb/ciasteczka-informacje-przechowywane-przez-strony)',
            '[Safari](https://support.apple.com/pl-pl/guide/safari/sfri11471/mac)',
          ] },
          'Reklamami Meta możesz też zarządzać w [ustawieniach reklam na Facebooku](https://www.facebook.com/adpreferences).',
        ],
      },
      {
        h: 'Więcej informacji',
        blocks: ['Kim jesteśmy, komu przekazujemy dane i jakie masz prawa — w [Polityce prywatności](/privacy).'],
      },
    ],
    table: {
      headers: ['Kategoria', 'Nazwa', 'Usługa', 'Okres', 'Cel'],
      rows: [
        ['Niezbędne', 'hx-consent (localStorage)', 'Hirnix', 'do zmiany wyboru lub wyczyszczenia danych przeglądarki', 'Zapamiętuje, czy zgodziłeś się na cookies analityczne i reklamowe.'],
        ['Niezbędne', 'hx-lang-hint (localStorage)', 'Hirnix', 'do wyczyszczenia danych przeglądarki', 'Zapamiętuje, że zamknąłeś podpowiedź o innej wersji językowej lub sam wybrałeś język.'],
        ['Niezbędne', 'hx-cc', 'Hirnix', '1 dzień', 'Kod kraju ustalony na podstawie adresu IP, aby pokazać ceny w Twojej walucie.'],
        ['Niezbędne', 'hx-try', 'Hirnix', '1 dzień', 'Gdy otwierasz formularz okresu próbnego z naszego bota na Telegramie: uzupełnia dane podane już botowi.'],
        ['Statystyki', '— (bez cookies)', 'Vercel Web Analytics', 'nie jest zapisywane w przeglądarce', 'Anonimowo liczy wyświetlenia stron. Rozpoznaje odwiedzającego tylko w obrębie jednego dnia na podstawie skrótu (hash), bez cookies.'],
        ['Statystyki', '— (bez cookies)', 'Vercel Speed Insights', 'nie jest zapisywane w przeglądarce', 'Mierzy szybkość ładowania stron.'],
        ['Analiza zachowań', 'cookies i localStorage Plerdy', 'Plerdy', 'według zasad Plerdy, do 1 roku', 'Rejestruje kliknięcia, przewijanie i ruch na stronie, abyśmy widzieli, co jest niejasne. Tylko za zgodą.'],
        ['Reklama', '_fbp', 'Meta (hirnix.studio)', '90 dni', 'Meta Pixel: łączy wyświetlenia stron z reklamami na Facebooku i Instagramie, abyśmy widzieli ich wyniki. Tylko za zgodą.'],
        ['Reklama', 'fr', 'Meta (facebook.com)', '90 dni', 'Ustawiane przez Meta, jeśli jesteś zalogowany do Facebooka lub Instagrama w tej przeglądarce; służy do reklam. Tylko za zgodą.'],
      ],
    },
  },

  consent: {
    title: 'Ta strona używa cookies',
    text: 'Używamy cookies do analizy ruchu na stronie i pomiaru skuteczności reklam.',
    policyLink: 'Więcej',
    accept: 'Akceptuję',
    reject: 'Odrzuć',
    settings: 'Ustawienia cookies',
  },
};
