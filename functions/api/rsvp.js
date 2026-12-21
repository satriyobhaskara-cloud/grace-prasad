import { backend, json } from '../_backend.js';

const clip = (v, n) => String(v ?? '').trim().slice(0, n);

export async function onRequestPost({ request, env }) {
  const url = backend(env);
  if (!url) return json({ ok: false, error: 'not-configured' }, 503);
  let d;
  try { d = await request.json(); } catch { return json({ ok: false, error: 'bad-request' }, 400); }
  if (d.website) return json({ ok: true }); // honeypot: quietly ignore bots
  const rsvp = {
    action: 'rsvp', token: env.APPS_SCRIPT_TOKEN || '',
    name: clip(d.name, 120), phone: clip(d.phone, 40), email: clip(d.email, 160),
    attending: d.attending === 'yes' ? 'Yes' : d.attending === 'no' ? 'No' : '',
    count: Math.min(7, Math.max(0, parseInt(d.count, 10) || 0)), guests: clip(d.guests, 600),
    diet: (Array.isArray(d.diet) ? d.diet : []).map(x => clip(x, 30)).join(', '),
    allergies: clip(d.allergies, 300), message: clip(d.message, 1500),
    country: request.cf?.country || ''
  };
  if (!rsvp.name || !rsvp.attending || (!rsvp.phone && !rsvp.email)) return json({ ok: false, error: 'missing' }, 400);
  try {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'text/plain' }, body: JSON.stringify(rsvp), redirect: 'follow' });
    const j = await r.json();
    return json({ ok: !!j.ok }, j.ok ? 200 : 502);
  } catch {
    return json({ ok: false, error: 'backend' }, 502);
  }
}
