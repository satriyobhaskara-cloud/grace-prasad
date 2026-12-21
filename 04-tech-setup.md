# Tech setup – graceprasad.com

Status: **TO CHECK** – nothing set up yet (2026-12-21).

## Proposed stack (same as KawanuaNZ, free)
| Part | Service | Notes |
|---|---|---|
| Domain | Namecheap (or wherever it's registered) | Check owner + renewal date |
| DNS | Cloudflare (Free) | Point nameservers to Cloudflare |
| Hosting | Cloudflare Pages | Upload zip of `site/` (same steps as KawanuaNZ) |
| Email | Cloudflare Email Routing | e.g. hello@graceprasad.com → Grace's inbox |
| Contact form | Formspree / Cloudflare form, or mailto link | Decide in brief |
| Analytics | Cloudflare Web Analytics | No cookies |

## Domain checklist
- [ ] Is graceprasad.com registered? By whom? (Grace should be the owner)
- [ ] Registrar login stored safely (not in this folder)
- [ ] Auto-renew on; renewal date: …
- [ ] Nameservers → Cloudflare
- [ ] HTTPS active; www → root redirect

## Accounts (no passwords here)
| Account | Login email | Owner |
|---|---|---|
| Registrar | … | … |
| Cloudflare | … | … |

## Deploy steps (when site is ready)
1. Edit files in `site/`.
2. Zip the contents of `site/` (not the folder).
3. Cloudflare → Workers & Pages → project → Create deployment → upload → Deploy.
4. Add a line to CHANGELOG.md.
