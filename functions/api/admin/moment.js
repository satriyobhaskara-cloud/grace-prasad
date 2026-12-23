import { json } from '../../_backend.js';
import { admin } from '../../_admin-backend.js';

const ID = /^[\w-]{10,100}$/;

// POST {id, hidden}: take a photo off the Moments Wall, or put it back.
export async function onRequestPost(ctx) {
  const { request } = ctx;
  let d;
  try { d = await request.json(); } catch { d = null; }
  if (!d || !ID.test(d.id) || typeof d.hidden !== 'boolean') return json({ ok: false, error: 'bad-request' }, 400);
  const j = await admin(ctx, 'admin_hide', { id: d.id, hidden: d.hidden });
  return json(j, j.ok ? 200 : 502);
}

// GET ?id=: small preview of a hidden photo (hidden photos have no public link any more).
export async function onRequestGet(ctx) {
  const id = new URL(ctx.request.url).searchParams.get('id') || '';
  if (!ID.test(id)) return json({ ok: false, error: 'bad-request' }, 400);
  const j = await admin(ctx, 'admin_thumb', { id });
  if (!j.ok || !/^image\/(png|jpeg|gif|webp)$/.test(j.type)) return json({ ok: false }, 404);
  return new Response(Uint8Array.from(atob(j.data), c => c.charCodeAt(0)), {
    headers: { 'Content-Type': j.type, 'Cache-Control': 'private, no-store', 'X-Content-Type-Options': 'nosniff' }
  });
}
