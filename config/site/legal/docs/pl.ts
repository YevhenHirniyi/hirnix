import { LEGAL } from '@/config/legal';
import type { LegalDocs } from '../types';

/** Translation of ./uk.ts (v1.0, 2026-12-05) — keep in sync. */

const provider = `**${LEGAL.name}**, osoba prowadząca jednoosobową działalność gospodarczą w Czechach (${LEGAL.form})
IČO (czeski numer identyfikacyjny) ${LEGAL.ico}
${LEGAL.street}, ${LEGAL.postalCode} ${LEGAL.city}, Czechy
E-mail: {email} · Telefon: {phone}`;

export const plDocs: LegalDocs = {
  gdpr: {
    meta: {
      title: 'RODO: Twoje prawa',
      description: 'Jak Hirnix przestrzega RODO: kto jest administratorem danych, jakie masz prawa, jak z nich skorzystać i gdzie złożyć skargę.',
    },
    h1: 'RODO: Twoje prawa i ochrona danych',
    effective: 'Obowiązuje od 5 grudnia 2026 r. · Wersja 1.0',
    sections: [
      {
        h: 'W skrócie',
        blocks: [
          'Zbieramy tylko dane potrzebne, by odpowiedzieć na Twoje zgłoszenie i ulepszać stronę: imię, telefon i e-mail z formularza oraz anonimowe statystyki odwiedzin. Analiza zachowań i pomiar reklam działają tylko za Twoją zgodą. Nie sprzedajemy danych.',
          'Szczegóły znajdziesz w [Polityce prywatności](/privacy) i na stronie [Cookies](/cookies).',
        ],
      },
      { h: 'Kto jest administratorem danych', blocks: [provider] },
      {
        h: 'Twoje prawa',
        blocks: [
          { ul: [
            '**Dostęp** — dowiedzieć się, jakie Twoje dane przetwarzamy, i otrzymać ich kopię (art. 15 RODO).',
            '**Sprostowanie** — poprawić nieprawidłowe lub uzupełnić niepełne dane (art. 16).',
            '**Usunięcie** — żądać usunięcia danych, gdy nie ma już podstaw do ich przetwarzania (art. 17).',
            '**Ograniczenie** — czasowo ograniczyć przetwarzanie, np. na czas sprawdzania poprawności danych (art. 18).',
            '**Przenoszenie** — otrzymać dane w formacie nadającym się do odczytu maszynowego (art. 20).',
            '**Sprzeciw** — wnieść sprzeciw wobec przetwarzania opartego na prawnie uzasadnionym interesie (art. 21).',
            '**Wycofanie zgody** — w każdej chwili przez „Ustawienia cookies” w stopce strony lub e-mailem (art. 7 ust. 3).',
          ] },
        ],
      },
      {
        h: 'Jak skorzystać z praw',
        blocks: [
          'Napisz na {email}, z którego prawa chcesz skorzystać i jakiego kontaktu użyłeś w kontakcie z nami. Jeśli będziemy mieć wątpliwości, czy żądanie pochodzi od Ciebie, poprosimy o potwierdzenie tożsamości.',
          'To bezpłatne. Odpowiemy w ciągu miesiąca; w skomplikowanych sprawach termin można przedłużyć o kolejne dwa miesiące — wtedy Cię o tym poinformujemy.',
        ],
      },
      {
        h: 'Jeśli jesteś klientem salonu, który korzysta z Hirnix',
        blocks: ['Rezerwacje, dane kontaktowe i historię wizyt w CRM Hirnix prowadzi salon lub specjalista — to on jest administratorem tych danych. W sprawie swoich praw zwróć się najpierw do niego. Jeśli napiszesz do nas, przekażemy żądanie salonowi i pomożemy je zrealizować.'],
      },
      {
        h: 'Bezpieczeństwo',
        blocks: ['Strona działa wyłącznie przez bezpieczne połączenie (HTTPS). Dostęp do zgłoszeń mamy tylko my, a usługi przetwarzające dane w naszym imieniu robią to na podstawie umów zgodnych z RODO.'],
      },
      {
        h: 'Skarga',
        blocks: ['Jeśli uważasz, że naruszamy Twoje prawa, możesz złożyć skargę do czeskiego Úřad pro ochranu osobních údajů (ÚOOÚ), Pplk. Sochora 27, 170 00 Praha 7, [uoou.gov.cz](https://uoou.gov.cz), lub do organu nadzorczego w swoim kraju UE — w Polsce do Prezesa Urzędu Ochrony Danych Osobowych ([uodo.gov.pl](https://uodo.gov.pl)). Będziemy wdzięczni, jeśli najpierw napiszesz do nas — spróbujemy wszystko naprawić.'],
      },
    ],
  },

  terms: {
    meta: {
      title: 'Regulamin',
      description: 'Regulamin usługi Hirnix dla specjalistów beauty i salonów: okres próbny, plany, płatność i automatyczne odnawianie, rezygnacja, dane i odpowiedzialność.',
    },
    h1: 'Regulamin Hirnix',
    effective: 'Obowiązuje od 5 grudnia 2026 r. · Wersja 1.0',
    sections: [
      {
        h: '1. Kto świadczy usługę',
        blocks: [
          'Niniejszy regulamin określa zasady korzystania z systemu CRM Hirnix (dalej „usługa”), dostępnego pod adresem hirnix.biz. Dostawcą usługi jest:',
          provider,
          'Wpisany do czeskiego rejestru przedsiębiorców (Živnostenský rejstřík). Dalej „my”.',
        ],
      },
      {
        h: '2. Dla kogo jest usługa',
        blocks: ['Usługa jest przeznaczona wyłącznie dla przedsiębiorców — specjalistów i salonów, którzy korzystają z niej w ramach działalności gospodarczej (dalej „klient”). Rejestrując się lub zawierając z nami umowę, klient potwierdza, że działa jako przedsiębiorca. Przepisy o ochronie konsumentów nie mają zastosowania do tej relacji.'],
      },
      {
        h: '3. Zawarcie umowy i okres próbny',
        blocks: [
          { ul: [
            'Umowa zostaje zawarta z chwilą udostępnienia klientowi usługi na podstawie jego zgłoszenia lub pisemnego uzgodnienia.',
            'Pierwsze 2 tygodnie korzystania są bezpłatne. W okresie próbnym klient może w każdej chwili zrezygnować bez żadnych opłat.',
            'Aby korzystać z usługi po okresie próbnym, klient wybiera plan i okres płatności.',
          ] },
        ],
      },
      {
        h: '4. Plany i ceny',
        blocks: [
          { ul: [
            '**Specjalista** — dla jednej osoby. **Salon** — dla zespołu do 5 specjalistów. Funkcje obu planów są takie same.',
            'Płatność co miesiąc, za pół roku (zniżka 10%) lub za rok (zniżka 25%).',
            'Aktualne ceny podano na stronie [Cennik](/conditions) w walucie kraju klienta (CZK, PLN lub EUR). Nie jesteśmy płatnikiem VAT, więc ceny są końcowe.',
            'Możemy zmienić ceny, powiadamiając klienta co najmniej 30 dni wcześniej. Nowa cena obowiązuje od kolejnego okresu rozliczeniowego; już opłacony okres się nie zmienia.',
          ] },
        ],
      },
      {
        h: '5. Płatność i automatyczne odnawianie',
        blocks: [
          { ul: [
            'Płatność odbywa się kartą płatniczą z góry za wybrany okres za pośrednictwem operatora płatności Stripe (Stripe Payments Europe, Ltd., Irlandia). Dane karty przetwarza Stripe — my ich nie widzimy ani nie przechowujemy.',
            'Subskrypcja odnawia się automatycznie na taki sam okres, a opłata jest pobierana na początku każdego nowego okresu, dopóki klient z niej nie zrezygnuje.',
            'Jeśli płatność się nie powiedzie, powiadomimy klienta. Jeśli nie uda się jej zrealizować w ciągu 7 dni, dostęp do usługi może zostać zawieszony do czasu zapłaty; dane klienta są zachowywane.',
          ] },
        ],
      },
      {
        h: '6. Rezygnacja, zmiana planu i zakończenie',
        blocks: [
          { ul: [
            'Klient może w każdej chwili zrezygnować z automatycznego odnawiania, pisząc do nas na {email}.',
            'Rezygnacja staje się skuteczna z końcem opłaconego okresu: do tego czasu usługa jest w pełni dostępna. Opłata za niewykorzystaną część okresu nie podlega zwrotowi.',
            'Zmiana planu lub okresu obowiązuje od kolejnego okresu rozliczeniowego, chyba że uzgodnimy inaczej.',
            'Po zakończeniu umowy klient może przez 30 dni poprosić o eksport swoich danych. Następnie dane są usuwane, z wyjątkiem tych, które musimy przechowywać zgodnie z prawem.',
          ] },
        ],
      },
      {
        h: '7. Obowiązki klienta',
        blocks: [
          { ul: [
            'Korzystać z usługi zgodnie z prawem i niniejszym regulaminem.',
            'Chronić dane logowania i odpowiadać za działania wykonane z jego konta oraz kont jego specjalistów.',
            'Nie próbować obchodzić ograniczeń planu, uzyskiwać dostępu do cudzych danych ani zakłócać działania usługi.',
            'Mieć podstawę prawną do przetwarzania danych swoich klientów, które wprowadza do usługi, i informować ich o tym przetwarzaniu.',
          ] },
        ],
      },
      {
        h: '8. Dane klienta i RODO',
        blocks: [
          'Dane, które klient wprowadza do usługi (rezerwacje, klienci, usługi, specjaliści), należą do klienta. W odniesieniu do danych osobowych jego klientów klient jest administratorem, a my podmiotem przetwarzającym (art. 28 RODO). Dlatego:',
          { ul: [
            'przetwarzamy te dane wyłącznie w celu świadczenia usługi i na polecenie klienta;',
            'zachowujemy poufność i stosujemy odpowiednie techniczne i organizacyjne środki bezpieczeństwa;',
            'korzystamy wyłącznie ze sprawdzonych podmiotów podprzetwarzających (hosting, baza danych, dostarczanie wiadomości) związanych umowami zgodnymi z RODO; aktualną listę udostępniamy na żądanie;',
            'pomagamy klientowi odpowiadać na żądania jego klientów dotyczące ich praw i bez zbędnej zwłoki zgłaszamy naruszenia ochrony danych;',
            'po zakończeniu umowy zwracamy lub usuwamy dane, jak opisano w punkcie 6.',
          ] },
          'Jak przetwarzamy dane osób odwiedzających stronę — w [Polityce prywatności](/privacy) i na stronie [RODO](/gdpr).',
        ],
      },
      {
        h: '9. Dostępność i wsparcie',
        blocks: [
          { ul: [
            'Dążymy do nieprzerwanego działania usługi, ale nie gwarantujemy pracy bez przerw. Prace planowe staramy się prowadzić poza godzinami pracy.',
            'Rozwijamy usługę i możemy zmieniać lub ulepszać jej funkcje, nie ograniczając istotnie podstawowych funkcji opłaconego planu.',
            'Wsparcie jest dostępne przez Telegram, WhatsApp, Viber i e-mail.',
          ] },
        ],
      },
      {
        h: '10. Odpowiedzialność',
        blocks: [
          { ul: [
            'Nie odpowiadamy za utracone korzyści, utratę klientów ani inne szkody pośrednie.',
            'Nasza łączna odpowiedzialność jest ograniczona do kwoty zapłaconej nam przez klienta w ciągu ostatnich 12 miesięcy.',
            'Ograniczenia te nie dotyczą szkód wyrządzonych umyślnie lub wskutek rażącego niedbalstwa ani innych przypadków, w których prawo nie pozwala ograniczyć odpowiedzialności.',
          ] },
        ],
      },
      {
        h: '11. Prawa do usługi',
        blocks: ['Usługa, jej oprogramowanie, projekt i marka Hirnix należą do nas. Na czas trwania umowy klient otrzymuje niewyłączne prawo do korzystania z usługi zgodnie z wybranym planem.'],
      },
      {
        h: '12. Zawieszenie i rozwiązanie z naszej strony',
        blocks: ['Możemy zawiesić dostęp lub rozwiązać umowę, jeśli klient istotnie narusza regulamin lub prawo i nie usunie naruszenia po naszym powiadomieniu. W razie poważnego zagrożenia bezpieczeństwa usługi lub innych klientów możemy zawiesić dostęp natychmiast.'],
      },
      {
        h: '13. Zmiany regulaminu',
        blocks: ['Możemy zmieniać regulamin, powiadamiając klienta e-mailem co najmniej 30 dni wcześniej. Jeśli klient nie zgadza się ze zmianami, może zrezygnować z subskrypcji przed ich wejściem w życie; dalsze korzystanie po tej dacie oznacza akceptację nowego regulaminu.'],
      },
      {
        h: '14. Prawo właściwe i spory',
        blocks: [
          'Regulamin i umowa podlegają prawu Republiki Czeskiej, w szczególności czeskiemu kodeksowi cywilnemu (zákon č. 89/2012 Sb.). Konwencja ONZ o umowach międzynarodowej sprzedaży towarów nie ma zastosowania. Spory rozstrzygają właściwe sądy Republiki Czeskiej; zawsze najpierw staramy się porozumieć.',
          'W sprawie regulaminu pisz na {email}.',
        ],
      },
    ],
  },
};
