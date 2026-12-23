import { signedIn, lock } from '../_access.js';

// Dashboard files: only for signed-in people. Anyone else sees "not found".
export async function onRequest({ request, env, next }) {
  if (!await signedIn(request, env)) return lock(new Response('Not found', { status: 404 }));
  return lock(await next());
}
