import { backend, json } from '../_backend.js';

// GET: list of shared photos/videos (cached briefly so 150 phones don't hammer Google)
export async function onRequestGet({ request, env, waitUntil }) {
  const url = backend(env);
  if (!url) return json({ items: [] });
  const cache = caches.default;
  const key = new Request(new URL('/api/moments?v=1', request.url).toString());
  const hit = await cache.match(key);
  if (hit) return hit;
  try {
    const r = await fetch(url + '?action=list', { redirect: 'follow' });
    const j = await r.json();
    const res = json({ items: Array.isArray(j.items) ? j.items : [] }, 200, { 'Cache-Control': 'public, max-age=20' });
    waitUntil(cache.put(key, res.clone()));
    return res;
  } catch {
    return json({ items: [], error: 'backend' }, 502);
  }
}

// POST: one file, base64 body; name/type/guest in headers
export async function onRequestPost({ request, env }) {
  const url = backend(env);
  if (!url) return json({ status: 'error', error: 'not-configured' }, 503);
  const type = (request.headers.get('X-File-Type') || '').slice(0, 80);
  if (!/^(image|video)\//.test(type)) return json({ status: 'type' }, 400);
  const dec = h => { try { return decodeURIComponent(request.headers.get(h) || ''); } catch { return ''; } };
  const data = await request.text();
  if (!data || data.length > 42 * 1024 * 1024) return json({ status: 'size' }, 413);
  try {
    const r = await fetch(url, {
      method: 'POST', headers: { 'Content-Type': 'text/plain' }, redirect: 'follow',
      body: JSON.stringify({ action: 'upload', token: env.APPS_SCRIPT_TOKEN || '', name: dec('X-File-Name').slice(0, 120), type, guest: dec('X-Guest').slice(0, 80), data })
    });
    const j = await r.json();
    return json({ status: j.ok ? 'saved' : (j.status || 'error') }, j.ok ? 200 : 502);
  } catch {
    return json({ status: 'busy' }, 502);
  }
}
