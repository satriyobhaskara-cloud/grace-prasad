import { json } from '../../_backend.js';
import { admin } from '../../_admin-backend.js';

// GET: every RSVP and every photo/video (shown and hidden), for the dashboard.
export async function onRequestGet(ctx) {
  const j = await admin(ctx, 'admin_data');
  return json(j.ok ? { ...j, me: ctx.data.email } : j, j.ok ? 200 : 502);
}
