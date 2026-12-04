# Maison Zair — Pre-launch Checklist

## Content & claims (owner)
- [ ] Verify every technical specification; fill in all `[To be provided]` entries in Admin → The Ichthys → Specs, then tick "Confirmed".
- [ ] Confirm platinum fineness and hallmarks; dimensions and chain length; grading documentation.
- [ ] Replace every "Placeholder · Photograph forthcoming" frame with real photography/film (Admin upload fields).
- [ ] Write Making Of chapters III, V, VI and complete the owner notes in I, II, IV, VII. Describe only techniques actually used.
- [ ] Confirm the packaging details and that the inscription "i couldn't help but wonder…" is present (toggle Show Inscription off if not).
- [ ] Add contact email/phone/address; set availability status.
- [ ] Add captions (.vtt) and a text transcript for every uploaded video.

## Legal (owner + qualified counsel)
- [ ] Complete all bracketed placeholders in the Privacy Policy, Terms and Cookie Policy (entity, address, jurisdiction, retention, liability cap).
- [ ] Legal review completed; then clear the "Review notice" field and set the effective date and version.

## Technical
- [ ] Final domain configured (see DEPLOYMENT.md); robots.txt, sitemap.xml, llms.txt updated.
- [ ] Decide on AI-training crawlers (robots.txt section).
- [ ] Admin password changed from the seed value.
- [ ] Rich Results Test + Schema Markup Validator on /, /the-ichthys, /the-making-of.
- [ ] Lighthouse (mobile) on each page: performance, accessibility, best practices, SEO; verify LCP ≤ 2.5 s, CLS ≤ 0.1, INP ≤ 200 ms in the field.
- [ ] Upload images as WebP/AVIF at ≤ 2400 px for best performance.
- [ ] PWA: installability in Chrome/Edge (desktop + Android) and Safari "Add to Home Screen"; offline fallback loads; availability hidden when offline.
- [ ] Browsers: Chrome, Safari (macOS + iOS), Firefox, Edge; keyboard-only navigation; screen reader pass; reduced-motion setting.
- [ ] Submit an enquiry end-to-end on production and confirm it appears in Admin → Enquiries.
- [ ] Broken-link scan; Search Console + Bing Webmaster sitemaps submitted.
- [ ] Database backup schedule in place.
