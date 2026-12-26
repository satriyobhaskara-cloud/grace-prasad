import { signedIn, lock } from './_access.js';

// "/" on admin.graceprasad.com is the private dashboard, or the sign-in page for anyone not signed in.
// Every other address gets the normal home page.
export async function onRequestGet({ request, env, next }) {
  const url = new URL(request.url);
  if (!url.hostname.startsWith('admin.')) return next();
  const page = await signedIn(request, env, true) ? '/admin/' : '/admin/login';
  return lock(await env.ASSETS.fetch(new URL(page, url)));
}
