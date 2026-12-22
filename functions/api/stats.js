import { backend, json } from '../_backend.js';

// GET: RSVP totals only (replies, households coming, people coming). No names or contact details.
export async function onRequestGet({ env }) {
  const url = backend(env);
  if (!url) return json({ ok: false });
  try {
    const r = await fetch(url + '?action=stats', { redirect: 'follow' });
    const j = await r.json();
    if (!j.stats) return json({ ok: false });
    const s = j.stats, n = v => Math.max(0, parseInt(v, 10) || 0);
    return json({ ok: true, replies: n(s.replies), coming: n(s.coming), notComing: n(s.notComing), people: n(s.people) },
      200, { 'Cache-Control': 'public, max-age=15' });
  } catch {
    return json({ ok: false }, 502);
  }
}
