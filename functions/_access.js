// Checks the login that Cloudflare Access puts on admin.graceprasad.com.
// Every admin page and admin API call goes through this, on every address (graceprasad.com, *.pages.dev, ...),
// so nothing private is served without a valid, signed Access token. If the two variables are missing it refuses everyone.
//   ACCESS_TEAM = <team>.cloudflareaccess.com     ACCESS_AUD = the Access application's "AUD tag"
let keys = { team: '', at: 0, list: [] };

const bytes = s => Uint8Array.from(atob(s.replace(/-/g, '+').replace(/_/g, '/')), c => c.charCodeAt(0));
const part = s => JSON.parse(new TextDecoder().decode(bytes(s)));

async function keyFor(team, kid) {
  const age = Date.now() - keys.at;
  const known = keys.team === team && keys.list.find(k => k.kid === kid);
  if (known && age < 36e5) return known;
  if (keys.team !== team || age > 3e4) { // at most one refresh every 30s, so junk tokens can't hammer the key server
    const r = await fetch(`https://${team}/cdn-cgi/access/certs`);
    if (!r.ok) return null;
    keys = { team, at: Date.now(), list: (await r.json()).keys || [] };
  }
  return keys.list.find(k => k.kid === kid) || null;
}

// Returns the signed-in person's email, or null.
// On "/" the login itself does not run in front (that address shows the sign-in page), so there the same signed
// token is read from the cookie. It gets the very same checks.
export async function signedIn(request, env, fromCookie = false) {
  try {
    const team = env.ACCESS_TEAM, aud = env.ACCESS_AUD;
    const token = request.headers.get('Cf-Access-Jwt-Assertion')
      || (fromCookie && (request.headers.get('Cookie') || '').match(/(?:^|;\s*)CF_Authorization=([^;]+)/)?.[1]);
    if (!team || !aud || !token) return null;
    const [h, p, s, extra] = token.split('.');
    if (!s || extra !== undefined) return null;
    const head = part(h), claims = part(p), now = Date.now() / 1000;
    if (head.alg !== 'RS256') return null;
    const jwk = await keyFor(team, head.kid);
    if (!jwk) return null;
    const key = await crypto.subtle.importKey('jwk', { kty: jwk.kty, n: jwk.n, e: jwk.e }, { name: 'RSASSA-PKCS1-v1_5', hash: 'SHA-256' }, false, ['verify']);
    if (!await crypto.subtle.verify('RSASSA-PKCS1-v1_5', key, bytes(s), new TextEncoder().encode(`${h}.${p}`))) return null;
    if (claims.iss !== `https://${team}` || ![].concat(claims.aud).includes(aud)) return null;
    if (!(claims.exp > now) || claims.nbf > now + 60 || !claims.email) return null;
    return claims.email;
  } catch {
    return null;
  }
}

// Private pages: never cached, never framed, and only allowed to load what the dashboard needs.
export function lock(res) {
  const out = new Response(res.body, res);
  out.headers.set('Cache-Control', 'private, no-store');
  out.headers.set('X-Robots-Tag', 'noindex, nofollow');
  out.headers.set('X-Content-Type-Options', 'nosniff');
  out.headers.set('Referrer-Policy', 'no-referrer');
  out.headers.set('Content-Security-Policy', "default-src 'self'; img-src 'self' data: https://drive.google.com https://*.googleusercontent.com; frame-src https://drive.google.com; object-src 'none'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'");
  return out;
}
