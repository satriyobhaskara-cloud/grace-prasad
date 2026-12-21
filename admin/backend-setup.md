# Backend setup – RSVPs (Google Sheet) + Moments (Google Drive)

One Google Apps Script web app does both. Uses Rio's Google account (or the family's). Free.

1. Go to https://script.google.com → **New project** → name it `Grace 70 backend`.
2. Delete the sample code, paste everything from `apps-script/Code.gs`, Save.
3. In the toolbar choose function **setup** → **Run** → allow access (Advanced → Go to project → Allow).
   It creates the Sheet **Grace 70 – RSVPs** (tabs RSVPs + Summary with totals) and the Drive folder **Grace 70 – Moments** (with a Hidden subfolder). Links are in the execution log.
4. **Deploy → New deployment → type: Web app** · Execute as: **Me** · Who has access: **Anyone** → Deploy. Copy the URL ending in `/exec`.
5. Cloudflare → Workers & Pages → `grace-prasad` → Settings → Variables and secrets → add **APPS_SCRIPT_URL** = that URL (Production and Preview) → redeploy (or paste it into `FALLBACK_URL` in `functions/_backend.js` and push).
6. Optional lock: Apps Script → Project settings → Script properties → `TOKEN` = long random text; Cloudflare secret **APPS_SCRIPT_TOKEN** = same text.
7. Test: send an RSVP at /rsvp/, upload a photo at /share/, check the Sheet, Drive and /moments/.

If you change `Code.gs` later: Deploy → Manage deployments → edit (pencil) → Version: New version → Deploy (the URL stays the same).

## 70.graceprasad.com
Cloudflare → Workers & Pages → `grace-prasad` → Custom domains → **Set up a custom domain** → `70.graceprasad.com` → Activate. (Cloudflare adds the DNS record itself.) The home page sends that address to the Moments Wall.
