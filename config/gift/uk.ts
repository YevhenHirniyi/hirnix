/**
 * Ukrainian copy of the Christmas guide campaign: the /gift page, the thanks
 * page, the home-page banner, the bot and the emails. Other languages: copy
 * this file (cs.ts, pl.ts) and keep the shape — the type is GiftCopy.
 *
 * Facts: only the three verified numbers below, each with its source.
 * Do not add other figures.
 */

import type { GiftClientCount, GiftCountry, GiftOccupation, GiftTrackingMethod, GiftWorkSetup } from './settings';

const botConsent =
  'Відповідаючи, ви погоджуєтесь отримати гайд і кілька корисних повідомлень від Hirnix у Telegram, а також на передачу зашифрованого номера в Meta для оцінки реклами. Вимкнути повідомлення можна будь-коли.';

export const giftUk = {
  meta: {
    title: 'Різдвяний набір майстра — безкоштовний план на 2027',
    description:
      'Покроковий план для б’юті-майстрів у Чехії та Польщі: як зробити, щоб клієнти поверталися. Аудит, правило нагадувань, 5 повідомлень UA/CZ/PL, план на рік. Безкоштовно.',
    thanksTitle: 'Гайд уже ваш',
  },

  hero: {
    eyebrow: 'Подарунок для майстрів у Чехії та Польщі',
    titleBefore: 'Різдвяний набір ',
    titleAccent: 'майстра',
    lead: 'Покроковий план на 2027: як зробити, щоб клієнти поверталися. Безкоштовно.',
  },

  form: {
    title: 'Заберіть свій набір',
    subtitle: 'Кілька запитань — і гайд ваш. Це займе менше хвилини.',
    name: 'Ім’я',
    namePlaceholder: 'Як до вас звертатися',
    email: 'Email',
    emailPlaceholder: 'name@gmail.com',
    phone: 'Телефон',
    instagram: 'Instagram',
    instagramPlaceholder: '@vash_profil',
    country: 'Де ви працюєте',
    countries: { cz: 'Чехія', pl: 'Польща' } satisfies Record<GiftCountry, string>,
    occupation: 'Чим ви займаєтесь',
    occupations: {
      nails: 'Манікюр і педикюр',
      brows: 'Брови і вії',
      hair: 'Волосся',
      cosmetology: 'Косметологія',
      permanent: 'Перманент',
      massage: 'Масаж',
      other: 'Інше',
    } satisfies Record<GiftOccupation, string>,
    occupationOther: 'Що саме ви робите',
    occupationOtherPlaceholder: 'Наприклад, депіляція',
    workSetup: 'Як ви працюєте',
    workSetups: {
      solo: 'Працюю сама на себе',
      studio: 'Працюю в студії',
      owner: 'Маю свою студію',
    } satisfies Record<GiftWorkSetup, string>,
    clients: 'Скільки у вас клієнтів на місяць',
    clientCounts: { lt15: 'до 15', '15to50': '15–50', gt50: 'понад 50' } satisfies Record<GiftClientCount, string>,
    consent:
      'Погоджуюсь отримати гайд на email і в Telegram та кілька корисних листів від Hirnix. Відписатись можна будь-коли.',
    privacy: 'Політика конфіденційності',
    submit: 'Забрати гайд безкоштовно',
    sending: 'Надсилаємо…',
    trust: 'Без спаму. Відписка в один клік.',
    errors: {
      name: 'Напишіть, як до вас звертатися',
      email: 'Перевірте email: схоже, в адресі помилка',
      phoneRequired: 'Вкажіть номер телефону',
      phone: 'Перевірте номер: схоже, в ньому помилка',
      instagramRequired: 'Вкажіть ваш Instagram',
      instagram: 'Перевірте Instagram: напишіть @нікнейм або посилання на профіль',
      country: 'Оберіть країну',
      occupation: 'Оберіть, чим ви займаєтесь',
      occupationOther: 'Напишіть коротко, чим ви займаєтесь',
      workSetup: 'Оберіть, як ви працюєте',
      clients: 'Оберіть, скільки у вас клієнтів',
      consent: 'Без згоди ми не зможемо надіслати гайд',
      network: 'Не вдалося надіслати: перевірте інтернет і натисніть ще раз',
      rate: 'Забагато спроб. Зачекайте кілька хвилин і спробуйте ще раз',
      server: 'Щось пішло не так на нашому боці. Спробуйте ще раз за хвилину',
    },
  },

  inside: {
    title: 'Що всередині',
    lead: '8 кроків на 2027 рік: один вечір на налаштування і 1–2 години на тиждень. Більшість кроків працює й без жодної програми.',
    items: [
      { icon: 'audit', title: 'Аудит «Де я втрачаю клієнтів»', text: 'Чекліст із 10 пунктів: порахуйте бали й побачте, де клієнти губляться між візитами.' },
      { icon: 'clock', title: 'Правило повернення', text: 'Коли нагадувати для кожної послуги і правило трьох повідомлень.' },
      { icon: 'card', title: 'Картка клієнта', text: '10 полів замість пам’яті і 3 статуси: активний, під загрозою, втрачений.' },
      { icon: 'chat', title: '5 готових шаблонів', text: 'Нагадування, реактивація, подяка, відгук і вітання — українською, чеською та польською.' },
      { icon: 'zap', title: 'Автоматизація', text: 'Система за один вечір і що можна більше не робити руками.' },
      { icon: 'package', title: 'Пакети', text: 'Кілька візитів наперед — так, щоб знижка не стала збитком.' },
      { icon: 'cancel', title: 'Скасування', text: 'Готове правило трьома мовами і підтвердження запису за 24 години.' },
      { icon: 'calendar', title: 'План на 2027', text: 'Чотири квартали, перші 30 днів по тижнях і три показники, які покажуть результат.' },
    ],
    bonus: 'Бонуси: готова таблиця повернення клієнтів і «Як заповнити січень ще в грудні»',
  },

  facts: {
    title: 'Чому саме повернення клієнтів',
    sourceLabel: 'Джерело',
    items: [
      { value: '70%', text: 'клієнтів повертаються на другий візит у найкращих 10% б’юті-бізнесів. Середній показник — 45%.', source: 'Boulevard, 2023' },
      { value: '29%', text: '— лише стільки нових клієнтів записуються вдруге.', source: 'Phorest, 2025 · Велика Британія та Ірландія' },
      { value: '57%', text: 'тих, хто змінив майстра, назвали причиною складний запис.', source: 'Square, 2024 · США' },
    ],
  },

  about: {
    eyebrow: 'Хто ми',
    titleBefore: 'Ми команда ',
    titleAccent: 'Hirnix',
    points: [
      { icon: 'briefcase', text: 'Ми знаємо, як непросто будувати бізнес у Європі, тому робимо Hirnix — CRM, яка бере на себе записи, клієнтів і нагадування, щоб майстер міг працювати, а не вести облік.' },
      { icon: 'check', text: 'За рік роботи над платформою ми зібрали багато знань про те, чому клієнти повертаються або зникають. У цьому наборі — найкорисніше з них, безкоштовно.' },
      { icon: 'star', text: 'Зараз ми повноцінно запускаємо платформу, і цей набір — наш подарунок майстрам до старту.' },
    ],
    chips: [
      { icon: 'clock', text: 'Цілий рік розробляли платформу' },
      { icon: 'users', text: 'Поспілкувалися з понад 100 майстрами' },
      { icon: 'search', text: 'Провели багато досліджень' },
    ],
    link: 'Більше про Hirnix на hirnix.studio',
  },

  sticky: 'Забрати гайд безкоштовно',

  thanks: {
    eyebrow: 'Готово',
    titleBefore: 'Гайд уже ',
    titleAccent: 'ваш',
    /** {name} is replaced in the browser (plain strings: this copy is passed to a Client Component). */
    leadNamed: '{name}, ось кілька кроків, щоб нічого не загубилося.',
    lead: 'Ось кілька кроків, щоб нічого не загубилося.',
    steps: [
      { title: 'Натисніть «Відкрити в Telegram»', text: 'Бот надішле гайд файлом — він завжди буде під рукою в Telegram.', action: 'Відкрити в Telegram' },
      { title: 'Перевірте пошту', text: 'Лист із гайдом уже в дорозі. Не бачите — зазирніть у «Спам» чи «Промоакції».', action: '' },
    ],
    noToken: 'Посилання на бота діє лише після заповнення форми.',
    backToForm: 'Повернутися до форми',
  },

  banner: {
    label: 'Подарунок',
    text: 'Різдвяний набір майстра: безкоштовний план повернення клієнтів на 2027',
    cta: 'Забрати подарунок',
    close: 'Закрити',
  },

  bot: {
    welcome: (name: string) =>
      `Вітаю, ${name}! 🎄\n\nОсь ваш «Різдвяний набір майстра» — покроковий план, як зробити, щоб клієнти поверталися у 2027.\n\nГайд — у файлі вище. Збережіть його, щоб не загубити.`,
    openGuide: 'Відкрити гайд',
    guideAgain: (name: string) => `${name}, ось ваш «Різдвяний набір майстра» ще раз.`,

    /** Reply-keyboard menu under the input field. */
    menu: {
      guide: '📘 Мій гайд',
      about: '✨ Про Hirnix',
      try: '🚀 Спробувати безкоштовно',
      contact: '💬 Зв’язатися',
      /** No longer shown, but still work in chats that have the old keyboard. */
      stop: '🔕 Вимкнути повідомлення',
      resume: '🔔 Увімкнути повідомлення',
      placeholder: 'Оберіть дію в меню',
    },
    menuHint: 'Меню — кнопки внизу 👇\n\n📘 <b>Мій гайд</b> — надішлю гайд ще раз\n✨ <b>Про Hirnix</b> — коротке відео про нашу платформу\n🚀 <b>Спробувати безкоштовно</b> — 2 тижні Hirnix для вашої справи\n💬 <b>Зв’язатися</b> — написати чи подзвонити нам\n\nНе хочете отримувати поради? Вимкнути: /stop',
    mainMenu: (name: string) => `${name}, чим допомогти? Оберіть дію в меню внизу 👇`,
    commands: [
      { command: 'start', description: 'Головне меню' },
      { command: 'guide', description: 'Отримати гайд ще раз' },
      { command: 'about', description: 'Про Hirnix' },
      { command: 'try', description: 'Спробувати безкоштовно' },
      { command: 'contact', description: 'Зв’язатися з нами' },
      { command: 'stop', description: 'Вимкнути повідомлення' },
    ],

    /** Caption of the video: at most 1024 characters. Facts are from the home page (config/site/uk/home.ts). */
    about: {
      text: '<b>Hirnix — CRM для майстрів і б’юті-студій</b>\n\nКлієнти, записи та щоденна робота — в одній системі.\n\n📅 Клієнти записуються онлайн за вашим посиланням\n👩 Клієнтська база з історією візитів\n💅 Розклад, послуги, команда і звіти\n🇺🇦 Кабінет і підтримка українською, допомагаємо з налаштуванням\n\n<b>Перші 2 тижні — безкоштовно.</b>',
      site: 'Більше на hirnix.studio',
    },
    tryText: '<b>Спробуйте Hirnix 2 тижні безкоштовно</b>\n\nДопишіть кілька даних про вашу справу — ми самі створимо профіль із вашими послугами, цінами й графіком.',

    contact: {
      text: (phone: string, email: string) =>
        `<b>Зв’язатися з Hirnix</b>\n\nПишіть у Telegram або телефонуйте — відповімо в робочий час.\n\n📞 ${phone}\n✉️ ${email}`,
      telegram: '💬 Написати в Telegram',
      copyPhone: '📋 Скопіювати номер',
      contactName: 'Hirnix',
    },

    csat: {
      question: (name: string) =>
        `${name}, коротке запитання 🙏\n\n<b>Наскільки корисним для вас був «Різдвяний набір майстра»?</b>\n\nОцініть від 1 до 5:`,
      buttons: ['😞 1', '🙁 2', '😐 3', '🙂 4', '🤩 5'],
      answered: (score: number) => `Наскільки корисним був гайд — ваша оцінка: <b>${score} з 5</b>. Дякуємо! 💚`,
    },
    nps: {
      question:
        'І ще одне 🙂\n\n<b>Наскільки ймовірно, що ви порекомендуєте цей гайд колезі-майстру?</b>\n\n0 — точно ні, 10 — точно так',
      answered: (score: number) => `Чи порекомендуєте гайд колезі — ваша оцінка: <b>${score} з 10</b>. Дякуємо! 💚`,
    },
    askFeedback: 'Шкода, що не все сподобалось. <b>Що нам покращити?</b>\n\nНапишіть одним повідомленням — ми читаємо кожне.',
    skipFeedback: 'Пропустити',
    feedbackSkipped: 'Добре',
    feedbackThanks: 'Дякуємо, передали команді! Ваш відгук допоможе зробити гайд кращим.',
    share: {
      text: 'Дуже приємно! 🎉 Якщо знаєте майстра, якому гайд теж стане в пригоді, — перешліть йому:',
      button: '📤 Поділитися з колегою',
      message: 'Безкоштовний «Різдвяний набір майстра» від Hirnix: план, як зробити, щоб клієнти поверталися у 2027',
    },
    alreadyAnswered: 'Ви вже відповіли — дякуємо!',

    question: 'Одне коротке запитання:\n\nЯк ви зараз ведете облік клієнтів?',
    methods: {
      notes: 'У нотатках',
      messengers: 'У месенджерах',
      sheet: 'У таблиці',
      app: 'У програмі',
      none: 'Ніяк',
    } satisfies Record<GiftTrackingMethod, string>,
    answered: (method: string, hasDrip: boolean) =>
      `Дякуємо, записали: ${method.toLowerCase()}.` +
      (hasDrip
        ? '\n\nНаступні дні надсилатимемо по одній короткій пораді з гайду — не частіше разу на день. Вимкнути: /stop'
        : ''),

    /** Registration in the bot (lib/gift/register.ts). Labels of the options come from `form`. */
    register: {
      intro: (privacyUrl: string) =>
        `Вітаємо! 🎄 Це «Різдвяний набір майстра» від Hirnix — безкоштовний план, як зробити, щоб клієнти поверталися у 2027.\n\n<b>Чотири швидкі відповіді — і гайд одразу тут.</b>\n\n<i>${botConsent} <a href="${privacyUrl}">Політика конфіденційності</a></i>`,
      /** Stored on the lead (consent_text): must be the wording shown in `intro`. */
      consent: botConsent,
      askOccupation: '1/4 · <b>Чим ви займаєтесь?</b>',
      askOccupationOther: 'Напишіть коротко, що саме ви робите. Наприклад: депіляція',
      askWorkSetup: '2/4 · <b>Як ви працюєте?</b>',
      askCountry: '3/4 · <b>Де ви працюєте?</b>',
      countryButtons: { cz: '🇨🇿 Чехія', pl: '🇵🇱 Польща' } satisfies Record<GiftCountry, string>,
      askPhone: '4/4 · <b>Залиште номер телефону</b>\n\n📱 Натисніть «Поділитися контактом» внизу, і Telegram додасть номер сам\n✍️ або напишіть номер повідомленням, наприклад +420 777 123 456',
      shareContact: '📱 Поділитися контактом',
      /** Without a @username the number must come from the button. */
      askPhoneButton: '4/4 · <b>Поділіться номером телефону</b>\n\nНатисніть «📱 Поділитися контактом» внизу, і Telegram додасть номер сам. Вводити нічого не треба.',
      needButton: 'Натисніть, будь ласка, «📱 Поділитися контактом» внизу 👇 Так ми отримаємо саме ваш номер, і гайд одразу прийде сюди.',
      phonePlaceholderButton: 'Натисніть кнопку нижче',
      /** Owner only: notification and the sheet column "Номер". */
      phoneSource: { telegram: '✅ з Telegram', typed: '✍️ написано вручну' },
      phonePlaceholder: 'Або напишіть номер тут',
      badPhone: 'Схоже, в номері помилка. Напишіть його з кодом країни, наприклад +420 777 123 456, або натисніть «📱 Поділитися контактом» внизу.',
      notOwnContact: 'Це чужий контакт. Натисніть «📱 Поділитися контактом» внизу або напишіть свій номер повідомленням.',
      failed: 'Щось пішло не так на нашому боці. Спробуйте ще раз за хвилину.',
      /** Telegram profiles always have a name; just in case. */
      fallbackName: 'майстре',
    },

    staleButton: 'Ця кнопка вже не діє',
    stopped: 'Готово, більше не надсилатимемо повідомлень. Гайд лишається вашим.\n\nУвімкнути знову: /resume',
    resumed: 'Повідомлення знову увімкнені 🔔',
    unknown: 'Не зовсім зрозумів 🙂 Оберіть дію в меню внизу — або натисніть «💬 Зв’язатися», щоб написати людині.',
  },

  /** /try: the trial form opened from the bot. */
  tryPage: {
    title: '2 тижні Hirnix безкоштовно',
    lead: 'Заповніть дані про вашу справу. Ми створимо профіль із вашими послугами, цінами й графіком і надішлемо доступ на email.',
    leadKnown: 'Частину даних ми вже заповнили з бота. Перевірте їх і допишіть решту: ми створимо профіль і надішлемо доступ на email.',
  },

  email: {
    subject: 'Ваш «Різдвяний набір майстра» 🎄',
    preheader: 'Покроковий план на 2027: як зробити, щоб клієнти поверталися.',
    greeting: (name: string) => `Вітаю, ${name}!`,
    body: 'Дякуємо, що забрали «Різдвяний набір майстра». Усередині: аудит, правило нагадувань, 5 готових повідомлень українською, чеською та польською, план на 4 квартали і перші 30 днів.',
    openGuide: 'Відкрити гайд',
    telegramLead: 'Зручніше в Telegram? Бот надішле гайд файлом, і він завжди буде під рукою:',
    openTelegram: 'Отримати те саме в Telegram',
    reminderSubject: 'Гайд чекає вас у Telegram',
    reminderBody: 'Ви забрали «Різдвяний набір майстра», але ще не відкрили бота. Там той самий гайд файлом, щоб він завжди був під рукою. Це останнє нагадування.',
    reminderCta: 'Відкрити бота',
    footer: 'Ви отримали цей лист, бо заповнили форму на hirnix.studio/gift.',
    unsubscribe: 'Відписатися',
    signature: 'Команда Hirnix',
  },

  unsubscribe: {
    done: 'Ви відписалися. Більше не надсилатимемо листів і повідомлень у Telegram.',
    invalid: 'Посилання недійсне. Напишіть нам на info@hirnix.studio — відпишемо вручну.',
  },

  /** Owner notification (existing TELEGRAM_BOT_TOKEN / TELEGRAM_CHAT_ID). */
  notify: {
    title: '🎁 Новий лід · Різдвяний гайд',
  },
};

export type GiftCopy = typeof giftUk;
