# Royal Cuts Grooming Lounge — Ghana

A sleek, mobile-first concept website for a men's barbershop & grooming lounge in Ghana. Built as a static site (no build step) with an obsidian-and-gold dark theme and an alabaster light mode.

## Highlights

- **Dark / Light theme toggle** — obsidian `#0B0D10` + brushed gold `#D4A359` by default; alabaster light mode persisted in `localStorage`.
- **Editorial hero** — live opening-hours badge, verified barbershop portrait, floating rating and signature-service cards.
- **Royal Menu with tabs** — 9 services across Haircuts & Fades, Beard & Shave, Dreadlocks & Braids, and VIP Facial & Grooming, with GHS pricing, durations and `+ Select Service` toggles.
- **Lookbook marquee** — seamless infinite horizontal reel that pauses on hover or focus, plus a pause/play control.
- **1-tap WhatsApp booking** — floating chair bar appears once a service is selected; the booking form validates date, time and name, then opens `wa.me/233246625602` with services, GHS estimate, date, time and optional note prefilled.
- **Location card** — Flagship Lounge, Ghana with hours, contact, payment info and stylized map art.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Semantic markup, inline SVG icon sprite, theme bootstrap script |
| `styles.css` | Design tokens, layout, animations, responsive + reduced-motion rules |
| `app.js` | Theme, mobile nav, scroll reveals, tilt, tabs, booking summary, WhatsApp handoff |

## Run locally

Open `index.html` directly in a browser, or serve the folder:

```bash
python3 -m http.server 8000
# then visit http://localhost:8000
```

## Publish with GitHub Pages

1. Push this repository to GitHub.
2. Go to **Settings → Pages**.
3. Under **Build and deployment**, choose **Deploy from a branch**, select `main` and `/ (root)`, then save.
4. Your site will be live at `https://<username>.github.io/barber-demo/`.

## Notes

- Service and lookbook photography is loaded from Unsplash; fonts (Cinzel, Playfair Display, Plus Jakarta Sans) from Google Fonts.
- The site is a concept demo. Copy, testimonials, ratings and opening hours are illustrative.
- Booking hands off to WhatsApp — no payment is taken on the site.
