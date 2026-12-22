/**
 * Grace Prasad 70 — backend for graceprasad.com
 * Stores RSVPs in a Google Sheet and shared photos/videos in a Google Drive folder.
 *
 * Setup (once): see admin/backend-setup.md
 *   1. Run setup() once and allow access. It creates the Sheet and the Drive folder.
 *   2. Deploy → New deployment → Web app → Execute as: Me · Who has access: Anyone.
 *   3. Put the /exec URL in Cloudflare Pages as APPS_SCRIPT_URL (or in functions/_backend.js).
 * Optional: Project settings → Script properties → TOKEN = a long random string,
 *           and the same value as APPS_SCRIPT_TOKEN in Cloudflare (blocks direct calls).
 * To hide a photo from the wall: move it out of the "Grace 70 – Moments" folder
 * (e.g. into its "Hidden" subfolder).
 */

const HEADERS = ['Received', 'Name', 'Attending', 'Number attending', 'Guest names', 'Dietary', 'Allergies / other',
  'Mobile', 'Email', 'Message for Grace', 'Country'];

function props_() { return PropertiesService.getScriptProperties(); }

function setup() {
  const p = props_();
  if (!p.getProperty('SHEET_ID')) {
    const ss = SpreadsheetApp.create('Grace 70 – RSVPs');
    const sh = ss.getSheets()[0];
    sh.setName('RSVPs');
    sh.appendRow(HEADERS);
    sh.setFrozenRows(1);
    sh.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold').setBackground('#f3e2b8');
    const sum = ss.insertSheet('Summary');
    sum.getRange('A1:B4').setValues([
      ['Replies', '=COUNTA(RSVPs!B2:B)'],
      ['Coming (replies)', '=COUNTIF(RSVPs!C2:C,"Yes")'],
      ['Not coming', '=COUNTIF(RSVPs!C2:C,"No")'],
      ['Total people coming', '=SUMIF(RSVPs!C2:C,"Yes",RSVPs!D2:D)']
    ]);
    sum.getRange('A1:A4').setFontWeight('bold');
    p.setProperty('SHEET_ID', ss.getId());
  }
  if (!p.getProperty('FOLDER_ID')) {
    const f = DriveApp.createFolder('Grace 70 – Moments');
    f.createFolder('Hidden');
    p.setProperty('FOLDER_ID', f.getId());
  }
  Logger.log('Sheet: https://docs.google.com/spreadsheets/d/' + p.getProperty('SHEET_ID'));
  Logger.log('Folder: https://drive.google.com/drive/folders/' + p.getProperty('FOLDER_ID'));
}

function out_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}

function authorised_(d) {
  const t = props_().getProperty('TOKEN');
  return !t || d.token === t;
}

function doPost(e) {
  let d;
  try { d = JSON.parse(e.postData.contents); } catch (err) { return out_({ ok: false, status: 'error' }); }
  if (!authorised_(d)) return out_({ ok: false, status: 'error' });
  if (d.action === 'rsvp') return rsvp_(d);
  if (d.action === 'upload') return upload_(d);
  return out_({ ok: false, status: 'error' });
}

function doGet(e) {
  if (e && e.parameter && e.parameter.action === 'list') return list_();
  if (e && e.parameter && e.parameter.action === 'stats') return stats_();
  return out_({ ok: true });
}

// Sheets treat text starting with = + - @ as formulas; keep guest text as plain text.
function safe_(v) {
  v = String(v == null ? '' : v);
  return /^[=+\-@]/.test(v) ? "'" + v : v;
}

function rsvp_(d) {
  const lock = LockService.getScriptLock();
  lock.waitLock(20000);
  try {
    const sh = SpreadsheetApp.openById(props_().getProperty('SHEET_ID')).getSheetByName('RSVPs');
    sh.appendRow([new Date(), safe_(d.name), safe_(d.attending), Number(d.count) || 0,
      safe_(d.guests), safe_(d.diet), safe_(d.allergies), safe_(d.phone), safe_(d.email), safe_(d.message), safe_(d.country)]);
    CacheService.getScriptCache().remove('stats');
    return out_({ ok: true });
  } finally {
    lock.releaseLock();
  }
}

function upload_(d) {
  if (!/^(image|video)\//.test(d.type || '')) return out_({ ok: false, status: 'type' });
  try {
    const bytes = Utilities.base64Decode(d.data);
    if (bytes.length > 30 * 1024 * 1024) return out_({ ok: false, status: 'size' });
    const stamp = Utilities.formatDate(new Date(), 'Pacific/Auckland', 'yyyy-MM-dd HHmmss');
    const guest = String(d.guest || '').replace(/[\\/:*?"<>|]/g, '').trim();
    const name = stamp + (guest ? ' – ' + guest : '') + ' – ' + String(d.name || 'moment').replace(/[\\/:*?"<>|]/g, '');
    const folder = DriveApp.getFolderById(props_().getProperty('FOLDER_ID'));
    const file = folder.createFile(Utilities.newBlob(bytes, d.type, name));
    file.setDescription(guest);
    file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
    CacheService.getScriptCache().remove('list');
    return out_({ ok: true, status: 'saved' });
  } catch (err) {
    const full = /storage|quota/i.test(String(err));
    return out_({ ok: false, status: full ? 'error' : 'busy' });
  }
}

function list_() {
  const cache = CacheService.getScriptCache();
  const hit = cache.get('list');
  if (hit) return ContentService.createTextOutput(hit).setMimeType(ContentService.MimeType.JSON);
  const folder = DriveApp.getFolderById(props_().getProperty('FOLDER_ID'));
  const items = [];
  const it = folder.getFiles();
  while (it.hasNext()) {
    const f = it.next();
    const type = f.getMimeType();
    if (!/^(image|video)\//.test(type)) continue;
    items.push({ id: f.getId(), video: type.indexOf('video/') === 0, guest: f.getDescription() || '', t: f.getDateCreated().getTime() });
  }
  items.sort(function (a, b) { return b.t - a.t; });
  const body = JSON.stringify({ ok: true, items: items.slice(0, 500) });
  if (body.length < 90000) cache.put('list', body, 30);
  return ContentService.createTextOutput(body).setMimeType(ContentService.MimeType.JSON);
}

// Totals only (no names or contact details): shown live on the site.
function stats_() {
  const cache = CacheService.getScriptCache();
  const hit = cache.get('stats');
  if (hit) return ContentService.createTextOutput(hit).setMimeType(ContentService.MimeType.JSON);
  const sh = SpreadsheetApp.openById(props_().getProperty('SHEET_ID')).getSheetByName('RSVPs');
  const n = sh.getLastRow() - 1;
  let replies = 0, coming = 0, notComing = 0, people = 0;
  if (n > 0) {
    sh.getRange(2, 2, n, 3).getValues().forEach(function (r) {
      if (!String(r[0]).trim()) return;
      replies++;
      if (r[1] === 'Yes') { coming++; people += Number(r[2]) || 1; }
      else if (r[1] === 'No') notComing++;
    });
  }
  const body = JSON.stringify({ ok: true, stats: { replies: replies, coming: coming, notComing: notComing, people: people } });
  cache.put('stats', body, 30);
  return ContentService.createTextOutput(body).setMimeType(ContentService.MimeType.JSON);
}
