# graceprasad.com – Changelog

- 2026-12-21 – Project started: folder structure + starter docs (brief, sitemap, brand, tech, tasks, content request). · Rio / Claude
- 2026-12-21 – Moved to Documents/Grace Prasad; added folders: images/originals, images/web, images/logo, design/references, seo, admin, archive. · Rio / Claude
- 2026-12-21 – Domain graceprasad.com registered by Rio at Namecheap (expires 2027-12-21); added Cloudflare connect steps to 04-tech-setup.md. · Rio / Claude
- 2026-12-21 – graceprasad.com added to Cloudflare; Namecheap nameservers switched to razvan/ximena.ns.cloudflare.com. Hosting decision: Cloudflare Pages. · Rio / Claude
- 2026-12-21 – Cloudflare Pages project grace-prasad linked to GitHub (main → site/); graceprasad.com + www attached; Always Use HTTPS on; www → root redirect. · Rio / Claude
- 2026-12-21 – Built Grace's 70th birthday event site in site/ (invitation look; menu, RSVP, order of proceedings, details, Share Moments upload, Moments Wall for 70.graceprasad.com). Backend: Cloudflare Pages Functions + Google Apps Script (Sheet + Drive). Docs: admin/event-site.md, admin/backend-setup.md, content/event-programme.md. · Rio / Claude
- 2026-12-21 – Hero title made clearer (Rio): bold sans "GRACE PRASAD" with "Celebrating the 70th Birthday of" instead of the script "is turning seventy"; page titles updated. · Rio / Claude
- 2026-12-21 – Big "70th" is now the largest element in the hero; "the Prasad kids" → "The Prasad Family" everywhere (Rio). · Rio / Claude
- 2026-12-21 – Home: ENTER moved right under the invitation line; date, venue and countdown bigger in a clear sans font (Rio). · Rio / Claude
- 2026-12-21 – RSVP asks "How many of your family will attend?" with buttons 1–7 (replaces adults/children); Sheet column "Number attending" (Rio). · Rio / Claude
- 2026-12-22 – Backend live: Apps Script "Grace 70 backend" authorised, setup() run (Sheet "Grace 70 – RSVPs" + Drive folder "Grace 70 – Moments"), deployed as web app (Anyone), URL set as Cloudflare Production variable APPS_SCRIPT_URL (kept out of this public repo). · Rio / Claude
- 2026-12-22 – Live RSVP total (Rio): "N people are coming so far" on the RSVP page and the RSVP menu tile, refreshed every 30s (totals only, no names). New /api/stats + Code.gs stats_() (needs Apps Script redeploy as a new version). · Rio / Claude
- 2026-12-22 – RSVP: the 1–7 family count (and names/diet) now show as soon as the page opens; hidden only if the guest declines (Rio). · Rio / Claude
- 2026-12-24 – Private dashboard for admin.graceprasad.com: guest numbers, RSVP list, food needs, photo Hide / Show, wishes. Login by Cloudflare Access, checked again in our own code. Docs: admin/dashboard.md. · Rio / Claude
- 2026-12-23 – Guest site polish (Rio: "beautiful UX"): Add to calendar (.ics + Google Calendar) on Event Details and after RSVP; quick-jump bar on Order of Proceedings; clearer sans text for details and programme notes; menu date/venue on two lines; tidier Share page spacing; links to programme/details after RSVP. · Rio / Claude
- 2026-12-26 – Dashboard redesign (Rio: "beautiful UX/UI"): the invitation brush stroke with the guest total, tables showing whose seat is whose, a "Worth a look" list, New marks, sorting, copy for the caterer, photo viewer with next/back, wishes full screen. · Rio / Claude
- 2026-12-26 – Guest site beauty pass (Rio): hero fades in with a gold sheen on ENTER; cards and tiles glide in on scroll; tiles get arrows; RSVP choices in clear font with a gold tick; gold confetti and a script "Thank you!" card after RSVP; friendly empty state on the Moments Wall; name fits inside the brush on all screens; footer ornament. Motion is off for people who turn off animations. · Rio / Claude
- 2026-12-26 – Dashboard: own sign-in page (Rio) with a birthday cake picture, Auckland time, "Sign in with Google" and the emailed code as a second way in. Guest details stay behind the same Cloudflare login. · Rio / Claude
