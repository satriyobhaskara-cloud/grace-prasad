import { signedIn, lock } from './_access.js';

// "/" on admin.graceprasad.com is the private dashboard. Every other address gets the normal home page.
export async function onRequestGet({ request, env, next }) {
  const url = new URL(request.url);
  if (!url.hostname.startsWith('admin.')) return next();
  if (!await signedIn(request, env)) return lock(new Response('Please sign in at https://admin.graceprasad.com', { status: 403 }));
  return lock(await env.ASSETS.fetch(new URL('/admin/', url)));
}
