# Project memory

## Product intent & audience

- Authenticated web app (Supabase auth) with public SEO blog for Indian students/parents navigating college admissions (IIT/NIT/private universities, JEE/NEET/CUET, SAT, studying abroad, scholarships); assumed domain admitiy.com (unconfirmed)
- Blog strategy: provocative/debate articles for traffic + high-search evergreen guides; now expanded to 26 long-form articles (~180+ min content) targeting top student searches
- New SEO depth layer: FAQ sections on articles (FAQ rich-result schema) to win expandable answer boxes; live search box + category filter chips on blog listing; sitemap at 27 URLs
- Long-tail focus (JoSAA strategy, FMGE pass rates, CUET general test) treated as fastest ranking wins vs. saturated head terms

## Brand personality & voice

- Direct, troubleshooting-oriented; plain-language, honest error messages over jargon
- Blog headlines opinionated/provocative, myth-busting tone ("Why the IIT Hype Is Overrated", "NEET vs JEE: Which Is Actually Harder?")
- Casual user rapport is fine; assistant also sets honest expectations (e.g., #1 rankings take weeks-to-months)

## Visual design & UX direction

- Specific, categorized auth error messages (weak/short password, network failure, wrong-credentials vs. config-related) — never generic catch-alls
- Missing Supabase env config surfaces as a setup banner on sign-in; app never hangs on a spinner screen
- Avoid error copy blaming user environment when cause is deployment/config
- Landing page: Blog nav link + "From the Blog" featured section; blog pages crawlable without sign-in (SEO)
- Blog listing UX: live search, category filter chips, keyword-rich intro content; articles use FAQ sections and per-article SEO tags

## Decisions, constraints & rationale

- Client-side password rule (1 uppercase, 1 number, 1 special char; no min length per user request) — known risk acknowledged; server policy is Supabase default (6-char min)
- Live auth failure root cause: Vercel missing `VITE_SUPABASE_URL`/`VITE_SUPABASE_ANON_KEY`; redeploy required after adding env vars
- Diagnose live sign-in failures server-side in Supabase first (account exists, email confirmed, timestamps) before app-code debugging; no password reset flow exists — manual DB password updates are the stopgap (credentials never stored in memory)
- SEO implementation: per-article title/description/social tags, Article + FAQ structured data, sitemap.xml (27 URLs), robots.txt allowing blog and disallowing app pages; blog public, app behind auth
- User must submit sitemap in Google Search Console post-deploy for indexing

## Open questions & assumptions

- Domain unconfirmed (assumed admitiy.com); sitemap/links need updating if different
- Whether user redeployed after adding env vars; post-fix production auth behavior unconfirmed
- No password reset flow; manual DB updates remain the stopgap
- No-min-length password policy may be revisited for production hardening
- OAuth / email verification UX unexplored; content update cadence undefined; actual Google ranking outcomes untracked yet