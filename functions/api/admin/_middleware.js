import { json } from '../../_backend.js';
import { signedIn } from '../../_access.js';

// Every /api/admin/* call needs the Access login. Changes must also come from the dashboard page itself.
export async function onRequest({ request, env, data, next }) {
  data.email = await signedIn(request, env);
  if (!data.email) return json({ ok: false, error: 'signed-out' }, 401);
  if (request.method !== 'GET' && request.headers.get('X-Dashboard') !== '1') return json({ ok: false, error: 'bad-request' }, 400);
  return next();
}
