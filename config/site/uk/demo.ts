/**
 * P09 — "Демо". First release: an open overview with chapters and real
 * screens, no contact required (strategy P09). Videos are added per chapter
 * later; every explanation stays available as text. Chapter ids are the
 * anchors feature pages link to (FeatureCopy.demoAnchor).
 */

import type { AssetId } from '@/config/site/assets';

export const demo = {
  meta: {
    title: 'Демо: як працює Hirnix',
    description:
      'Відкритий огляд Hirnix без реєстрації: розклад, картка клієнта, послуги й команда, звіти та онлайн-запис на навчальних даних.',
  },

  hero: {
    breadcrumb: 'Демо',
    h1: 'Подивіться, як працює Hirnix',
    lead: 'Короткий огляд одного навчального бізнесу — від розкладу на день до онлайн-запису. Без реєстрації та без залишення контактів.',
    note: 'Усі імена, послуги й цифри в огляді — демонстраційні.',
    tocLabel: 'Розділи огляду',
  },

  chapters: [
    {
      id: 'schedule',
      route: 'scheduling',
      title: 'Розклад',
      lead: 'Робочий день по колонках майстрів і деталі кожного візиту.',
      steps: [
        'Обираємо дату — бачимо всі записи дня по колонках майстрів.',
        'Відкриваємо запис: послуги, час, ціна, тривалість і коментар до візиту.',
        'Після візиту змінюємо статус — наприклад, на «виконано».',
      ],
      assets: <AssetId[]>['calendarDay', 'visit'],
      link: 'Детальніше про записи та розклад',
    },
    {
      id: 'client',
      route: 'clients',
      title: 'Клієнт',
      lead: 'Пошук у базі та картка з історією візитів.',
      steps: [
        'Шукаємо клієнта в списку — за іменем або телефоном.',
        'Відкриваємо картку: контакти, попередні візити й майбутні записи.',
        'Бачимо, скільки разів людина приходила і які послуги обирала.',
      ],
      assets: <AssetId[]>['clients', 'clientCard'],
      link: 'Детальніше про клієнтську базу',
    },
    {
      id: 'team',
      route: 'team',
      title: 'Послуги й команда',
      lead: 'Каталог послуг, призначення майстрам і робочі графіки.',
      steps: [
        'Додаємо послугу: категорія, опис, ціна й тривалість.',
        'Призначаємо послугу майстрам, які її виконують.',
        'Налаштовуємо робочий графік — коли майстер доступний для запису.',
      ],
      assets: <AssetId[]>['services', 'employees'],
      link: 'Детальніше про послуги та команду',
    },
    {
      id: 'reports',
      route: 'reports',
      title: 'Результати',
      lead: 'Показники послуг і майстрів за обраний період.',
      steps: [
        'Обираємо період — звіт будується за завершеними візитами.',
        'Дивимося, які послуги виконували найчастіше.',
        'Переглядаємо показники кожного майстра.',
      ],
      assets: <AssetId[]>['reports', 'reportsDetail'],
      link: 'Детальніше про звіти',
    },
    {
      id: 'booking',
      route: 'booking',
      title: 'Онлайн-запис',
      lead: 'Шлях клієнта від посилання до запису в календарі.',
      steps: [
        'Клієнт переходить за посиланням або QR-кодом на сторінку бізнесу.',
        'Обирає послугу, майстра й вільний час.',
        'Підтверджує запис — і візит зʼявляється в календарі.', // H06 — ПОГОДИТИ після наскрізного тесту
      ],
      assets: <AssetId[]>['bookingServices', 'bookingTime'],
      link: 'Детальніше про онлайн-запис',
    },
  ],

  stepLabel: 'Що відбувається',

  cta: {
    eyebrow: '2 тижні безкоштовно',
    h2: 'Заявка на тестовий період',
    lead: 'Заповніть дані про ваш салон — ми створимо профіль у Hirnix з вашими послугами, цінами й графіком і надішлемо доступ на email.',
    submit: 'Надіслати заявку',
  },

  /** Trial application: everything we need to create the business profile. */
  trial: {
    firstNameLabel: 'Імʼя',
    lastNameLabel: 'Прізвище',
    firstNameRequired: 'Вкажіть імʼя.',
    lastNameRequired: 'Вкажіть прізвище.',
    firstNameInvalid: 'Імʼя — лише літери, мінімум 2.',
    lastNameInvalid: 'Прізвище — лише літери, мінімум 2.',
    salonLabel: 'Назва салону',
    salonPlaceholder: 'Наприклад: Nail Studio Kyiv',
    salonRequired: 'Вкажіть назву салону.',
    salonInvalid: 'Назва має містити щонайменше 2 літери.',
    typeLabel: 'Тип',
    typeOptions: [
      { value: 'solo', label: 'Соло-майстер', hint: 'Працюю самостійно' },
      { value: 'team', label: 'Студія', hint: 'Є команда майстрів' },
    ],
    typeRequired: 'Оберіть тип.',
    emailLabel: 'Email',
    emailHint: 'На нього надішлемо доступ до профілю.',
    instagramLabel: 'Посилання на Instagram',
    instagramPlaceholder: 'instagram.com/your_salon',
    instagramRequired: 'Додайте посилання на Instagram.',
    instagramInvalid: 'Вкажіть посилання на профіль, наприклад instagram.com/your_salon або @your_salon.',

    servicesLabel: 'Послуги, ціни й тривалість',
    servicesHint: 'Додайте кожну послугу окремим рядком.',
    serviceName: 'Послуга',
    serviceNamePlaceholder: 'Манікюр з покриттям',
    servicePrice: 'Ціна',
    servicePricePlaceholder: '800',
    serviceDuration: 'Тривалість, хв',
    serviceDurationPlaceholder: '90',
    serviceAdd: 'Додати послугу',
    serviceRemove: 'Видалити послугу',
    servicesRequired: 'Додайте хоча б одну послугу з назвою, ціною й тривалістю.',
    serviceNameInvalid: 'Назва послуги має містити щонайменше 2 літери.',
    servicePriceInvalid: 'Ціна — лише число, наприклад 800.',
    serviceDurationInvalid: 'Тривалість — від 5 до 600 хв, крок 5 хв.',

    scheduleLabel: 'Графік роботи',
    scheduleHint: 'Позначте робочі дні й години.',
    days: ['Понеділок', 'Вівторок', 'Середа', 'Четвер', 'Пʼятниця', 'Субота', 'Неділя'],
    dayOff: 'Вихідний',
    from: 'з',
    to: 'до',
    scheduleRequired: 'Позначте хоча б один робочий день із коректними годинами.',

    privacyNote: 'Дані використаємо лише для створення вашого профілю й звʼязку щодо тестового періоду.',
    successTitle: 'Заявку отримано',
    successBody: 'Ми створимо профіль вашого салону й надішлемо доступ на email. Якщо щось потрібно уточнити — напишемо.',
    successContacts: 'Email для доступу',
  },
};
