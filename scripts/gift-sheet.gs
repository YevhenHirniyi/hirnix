/**
 * Google Apps Script for the sheet "Hirnix · Різдвяний гайд — ліди".
 * Receives leads and status updates from www.hirnix.studio (lib/gift/server.ts → syncSheet).
 *
 * Install: in the sheet open Extensions → Apps Script, replace the code with this
 * file, put the value of GIFT_SHEETS_SECRET into SECRET, then
 * Deploy → New deployment → Web app (Execute as: Me, Who has access: Anyone).
 * Copy the /exec URL into GIFT_SHEETS_WEBHOOK_URL.
 *
 * Body: { secret, id, fields: { "<header>": value, … }, submit: true|false }
 * One row per lead (column "Lead ID"); "Заявок" counts form submits.
 */

const SECRET = 'PASTE_GIFT_SHEETS_SECRET';
const SHEET = 'Ліди';

function doPost(e) {
  let body;
  try {
    body = JSON.parse(e.postData.contents);
  } catch (err) {
    return reply({ ok: false, error: 'bad json' });
  }
  if (body.secret !== SECRET) return reply({ ok: false, error: 'unauthorized' });
  if (!body.id) return reply({ ok: false, error: 'no id' });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = SpreadsheetApp.openById('1oOfCTLWcLjk7-5V37U6ckdanMuEHcrl45Z-aJrYJOWA').getSheetByName(SHEET);
    const headers = sheet.getRange(1, 1, 1, sheet.getLastColumn()).getValues()[0];
    const col = (name) => headers.indexOf(name);
    const idCol = col('Lead ID');

    let row = -1;
    const last = sheet.getLastRow();
    if (last > 1) {
      const ids = sheet.getRange(2, idCol + 1, last - 1, 1).getValues();
      for (let i = 0; i < ids.length; i++) {
        if (ids[i][0] === body.id) { row = i + 2; break; }
      }
    }

    const fields = body.fields || {};
    if (row === -1) {
      const values = headers.map((h) => (h === 'Lead ID' ? body.id : h in fields ? fields[h] : ''));
      if (col('Заявок') >= 0) values[col('Заявок')] = body.submit ? 1 : '';
      sheet.appendRow(values);
    } else {
      Object.keys(fields).forEach((h) => {
        const c = col(h);
        if (c >= 0 && h !== 'Дата') sheet.getRange(row, c + 1).setValue(fields[h]);
      });
      if (body.submit && col('Заявок') >= 0) {
        const cell = sheet.getRange(row, col('Заявок') + 1);
        cell.setValue((Number(cell.getValue()) || 0) + 1);
      }
    }
    return reply({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

function reply(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
