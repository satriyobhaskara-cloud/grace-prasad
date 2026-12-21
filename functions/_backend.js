// The Google Apps Script web app that stores RSVPs (Google Sheet) and Moments (Google Drive).
// Set APPS_SCRIPT_URL as a Cloudflare Pages environment variable, or paste the /exec URL below.
export const FALLBACK_URL = '';
export const backend = env => env.APPS_SCRIPT_URL || FALLBACK_URL;
export const json = (obj, status = 200, extra = {}) =>
  new Response(JSON.stringify(obj), { status, headers: { 'Content-Type': 'application/json; charset=utf-8', 'Cache-Control': 'no-store', ...extra } });
