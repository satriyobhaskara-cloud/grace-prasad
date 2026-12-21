# Tech setup – graceprasad.com

Status: **DNS + hosting set up (2026-12-21)** – email not set up yet.

## What's live (2026-12-21)
- Cloudflare Pages project `grace-prasad`, connected to GitHub repo satriyobhaskara-cloud/grace-prasad
  - Production branch `main`, no build command, output directory `site` → every push to main deploys automatically
  - URLs: grace-prasad.pages.dev, graceprasad.com, www.graceprasad.com (custom domains added)
- DNS: `@` and `www` CNAME → grace-prasad.pages.dev (proxied)
- SSL/TLS: Always Use HTTPS on
- Redirect rule: www.graceprasad.com → graceprasad.com (301)
- Leftover Namecheap email-forwarding MX/TXT records (eforward*.registrar-servers.com) – replace when Email Routing is set up
- Firebase project `graceprasad-com` exists but is not used (hosting = Cloudflare Pages)

## Domain facts (checked 2026-12-21 via public RDAP)
- Registrar: Namecheap – held in **Rio's** Namecheap account
- Registered: 2026-12-21 · Expires: 2027-12-21
- Nameservers: razvan.ns.cloudflare.com, ximena.ns.cloudflare.com (switched 2026-12-21; registry confirmed same day). Cloudflare zone added in Rio's account (Free plan).
- Status: clientTransferProhibited (normal registrar lock) · DNSSEC: off

## Proposed stack (same as KawanuaNZ, free)
| Part | Service | Notes |
|---|---|---|
| Domain | Namecheap (Rio's account) | Expires 2027-12-21 – turn on auto-renew |
| DNS | Cloudflare (Free) | Point nameservers to Cloudflare |
| Hosting | Cloudflare Pages | Upload zip of `site/` (same steps as KawanuaNZ) |
| Email | Cloudflare Email Routing | e.g. hello@graceprasad.com → Grace's inbox |
| Contact form | Formspree / Cloudflare form, or mailto link | Decide in brief |
| Analytics | Cloudflare Web Analytics | No cookies |

## Domain checklist
- [x] Is graceprasad.com registered? Yes – by Rio at Namecheap, 2026-12-21 (later: decide if Grace should own it)
- [ ] Registrar login stored safely (not in this folder)
- [x] Auto-renew on; renewal date: 2027-12-21
- [x] Nameservers → Cloudflare (2026-12-21)
- [x] HTTPS active; www → root redirect (2026-12-21)

## Connect steps (Namecheap → Cloudflare)
1. Cloudflare (Rio's account, same one as tranzitgroup.net) → Add a domain → `graceprasad.com` → Free plan.
2. Cloudflare shows two nameservers (e.g. `xxx.ns.cloudflare.com`). Copy them.
3. Namecheap → Domain List → graceprasad.com → Nameservers → **Custom DNS** → paste both → save (green tick).
4. Wait for Cloudflare's "domain is active" email (usually under an hour, can take up to 24h).
5. Cloudflare → SSL/TLS → Full; Edge Certificates → Always Use HTTPS on.
6. Workers & Pages → create Pages project (upload `site/`) → Custom domains → add `graceprasad.com` and `www.graceprasad.com`.
7. Rules → Redirect www → root (or root → www, pick one).
8. Email → Email Routing → enable → add `hello@graceprasad.com` → Grace's inbox (she must click the verify email).

## Accounts (no passwords here)
| Account | Login email | Owner |
|---|---|---|
| Registrar (Namecheap) | Rio's login | Rio |
| Cloudflare | … | … |

## Deploy steps
1. Edit files in `site/`.
2. Commit and push (or merge a PR) to `main` – Cloudflare Pages deploys automatically.
3. Add a line to CHANGELOG.md.
