import { json } from '../../_backend.js';
import { admin } from '../../_admin-backend.js';

// GET: every RSVP and every photo/video (shown and hidden), for the dashboard.
export async function onRequestGet({ env, data }) {
  const j = await admin(env, 'admin_data');
  return json(j.ok ? { ...j, me: data.email } : j, j.ok ? 200 : 502);
}
