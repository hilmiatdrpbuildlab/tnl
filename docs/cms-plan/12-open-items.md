# Decisions and open items

The proposals in this plan were approved on 30 September 2026 and are recorded below as decisions. What is still open is at the end: items that need an answer from TNL.

## Decided

| Item | Decision | Applies from |
| --- | --- | --- |
| Repo and Worker name | `tnl-website` | Phase 0 |
| Plans and cost | [Neon Free](https://neon.com/pricing) + the existing Cloudflare Workers Paid plan, so no new cost. Neon autoscaling capped at 0.25 CU; Neon usage e-mails turned on | Phase 0 |
| Object Storage in beta | Accepted. Safety net: a weekly copy of the `media` bucket to Cloudflare R2 (see [Media](04-media.md)) | Phase 0 |
| Backups | Nightly `pg_dump` to R2 with 30-day retention; the one free Neon snapshot is taken before every production migration (see [Security](08-security.md)) | Phase 0 |
| Neon branches | Previews share the `dev` branch; no branch per pull request (Free allows 10 branches) | Phase 0 |
| Hiding the test site | `noindex` and a blocking `robots.txt` on `*.workers.dev`. Preview URLs optionally behind Cloudflare Access | Phase 3 |
| Spam protection | Honeypot + Turnstile in invisible "managed" mode + rate-limit binding at 5 submissions per IP per 10 minutes | Phase 3 |
| Contact form reliability | The Brevo notification is sent before the row is written, so a sleeping or over-quota Neon never loses a message | Phase 3 |
| Required form fields | Voornaam, Email and Uw bericht required; Achternaam and Onderwerp optional | Phase 3 |
| Upload rules | Up to 10 MB accepted before scaling; scaled to 2400 px in the browser; JPEG, PNG, WebP only; no SVG; a clear Dutch error for anything refused (HEIC from a desktop, for example) | Phase 4 |
| Login code | 6 digits, valid 5 minutes, "resend" after 60 seconds, device trusted for 30 days | Phase 4 |
| Submission retention | 12 months, then deleted by the daily cron; CSV export in Berichten | Phase 6 |
| Security headers | HSTS (no preload until the real domain), `nosniff`, `Referrer-Policy`, `Permissions-Policy`, `frame-ancestors 'none'`; CSP through SvelteKit `kit.csp` in `hash` mode (see [Security](08-security.md)) | Phase 6 |
| Quality targets | Lighthouse mobile 90 / 100 / 100 (performance / accessibility / SEO) and LCP under 2.5 s | Phase 6 |
| Sender address | `noreply@tnlgroup.be` through Brevo with DKIM at GoDaddy. Reply-To `grouptnl@outlook.com` on login mail and the customer's e-mail on form notifications | Phase 3 |
| Notification recipient | `grouptnl@outlook.com` | Phase 3 |
| Instagram | `https://www.instagram.com/grouptnl` | Phase 2 |

## Still open (needs TNL)

- [ ] **DNS access at GoDaddy**, or someone at TNL to add Brevo's DKIM and verification records for `tnlgroup.be`. Needed by phase 3. `tnlgroup.be` already has a DMARC policy of `quarantine`, so mail from an unsigned sender on it would be quarantined.
- [x] **Company number.** TNL sent VAT number BE1022621213 (26 November 2026); the site shows BE 1022.621.213 (check digits valid).
- [x] **Facebook page URL.** TNL sent `https://www.facebook.com/share/1CctZ3XtTg/` (26 November 2026); set in the settings on `dev` and `main`.
- [ ] **Phone field.** Ask TNL whether the contact form should get an optional *Telefoon* field (garden customers often prefer a callback). Needed by phase 3.
- [ ] **Privacy notice.** The team drafts a short Dutch notice (what is collected, why, 12-month retention, contact); TNL approves it. Needed by phase 3.
- [ ] **Retention.** TNL confirms that 12 months fits their own obligations. Needed by phase 6.
- [ ] **Real content** through one checklist sent to TNL: reviews with the customers' permission (their Google Business Profile, if they have one), project details per photo set, figures they can back up, and whether they will write blog posts. Needed by phase 2.
- [x] **Prices (calculator).** TNL does not want online estimates: every project is different (26 November 2026). All 17 price lines are unpublished, so the menu link, the service-page buttons and the price data disappear, and `/prijs-berekenen` redirects to `/contact`. Publishing a line under *Prijzen* brings the calculator back.
- [x] **Google review link.** `https://g.page/r/CSbY8ojXALorEBM/review` (26 November 2026), set under *Instellingen*; shown in the footer and on the contact page. QR code and a printable A6 card in `docs/eigenaar/review-qr/`.
- [ ] **Booking retention.** Booking requests (*Boekingen*) hold customer names, addresses and phone numbers and are **not** deleted automatically, unlike contact messages. TNL decides how long to keep finished and cancelled bookings (with their accountant, for invoices), and the privacy notice says so.
- [ ] **Owner guides** in `docs/eigenaar/` (Dutch): Google reviews, online payments (Mollie), accounting link (Peppol). Each ends with "Wat wij van u nodig hebben". Payments and accounting are guides only; nothing is built until TNL has an account.
