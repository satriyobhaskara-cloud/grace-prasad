// Cloudflare Access asks people to sign in before /enter answers. By then they are signed in, so show the dashboard.
export const onRequestGet = () => new Response(null, { status: 302, headers: { Location: '/', 'Cache-Control': 'no-store' } });
