// Tests the admin login wall and shows the dashboard with made-up guests.
//   node tools/test-admin.mjs          run the checks
//   node tools/test-admin.mjs serve    dashboard on http://localhost:8788 with fake data (no login, nothing real); /?signedout shows the sign-in page
import http from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname } from 'node:path';
import assert from 'node:assert/strict';

const root = new URL('../', import.meta.url);
const fn = p => import(new URL('functions/' + p, root));
const [home, adminMw, apiMw, data, moment, enter, enterGoogle] = await Promise.all(['index.js', 'admin/_middleware.js', 'api/admin/_middleware.js', 'api/admin/data.js', 'api/admin/moment.js', 'enter/index.js', 'enter/google.js'].map(fn));

const TEAM = 'test-team.cloudflareaccess.com', AUD = 'a'.repeat(64), SECRET = 's'.repeat(40);
const algo = { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256', modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) };
const good = await crypto.subtle.generateKey(algo, true, ['sign', 'verify']), evil = await crypto.subtle.generateKey(algo, true, ['sign', 'verify']);
const jwk = { ...await crypto.subtle.exportKey('jwk', good.publicKey), kid: 'k1' };
const b64 = v => Buffer.from(typeof v === 'string' ? v : JSON.stringify(v)).toString('base64url');
async function token(over = {}, { key = good.privateKey, head = {} } = {}) {
  const now = Math.floor(Date.now() / 1000);
  const body = b64({ alg: 'RS256', kid: 'k1', ...head }) + '.' + b64({ iss: 'https://' + TEAM, aud: [AUD], email: 'host@example.com', iat: now, nbf: now, exp: now + 600, ...over });
  return body + '.' + Buffer.from(await crypto.subtle.sign('RSASSA-PKCS1-v1_5', key, Buffer.from(body))).toString('base64url');
}

// Made-up guests
const H = 36e5, now = Date.now();
const r = (h, name, attending, count, diet = '', allergies = '', message = '', guests = '', phone = '', email = '') => ({ t: now - h * H, name, attending, count, diet, allergies, message, guests, phone, email });
const rsvps = [
  r(2, 'Sample Guest One', 'Yes', 4, 'No beef', '', 'Happy birthday! You taught all of us how to welcome people.', 'One, Two, Three, Four (6)', '021 000 0001', 'one@example.com'),
  r(5, 'Sample Guest Two', 'Yes', 7, 'Halal', 'Peanut allergy (one child)', 'Seventy years of kindness.\nWe cannot wait to dance with you.', '', '021 000 0002'),
  r(26, 'Sample Guest Three', 'No', 0, '', '', 'So sorry to miss it. Sending all our love from Jakarta.', '', '', 'three@example.com'),
  r(30, 'Sample Guest Four', 'Yes', 2, 'Vegetarian, No beef', '', '', '', '021 000 0004'),
  r(31, 'Sample Guest Four again', 'Yes', 2, 'Vegetarian', '', '', '', '+64 21 000 0004'),
  r(50, '<img src=x onerror=alert(1)>', 'Yes', 1, '', 'Gluten free', '<script>alert(1)</script>', '', '021 000 0006'),
  ...Array.from({ length: 11 }, (_, i) => r(60 + i * 9, 'Sample Family ' + (i + 1), 'Yes', 1 + i % 6, i % 4 ? '' : 'Vegetarian', '', i % 3 ? '' : 'Wishing you a beautiful evening and many more years.', '', '021 111 00' + (10 + i)))
];
const moments = Array.from({ length: 7 }, (_, i) => ({ id: 'fakephoto-000' + i, video: i === 3, guest: i % 3 ? 'Sample Guest ' + i : '', t: now - i * H, hidden: i === 5 }));
const PNG = 'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNkqPrfDwAEOQHnh2S0VAAAAABJRU5ErkJggg==';
let scriptCalls = 0;
const realFetch = globalThis.fetch;
globalThis.fetch = async (u, o) => {
  if (String(u) === `https://${TEAM}/cdn-cgi/access/certs`) return Response.json({ keys: [jwk] });
  if (String(u) !== 'https://script.test/exec') return realFetch(u, o);
  scriptCalls++;
  const d = JSON.parse(o.body);
  if (d.adminToken !== SECRET) return Response.json({ ok: false, status: 'denied' });
  if (d.action === 'admin_data') return Response.json({ ok: true, rsvps, moments, sheet: 'https://example.com/sheet', folder: 'https://example.com/folder' });
  if (d.action === 'admin_hide') { moments.find(m => m.id === d.id).hidden = d.hidden; return Response.json({ ok: true }); }
  if (d.action === 'admin_thumb') return Response.json({ ok: true, type: 'image/png', data: PNG });
};

const env = { ACCESS_TEAM: TEAM, ACCESS_AUD: AUD, APPS_SCRIPT_URL: 'https://script.test/exec', ADMIN_TOKEN: SECRET };
const TYPES = { '.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2' };
async function asset(url) {
  let p = new URL(url).pathname; if (p.endsWith('/')) p += 'index.html'; else if (!extname(p)) p += '.html';
  try { return new Response(await readFile(new URL('site' + p, root)), { headers: { 'Content-Type': TYPES[extname(p)] || 'application/octet-stream' } }); }
  catch { return new Response('Not found', { status: 404 }); }
}
// Small stand-in for how Cloudflare Pages routes requests.
async function route(request, e = env) {
  const p = new URL(request.url).pathname, d = {};
  const ctx = next => ({ request, env: { ...e, ASSETS: { fetch: asset } }, data: d, next });
  const page = () => asset(request.url);
  if (p === '/') return home.onRequestGet(ctx(page));
  if (p === '/admin' || p.startsWith('/admin/')) return adminMw.onRequest(ctx(page));
  if (p.startsWith('/api/admin/')) return apiMw.onRequest(ctx(async () => {
    const m = { '/api/admin/data': data, '/api/admin/moment': moment }[p];
    const h = m && (request.method === 'POST' ? m.onRequestPost : m.onRequestGet);
    return h ? h(ctx()) : new Response('', { status: 404 });
  }));
  if (p === '/enter') return enter.onRequestGet();
  if (p === '/enter/google') return enterGoogle.onRequestGet();
  return page();
}

if (process.argv[2] === 'serve') {
  http.createServer(async (q, s) => {
    const chunks = []; for await (const c of q) chunks.push(c);
    const res = await route(new Request('http://admin.localhost:8788' + q.url, { method: q.method, headers: { ...q.headers, 'Cf-Access-Jwt-Assertion': q.url === '/?signedout' ? '' : await token() }, body: chunks.length ? Buffer.concat(chunks) : undefined }));
    s.writeHead(res.status, Object.fromEntries(res.headers)); s.end(Buffer.from(await res.arrayBuffer()));
  }).listen(8788, '127.0.0.1', () => console.log('http://localhost:8788'));
} else {
  const get = (url, t, init = {}, e) => route(new Request(url, { ...init, headers: { ...init.headers, ...(t && { 'Cf-Access-Jwt-Assertion': t }) } }), e);
  const t = Math.floor(Date.now() / 1000), ok = await token();
  const bad = {
    'no token': '', 'junk': 'a.b.c', 'signed by someone else': await token({}, { key: evil.privateKey }), 'expired': await token({ exp: t - 5 }),
    'not valid yet': await token({ nbf: t + 900 }), 'other application': await token({ aud: ['b'.repeat(64)] }), 'other team': await token({ iss: 'https://x.cloudflareaccess.com' }),
    'no email': await token({ email: '' }), 'alg none': b64({ alg: 'none', kid: 'k1' }) + '.' + ok.split('.')[1] + '.', 'edited email': (([h, , s]) => [h, b64({ iss: 'https://' + TEAM, aud: [AUD], email: 'x@x.x', exp: t + 600 }), s].join('.'))(ok.split('.'))
  };
  let n = 0; const check = (name, a, b) => { assert.equal(a, b, name); n++; };
  for (const host of ['admin.graceprasad.com', 'graceprasad.com', '70.graceprasad.com', 'grace-prasad.pages.dev', 'x.grace-prasad.pages.dev'])
    for (const [why, tok] of Object.entries(bad)) {
      check(`${host} data, ${why}`, (await get(`https://${host}/api/admin/data`, tok)).status, 401);
      check(`${host} thumb, ${why}`, (await get(`https://${host}/api/admin/moment?id=fakephoto-0005`, tok)).status, 401);
      check(`${host} hide, ${why}`, (await get(`https://${host}/api/admin/moment`, tok, { method: 'POST', headers: { 'X-Dashboard': '1' }, body: '{"id":"fakephoto-0001","hidden":true}' })).status, 401);
      for (const f of ['', 'index.html', 'admin.js', 'admin.css', 'login', 'login.html']) check(`${host}/admin/${f}, ${why}`, (await get(`https://${host}/admin/${f}`, tok)).status, 404);
    }
  for (const tok of Object.values(bad)) for (const how of [tok && { 'Cf-Access-Jwt-Assertion': tok }, { Cookie: 'a=b; CF_Authorization=' + tok }]) {
    const text = await (await get('https://admin.graceprasad.com/', '', { headers: how || {} })).text();
    check('sign-in page instead of dashboard', [/Sign in with Google/.test(text), /guest dashboard/.test(text)].join(), 'true,false');
  }
  // The cookie only opens the empty page on "/". Guest details still need the token that the login itself adds.
  const cookie = { headers: { Cookie: 'CF_Authorization=' + ok } };
  check('dashboard with cookie', /guest dashboard/.test(await (await get('https://admin.graceprasad.com/', '', cookie)).text()), true);
  check('cookie alone, data', (await get('https://admin.graceprasad.com/api/admin/data', '', cookie)).status, 401);
  check('cookie alone, public address', (await get('https://graceprasad.com/api/admin/data', '', cookie)).status, 401);
  check('enter', (await get('https://admin.graceprasad.com/enter')).headers.get('Location'), '/');
  check('enter google', (await get('https://admin.graceprasad.com/enter/google')).headers.get('Location'), '/enter');
  // Handlers called without the login check in front of them still refuse
  const bare = { env, data: {} }, u = 'https://admin.graceprasad.com/api/admin/moment';
  check('bare data', (await data.onRequestGet({ ...bare, request: new Request(u) })).status, 502);
  check('bare thumb', (await moment.onRequestGet({ ...bare, request: new Request(u + '?id=fakephoto-0005') })).status, 404);
  check('bare hide', (await moment.onRequestPost({ ...bare, request: new Request(u, { method: 'POST', body: '{"id":"fakephoto-0001","hidden":true}' }) })).status, 502);
  check('nothing reached the script', scriptCalls, 0);
  for (const miss of ['ACCESS_TEAM', 'ACCESS_AUD']) check('unset ' + miss, (await get('https://admin.graceprasad.com/api/admin/data', ok, {}, { ...env, [miss]: undefined })).status, 401);
  check('unset ADMIN_TOKEN', (await get('https://admin.graceprasad.com/api/admin/data', ok, {}, { ...env, ADMIN_TOKEN: undefined })).status, 502);
  check('public home unchanged', await (await get('https://graceprasad.com/')).text(), await readFile(new URL('site/index.html', root), 'utf8'));
  const page = await get('https://admin.graceprasad.com/', ok);
  check('dashboard', page.status, 200); assert.match(await page.text(), /guest dashboard/); check('not cached', page.headers.get('Cache-Control'), 'private, no-store');
  const j = await (await get('https://admin.graceprasad.com/api/admin/data', ok)).json();
  check('data', j.rsvps.length, rsvps.length); check('who', j.me, 'host@example.com');
  check('change without dashboard header', (await get('https://admin.graceprasad.com/api/admin/moment', ok, { method: 'POST', body: '{"id":"fakephoto-0001","hidden":true}' })).status, 400);
  check('bad id', (await get('https://admin.graceprasad.com/api/admin/moment', ok, { method: 'POST', headers: { 'X-Dashboard': '1' }, body: '{"id":"../x","hidden":true}' })).status, 400);
  check('hide', (await get('https://admin.graceprasad.com/api/admin/moment', ok, { method: 'POST', headers: { 'X-Dashboard': '1' }, body: '{"id":"fakephoto-0001","hidden":true}' })).status, 200);
  check('hidden', moments[1].hidden, true);
  console.log(`${n} checks passed`);
}
