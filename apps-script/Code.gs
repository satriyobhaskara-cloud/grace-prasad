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
 * Admin dashboard (admin.graceprasad.com): run setupAdmin() once, then copy ADMIN_TOKEN from Script properties
 *           into the ADMIN_TOKEN secret in Cloudflare. Without it, admin calls are refused.
 * To hide a photo from the wall: use the dashboard, or move it out of the "Grace 70 – Moments" folder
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
  if (/^admin_/.test(d.action || '')) {
    if (!isAdmin_(d)) return out_({ ok: false, status: 'denied' });
    if (d.action === 'admin_data') return adminData_();
    if (d.action === 'admin_hide') return adminHide_(d);
    if (d.action === 'admin_thumb') return adminThumb_(d);
  }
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

/* ---------- Admin dashboard (admin.graceprasad.com) ---------- */

// Run once: makes a long random ADMIN_TOKEN and keeps it in Script properties. It is never logged.
// Copy it from Project settings → Script properties into the Cloudflare secret ADMIN_TOKEN.
function setupAdmin() {
  if (!props_().getProperty('ADMIN_TOKEN'))
    props_().setProperty('ADMIN_TOKEN', (Utilities.getUuid() + Utilities.getUuid()).replace(/-/g, ''));
  Logger.log('ADMIN_TOKEN is ready in Project settings → Script properties.');
}

// Refuses everyone until ADMIN_TOKEN is set.
function isAdmin_(d) {
  const t = props_().getProperty('ADMIN_TOKEN');
  return !!t && t.length >= 32 && d.adminToken === t;
}

function hiddenFolder_() {
  const f = DriveApp.getFolderById(props_().getProperty('FOLDER_ID'));
  const it = f.getFoldersByName('Hidden');
  return it.hasNext() ? it.next() : f.createFolder('Hidden');
}

function moments_(folder, hidden) {
  const items = [], it = folder.getFiles();
  while (it.hasNext()) {
    const f = it.next(), type = f.getMimeType();
    if (!/^(image|video)\//.test(type)) continue;
    items.push({ id: f.getId(), video: type.indexOf('video/') === 0, guest: f.getDescription() || '', t: f.getDateCreated().getTime(), hidden: hidden });
  }
  return items;
}

function adminData_() {
  const p = props_();
  const sh = SpreadsheetApp.openById(p.getProperty('SHEET_ID')).getSheetByName('RSVPs');
  const n = sh.getLastRow() - 1;
  const rsvps = (n > 0 ? sh.getRange(2, 1, n, HEADERS.length).getValues() : [])
    .filter(function (r) { return String(r[1]).trim(); })
    .map(function (r) {
      const s = function (i) { return String(r[i] == null ? '' : r[i]).trim(); };
      return { t: r[0] instanceof Date ? r[0].getTime() : 0, name: s(1), attending: s(2), count: Number(r[3]) || 0,
        guests: s(4), diet: s(5), allergies: s(6), phone: s(7), email: s(8), message: s(9) };
    });
  const folder = DriveApp.getFolderById(p.getProperty('FOLDER_ID'));
  const moments = moments_(folder, false).concat(moments_(hiddenFolder_(), true)).sort(function (a, b) { return b.t - a.t; });
  return out_({ ok: true, rsvps: rsvps, moments: moments,
    sheet: 'https://docs.google.com/spreadsheets/d/' + p.getProperty('SHEET_ID'),
    folder: 'https://drive.google.com/drive/folders/' + p.getProperty('FOLDER_ID') });
}

// Only files inside the Moments folder (or its Hidden subfolder) can be touched from the dashboard.
function moment_(id) {
  const file = DriveApp.getFileById(id), ok = [props_().getProperty('FOLDER_ID'), hiddenFolder_().getId()];
  const parents = file.getParents();
  while (parents.hasNext()) if (ok.indexOf(parents.next().getId()) > -1) return file;
  throw new Error('not a moment');
}

// Hiding moves the file to "Hidden" and closes its public link; showing it again does the reverse. Nothing is deleted.
function adminHide_(d) {
  try {
    const file = moment_(d.id);
    if (d.hidden) {
      file.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.EDIT);
      file.moveTo(hiddenFolder_());
    } else {
      file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      file.moveTo(DriveApp.getFolderById(props_().getProperty('FOLDER_ID')));
    }
    CacheService.getScriptCache().remove('list');
    return out_({ ok: true });
  } catch (err) {
    return out_({ ok: false, status: 'error' });
  }
}

function adminThumb_(d) {
  try {
    const b = moment_(d.id).getThumbnail();
    return b ? out_({ ok: true, type: b.getContentType(), data: Utilities.base64Encode(b.getBytes()) }) : out_({ ok: false, status: 'none' });
  } catch (err) {
    return out_({ ok: false, status: 'error' });
  }
}
