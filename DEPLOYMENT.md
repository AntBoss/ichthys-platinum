# Maison Zair — Deployment Guide

## Architecture
- Frontend: React (CRA + craco), Tailwind, framer-motion, Lenis, react-helmet-async. PWA: `public/manifest.webmanifest`, `public/sw.js`, `public/offline.html`.
- Backend: FastAPI (`/api/*`), MongoDB, Emergent object storage for uploaded media.
- Content: all editable copy lives in `frontend/src/lib/defaults.js` (fallback) and is overridden by the owner's edits stored in MongoDB (`site_content`). Every save archives the previous version in `content_history`.

## Environment variables
Backend (`backend/.env`): `MONGO_URL`, `DB_NAME`, `FRONTEND_URL` (comma-separated allowed origins), `JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (seed only, used once), `EMERGENT_LLM_KEY` (object storage), `SITE_URL`, optional `INDEXNOW_KEY`.
Frontend (`frontend/.env`): `REACT_APP_BACKEND_URL`, `REACT_APP_SITE_URL` (canonical domain, e.g. https://zair.com).

## When the domain is confirmed
1. Set `REACT_APP_SITE_URL` and `SITE_URL` to the final domain, add it to `FRONTEND_URL`.
2. Replace `https://zair.com` in `public/robots.txt`, `public/sitemap.xml` and `public/llms.txt`.
3. Add Search Console / Bing verification meta tags in `public/index.html` (commented placeholders).
4. IndexNow: generate a key, set `INDEXNOW_KEY`, and add `public/<key>.txt` containing the key. Use Admin → Account → Notify IndexNow after meaningful updates.
5. Bump `VERSION` in `public/sw.js` on each release to roll caches.

## Hosting configuration (CDN / reverse proxy)
- Enforce HTTPS and HSTS. The API already sends HSTS, nosniff, frame-deny and referrer headers.
- Recommended Content-Security-Policy for the frontend host:
  `default-src 'self'; img-src 'self' data: blob: https://customer-assets-eiarnc6j.emergentagent.net <API host>; media-src 'self' <API host>; font-src https://fonts.gstatic.com; style-src 'self' 'unsafe-inline' https://fonts.googleapis.com; script-src 'self' https://assets.emergent.sh; connect-src 'self' <API host>; frame-ancestors 'none'`
- Serve `index.html` for unknown routes (SPA fallback). Unknown routes render a noindex 404 page; to return a true HTTP 404, configure the host with an explicit route list.
- Do not let bot-protection/WAF rules block Googlebot, Bingbot, OAI-SearchBot, PerplexityBot, Claude-SearchBot.

## Rendering for search
Public product facts are present in the static HTML (`index.html` noscript summary + Organization/WebSite JSON-LD). Per-page titles, canonicals, Open Graph and JSON-LD are injected client-side. For full server-rendered HTML of every page, add build-time prerendering (e.g. a headless prerender step over the sitemap URLs) or a prerender service at the CDN.

## Security & maintenance
- Admin: single owner account, bcrypt-hashed password, httpOnly JWT cookies (15 min access / 7 day refresh), 5-attempt lockout, origin checks on admin writes. Change the seeded password in Admin → Account immediately.
- Enquiries: server-side validation, honeypot + timing spam filter, 5 per IP per 10 min.
- Backups: schedule `mongodump` of the database daily; uploaded media are stored in object storage and referenced in the `media` collection.
- Dependency monitoring: run `yarn audit` and `pip-audit` before each release; enable GitHub Dependabot if the repo is pushed to GitHub.
