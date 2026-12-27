# Christmas guide campaign (/gift): setup

Meta ads → `/tg` (instant redirect) → Telegram bot: 4 questions → guide at once.

The site path still works: `/gift` (form) → `/gift/thanks` → the same bot.

## Registration in the bot

- Ad link: `https://www.hirnix.studio/tg?utm_source=…&utm_medium=…&utm_campaign=…`. `app/tg/route.ts` saves utm_* and fbclid in `gift_clicks` and opens the bot with a short token.
- Direct link with a label also works: `t.me/<bot>?start=<label>` (up to 31 characters); the label goes to `utm_source` in the sheet. No fbclid that way.
- Steps (`lib/gift/register.ts`): occupation → work setup → country → phone ("share contact" button or a typed number, checked with libphonenumber-js). Name, username and chat id come from Telegram. Progress is in `gift_bot_sessions`; the lead appears in `gift_leads` (email is null) only after the last step.
- Only people with a @username may type the number; others must use the button. The owner sees «✅ з Telegram» / «✍️ написано вручну» in the notification and in the sheet column «Номер» (`attribution.phone_source`).
- +7 numbers get the guide, but no lead is stored. A forwarded contact of another person is not accepted.
- Meta gets a server `Lead` with the hashed phone and fbc. The consent text is `botConsent` in `config/gift/uk.ts`.
- After 30 days (daily cron, `gift_cleanup()`) unfinished registrations are deleted; clicks and events stay as anonymous counts.
- Apply `supabase/migrations/20261226_gift_bot_registration.sql` , `20261227_gift_bot_work_setup.sql` and `20261228_gift_bot_stats.sql` BEFORE deploying this code.

## What is where

| Part | File |
|---|---|
| Copy (UA), shaped for adding cs/pl | `config/gift/uk.ts` |
| Settings: promo end date, token lifetime, banner snooze | `config/gift/settings.ts` |
| 7-day bot sequence (empty until the texts are ready) | `config/gift/drip.ts` |
| Pages | `app/(uk)/gift/page.tsx`, `app/(uk)/gift/thanks/page.tsx`, styles in `app/(uk)/gift/gift.css` |
| Components | `components/gift/` (form, thanks, sticky button, home banner, SVG art) |
| Form API | `app/api/gift/route.ts` |
| Bot webhook: menu, contacts, survey answers | `app/api/gift/telegram/route.ts` |
| Bot surveys (CSAT + NPS together, ~2 h after the guide; off: `GIFT_SURVEY.enabled`) | `lib/gift/survey.ts`, run by `app/api/gift/tick/route.ts` every 15 min from `.github/workflows/gift-tick.yml` |
| Daily job: 24 h reminder email + nurture | `app/api/gift/cron/route.ts` (09:00 UTC, `vercel.json`) |
| Unsubscribe link in emails | `app/api/gift/unsubscribe/route.ts` |
| Database | `supabase/migrations/20261213_create_gift_leads.sql` (table `gift_leads`) |

## Environment variables (Vercel → Settings → Environment Variables)

| Variable | What |
|---|---|
| `SUPABASE_SECRET_KEY` | Supabase secret / service-role key (server only). `gift_leads` has no public policies |
| `GIFT_SECRET` | Long random string: salts IP hashes, signs unsubscribe links |
| `GIFT_GUIDE_URL` | Link to the guide (web version or PDF) |
| `GIFT_BOT_TOKEN` | Token of the **new** gift bot from @BotFather (not the notification bot) |
| `GIFT_BOT_USERNAME` | Bot username without `@` |
| `GIFT_BOT_WEBHOOK_SECRET` | Random string, `A-Z a-z 0-9 _ -`, used when the webhook is registered |
| `RESEND_API_KEY` | Resend API key (email sending) |
| `GIFT_EMAIL_FROM` | Sender, e.g. `Hirnix <gift@hirnix.studio>` (domain verified in Resend) |
| `GIFT_EMAIL_REPLY_TO` | Optional reply-to, e.g. `info@hirnix.studio` |
| `META_CAPI_TOKEN` | Conversions API access token (Events Manager → dataset → Settings) |
| `META_TEST_EVENT_CODE` | Optional, only while testing in Events Manager → Test events |
| `CRON_SECRET` | Required by `/api/gift/cron` (Vercel sends it to cron jobs automatically) |
| `GIFT_SHEET_URL` | Leads sheet "Hirnix · Різдвяний гайд — ліди" (button in owner notifications) |
| `GIFT_SHEETS_WEBHOOK_URL` | `/exec` URL of the Apps Script web app (`scripts/gift-sheet.gs`) |
| `GIFT_SHEETS_SECRET` | Same value as `SECRET` in the Apps Script |
| `GIFT_NOTIFY_BOT_TOKEN` | Separate tracking bot for the owner (falls back to `TELEGRAM_BOT_TOKEN`) |
| `GIFT_NOTIFY_CHAT_ID` | Owner's chat with that bot (`npm run gift-bot notify` finds it) |

