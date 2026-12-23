import { backend } from './_backend.js';

// Admin calls to the Apps Script carry their own secret (ADMIN_TOKEN), checked by the script as well.
export async function admin({ env, data }, action, body = {}) {
  // Second lock: no signed-in email means the login check did not run, so nothing is fetched.
  if (!data?.email) return { ok: false, error: 'signed-out' };
  const url = backend(env);
  if (!url || !env.ADMIN_TOKEN) return { ok: false, error: 'not-configured' };
  try {
    const r = await fetch(url, {
      method: 'POST', headers: { 'Content-Type': 'text/plain' }, redirect: 'follow',
      body: JSON.stringify({ ...body, action, token: env.APPS_SCRIPT_TOKEN || '', adminToken: env.ADMIN_TOKEN })
    });
    const j = await r.json();
    return j.ok ? j : { ok: false, error: j.status || 'backend' };
  } catch {
    return { ok: false, error: 'backend' };
  }
}
