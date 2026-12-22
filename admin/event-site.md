# Grace's 70th birthday site – how it works

Updated 2026-12-21 · Rio / Claude

graceprasad.com is (for now) the event site for **Grace Prasad's 70th birthday**:
Sunday 7 February 2027, 6pm, 731 Great South Road, Papatoetoe, Auckland. Hosted by the Prasad kids. About 150 guests. English only.
Modelled on natal2026.kawanuanz.com (landing → Enter → menu tiles). Look = the printed invitation (`site/images/invitation.jpg`): black, gold glitter, rose-pink brush stroke, white script.

## Pages (`site/`)
| Address | What |
|---|---|
| `/` | Invitation-style landing + countdown + ENTER. On **70.graceprasad.com** it jumps to `/moments/` |
| `/event/` | Menu: RSVP, Order of Proceedings, Event Details, Share Moments, Moments Wall |
| `/rsvp/` | RSVP form → Google Sheet "Grace 70 – RSVPs" |
| `/programme/` | Order of proceedings (Christian Indonesian + Indian family). Highlights "Now" on the night |
| `/details/` | Date, venue + map + directions, dress code, gifts, the invitation image |
| `/share/` | Guests upload photos/videos (≤10 at a time, ≤30 MB each; big photos are shrunk in the phone first) → Google Drive folder "Grace 70 – Moments" |
| `/moments/` | The Moments Wall (also 70.graceprasad.com). Refreshes every minute. **Slideshow** button = full-screen for the projector; `/moments/?show` starts it automatically |

All pages are `noindex` (not in Google) – it's a private party.

## Editing text
- Page text lives in `tools/build.py`. Edit there, then run `python3 tools/build.py` (writes the HTML in `site/`).
- Styles: `site/assets/style.css`. Scripts: `site/assets/*.js`. Brush stroke: `site/assets/brush.svg`.
- After changing CSS/JS, bump `V` in `tools/build.py` so phones don't use old cached files.

## Deploy
- Push/merge to `main` → Cloudflare Pages project `grace-prasad` deploys to graceprasad.com automatically.
- Any other branch gets a preview at `https://<branch-name-with-dashes>.grace-prasad.pages.dev` (not public-facing).

## Backend (RSVP + Moments)
`functions/api/rsvp.js` and `functions/api/moments.js` (Cloudflare Pages Functions) forward to one **Google Apps Script** web app (`apps-script/Code.gs`) that writes the Sheet and the Drive folder. Setup steps: `admin/backend-setup.md`.
Until the backend URL is set, the RSVP form shows "Sorry, that did not send" and the wall says moments will appear later.

## Moderating the Moments Wall
- Every upload lands in Drive folder **Grace 70 – Moments** and shows on the wall within ~1 minute.
- To hide one: in Drive, move it into the **Hidden** subfolder (don't delete – keeps the KawanuaNZ "never delete" habit).

## Night-of checklist (7 Feb 2027)
- [ ] Projector laptop: open https://70.graceprasad.com → Slideshow (or `/moments/?show`)
- [ ] QR code on tables → https://graceprasad.com/share/ (make posters like the Natal ones)
- [ ] MC has the order of proceedings (`/programme/`, print button = browser print)
- [ ] Someone watches the Drive folder for anything to hide

## Live RSVP total (added 2026-12-22)
The RSVP page and the RSVP tile on the menu show "N people are coming so far" (sum of "Number attending" for Yes replies). It comes from /api/stats → Apps Script `stats_()` (totals only) and refreshes every 30 seconds. Delete a test or duplicate row in the Sheet and the number follows within a minute.