Already in place: `NEXT_PUBLIC_SUPABASE_URL`, `TELEGRAM_BOT_TOKEN` / `TELEGRAM_CHAT_ID` (owner notifications about new leads).

## Launch steps

1. Apply the migration in Supabase (SQL editor or `supabase db push`).
2. Create the bot in @BotFather. Commands (`start`, `guide`, `contact`, `stop`) are set by the server on `/api/gift/tick`.
3. Add the variables above in Vercel and deploy.
4. Register the webhook once:
   ```
   curl "https://api.telegram.org/bot<GIFT_BOT_TOKEN>/setWebhook" \
     --data-urlencode "url=https://www.hirnix.studio/api/gift/telegram" \
     --data-urlencode "secret_token=<GIFT_BOT_WEBHOOK_SECRET>" \
     --data-urlencode 'allowed_updates=["message","callback_query"]'
   ```
5. Verify the sending domain in Resend (SPF/DKIM).
6. Test: fill the form with your email → email arrives → thanks page → "Відкрити в Telegram" → the bot greets by name, sends the guide, asks the question. Check the row in `gift_leads` (status `telegram_connected`, `tracking_method`).
7. With `META_TEST_EVENT_CODE` set, check in Events Manager that `Lead` arrives from both browser and server with one `event_id` (deduplicated), and `TelegramConnected` from the server. Then remove the test code.

## Before launch (content and legal)

- Have a lawyer check the consent text (`config/gift/uk.ts`, `form.consent`). The exact wording is stored on every lead (`consent_text`).
- Update the privacy policy: new purposes (guide delivery, marketing emails, Telegram bot, Conversions API) and new recipients (Resend, Telegram). The policy is linked next to the checkbox.
- Fill `config/gift/drip.ts` with the 7 texts. Until then the bot sends only the welcome and the question.
- Optional: `about.proof` in `config/gift/uk.ts` (number of masters or conversations); hidden while `null`.
- Confirm `GIFT_PROMO_ENDS` (currently 2027-01-31).

## Leads sheet and tracking bot

Every event updates one row per lead in the sheet (column "Lead ID", hidden): form submit (new row or "Заявок" +1),
Telegram connected, answer to the question, nurture day, /stop, blocked bot, reminder email, unsubscribe.
The tracking bot (GIFT_NOTIFY_*, falling back to the site notification bot) gets a short message for new leads, connections, answers, /stop and unsubscribes.

## Statistics (/stats)

- `/stats` in the owner's bot (GIFT_NOTIFY_*): clicks → Start → each question → guide, per ad, menu taps and who tapped «Зв’язатися»; buttons switch today / 7 days / all time. Only the chat GIFT_NOTIFY_CHAT_ID gets an answer.
- Connect once after deploy: `npm run gift-bot owner`.
- Events are in `gift_bot_events` (`lib/gift/stats.ts`), the counting is in SQL `gift_stats()`.
- Ad label: utm_content, else utm_campaign, else utm_source, else the start label.
- Automatic visits (ad review) are left out: 5+ clicks within 10 minutes from one browser outside the Instagram / Facebook apps.

## Bot menu and surveys

- «✨ Про Hirnix»: the home-page video (`HERO_VIDEOS.uk`) with a short text (`bot.about`).
- «🚀 Спробувати безкоштовно»: opens `/try` inside Telegram, the trial form of /demo filled in from the lead (`lib/gift/trial.ts`: signed lead id → `hx-try` cookie). The application goes the usual way (`/api/contact`, page label «Telegram-бот гайду»); `/stats` counts opened and sent forms.
- Menu under the input field: «📘 Мій гайд», «💬 Зв’язатися» (Telegram @hirnix_studio, phone with copy button and a contact card). Messages are turned off and on with the commands `/stop` and `/resume`.
- Switch: `GIFT_SURVEY.enabled` (`config/gift/settings.ts`). To stop sending at once: set it to `false`, deploy, and `gh workflow disable gift-tick.yml`. While off, `testLeadIds` still get the questions (owner's tests).
- CSAT 1–5 and NPS 0–10 as two messages at the same time, about 2 h after the guide; nothing between 21:00 and 9:00 Prague time, only leads connected in the last 7 days, not after /stop.
- CSAT 1–3 or NPS 0–6: the bot asks "what to improve?" and forwards the next text (within 24 h). NPS 9–10: a "share with a colleague" button (`utm_medium=referral&utm_campaign=gift_share`).
- No database columns: the state is in `gift_leads.attribution.survey` (jsonb). Sheet columns «CSAT», «NPS», «Відгук».

## Rules built in

- Token: 24 random bytes, works once (`token_used_at`), expires after 7 days.
- `/start` without a token: a linked chat gets the main menu; others register in the bot.
- Reminder email: one only, 24–48 h after the form (daily cron), only while the token is valid.
- Nurture: at most one message a day; `/stop`, unsubscribe or a blocked bot stops it.
- Meta: Pixel and Conversions API only after cookie consent; email sent only as SHA-256.
- Spam: honeypot field, at most 5 submits per IP in 10 minutes, the same email gets the guide again at most every 2 minutes.
