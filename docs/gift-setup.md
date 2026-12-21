# Christmas guide campaign (/gift): setup

Meta ads → `/gift` (form) → `/gift/thanks` → Telegram bot → 7-day nurture sequence.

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

## Bot menu and surveys

- Menu under the input field: «📘 Мій гайд», «💬 Зв’язатися» (Telegram @hirnix_studio, phone with copy button and a contact card), «🔕 Вимкнути / 🔔 Увімкнути повідомлення».
- Switch: `GIFT_SURVEY.enabled` (`config/gift/settings.ts`). To stop sending at once: set it to `false`, deploy, and `gh workflow disable gift-tick.yml`. While off, `testLeadIds` still get the questions (owner's tests).
- CSAT 1–5 and NPS 0–10 as two messages at the same time, about 2 h after the guide; nothing between 21:00 and 9:00 Prague time, only leads connected in the last 7 days, not after /stop.
- CSAT 1–3 or NPS 0–6: the bot asks "what to improve?" and forwards the next text (within 24 h). NPS 9–10: a "share with a colleague" button (`utm_medium=referral&utm_campaign=gift_share`).
- No database columns: the state is in `gift_leads.attribution.survey` (jsonb). Sheet columns «CSAT», «NPS», «Відгук».

## Rules built in

- Token: 24 random bytes, works once (`token_used_at`), expires after 7 days.
- `/start` without a token: a linked chat gets the guide again (and resumes after `/stop`); others are sent back to the form.
- Reminder email: one only, 24–48 h after the form (daily cron), only while the token is valid.
- Nurture: at most one message a day; `/stop`, unsubscribe or a blocked bot stops it.
- Meta: Pixel and Conversions API only after cookie consent; email sent only as SHA-256.
- Spam: honeypot field, at most 5 submits per IP in 10 minutes, the same email gets the guide again at most every 2 minutes.
