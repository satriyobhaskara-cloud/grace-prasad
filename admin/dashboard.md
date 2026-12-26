# Private dashboard – admin.graceprasad.com

Guest numbers, the RSVP list, food needs, photos (Hide / Show) and birthday wishes, for the hosts only.

## Who can open it
admin.graceprasad.com opens on Grace's own sign-in page (`site/admin/login.html`, picture and styles in `site/assets/admin-*`). The sign-in itself is **Cloudflare Access**: press **Sign in with Google**, or *Use an emailed code instead*. Either way, only emails on the allow list get in.
Two Access applications, both with the same policy: **Grace 70 dashboard** covers all of admin.graceprasad.com except the public paths `/` and `/assets/*` (Edit → Destinations → Manage public paths). **Grace 70 Google button** covers only `/enter/google`, offers only Google and goes straight there.
Add or remove a person: Cloudflare → Zero Trust → Access controls → Applications → **Grace 70 dashboard** → policy → Emails (the other application shares the policy).
To use the Google button, that person must also be a test user: Google Cloud → project `graceprasad-com` → Google Auth Platform → Audience → Test users. The emailed code works without this.
The Google button is set up in Cloudflare → Zero Trust → Integrations → Identity providers → Google. Its client secret lives only there; if it is lost, add a new one in Google Auth Platform → Clients → **Cloudflare Access**.

## Using it
- **Overview**: people coming, and a room of tables where each dot is one person (out of 150). Touch a dot to see whose seat it is. *Worth a look* lists new replies, possible doubles and groups without names. *Copy for the caterer* copies the food needs as text. *Copy the RSVP link* copies the invitation link.
- **Guests**: search, filter and sort; tap a name to call, text, email or read the message. *Download list* gives a spreadsheet file, *Print* prints the list. To correct or delete a reply, use *Open the Sheet*.
- **Photos**: *Hide* moves the file to the Drive "Hidden" folder and closes its public link; it leaves the Moments Wall within about a minute. *Show* reverses it. Nothing is deleted. Open a photo to go through them one by one.
- **Wishes**: the birthday messages. *Show full screen* plays them one at a time, for reading aloud or a big screen.
- **New** marks replies that came in since the dashboard was last opened on that phone or computer.
- **Possible doubles** appears under Guests when two replies share a phone or email.
- "Up to N people" for food counts everyone in the families that ticked it, because the form asks per family.

## How it is protected
1. Cloudflare Access stands in front of everything on admin.graceprasad.com except the sign-in page and its pictures.
2. Our own code checks the signed Access token again on every address (`functions/_access.js`), so graceprasad.com/admin/, *.pages.dev and /api/admin/* give nothing away. If a setting is missing, everyone is refused.
3. The code that talks to Google refuses again if no signed-in email was found.
4. The Apps Script only answers admin calls that carry `ADMIN_TOKEN`.

The empty page design is public anyway (it is in this repo); guest details come only from /api/admin/*. No guest details and no secrets are in this public repo.

## Settings (once)
| Where | Name | Value |
|---|---|---|
| Cloudflare Pages → grace-prasad → Variables, Production | `ACCESS_TEAM` | `<team>.cloudflareaccess.com` |
| same | `ACCESS_AUD` | the AUD tag of the Access application |
| same, as a **secret** | `ADMIN_TOKEN` | copied from the Script property below |
| Apps Script → Project settings → Script properties | `ADMIN_TOKEN` | made by running `setupAdmin` once in Apps Script |

Then deploy `apps-script/Code.gs` as a new version (see backend-setup.md), and redeploy Pages so it picks up the variables.

## Code and tests
`site/admin/` (page), `functions/admin/`, `functions/api/admin/`, `functions/index.js`, end of `apps-script/Code.gs`.
`node tools/test-admin.mjs` checks the login wall; `node tools/test-admin.mjs serve` shows the dashboard with made-up guests on http://localhost:8788.
Changed admin.css or admin.js? Bump `?v=` in `site/admin/index.html`.
