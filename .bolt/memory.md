# Project memory

## Product intent & audience

- Authenticated web app with user sign-up/sign-in console (Supabase auth), deployed on Vercel
- Now also a content/SEO play: public blog targeting Indian students/parents navigating college admissions (IIT, NIT, private universities, SAT, JEE, studying abroad, scholarships)
- Blog strategy: controversial/debate-topic articles for traffic plus high-search evergreen guides; assumed domain is admitiy.com (unconfirmed)

## Brand personality & voice

- Direct, troubleshooting-oriented tone; plain-language, honest error messages over technical jargon
- Blog headlines are opinionated/provocative ("Why the IIT Hype Is Overrated") — brand leans bold, candid, myth-busting
- Assistant addresses user casually ("bro"); informal rapport is fine

## Visual design & UX direction

- Sign-up/sign-in forms show specific, categorized error messages (weak/short password, network failures, "Incorrect email or password" vs. config-related "couldn't reach sign-in server") — never generic catch-alls
- Missing Supabase env config surfaces as a setup banner on sign-in screen; app detects it and never hangs on a blue spinner screen
- Avoid error copy blaming user environment ("VPN or ad blocker") when the cause is deployment/config
- Landing page has Blog link in nav and a "From the Blog" section with three featured articles
- Blog article pages are crawlable without sign-in (no auth wall — required for SEO)

## Decisions, constraints & rationale

- **Client-side password rule:** 1 uppercase, 1 number, 1 special char in any order; no minimum length per user request (user wanted "User@1234"-style; length wasn't the blocker). Known security risk acknowledged.
- **Server-side password policy:** Supabase platform default (6-char min); can't change via app code
- **Live-site auth failure root cause:** Vercel missing `VITE_SUPABASE_URL` / `VITE_SUPABASE_ANON_KEY`; adding env vars requires a redeploy to take effect
- **Diagnostic method:** For live sign-in failures, verify server-side health directly in Supabase (account exists, email confirmed, sign-in timestamps) before debugging app code. No password reset flow exists; assistant can update a password directly in the DB on request.
- **SEO implementation:** Per-article title/description/social tags, Article structured data, sitemap.xml covering all 17 pages, robots.txt that allows blog and disallows app pages. Blog intentionally public/crawlable while app stays behind auth.
- User must submit sitemap in Google Search Console post-deploy for indexing

## Open questions & assumptions

- Actual domain unconfirmed (assumed admitiy.com); sitemap/links need updating if different
- User may not have redeployed after adding env vars; post-fix production auth behavior unconfirmed
- Awaiting user's exact on-screen error and email to pick fix path (wrong password vs. config)
- No password reset flow; manual DB password updates are the stopgap
- No-min-length password policy may be revisited for production hardening
- Other auth flows (OAuth, email verification UX) unexplored; blog content updates/new articles cadence undefined