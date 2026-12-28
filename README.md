# Admitiy

Admitiy uses React, Vite and Supabase. Use Node 22.12+ or Node 24. Run `npm ci`, `npm test`, then `npm run build`. Start development with `npm run dev`. Tests use simulated accounts and provider responses.

## Account settings

Copy the public variable names from `.env.production.example` into `.env.local` or the hosting environment. Supply `VITE_SUPABASE_URL` and either `VITE_SUPABASE_PUBLISHABLE_KEY` or the legacy `VITE_SUPABASE_ANON_KEY`. Rebuild after changing them. Public pages remain readable without these settings.

Set the Supabase Auth site URL to the production origin and allow the exact URLs `https://admitiy.com/` and `https://admitiy.com/reset-password` for confirmation and recovery. Add equivalent development URLs when needed. Test confirmation, sign-in, sign-out and recovery with a test account. Verify row-level access using two test accounts before release. The project expects the existing database, including user-owned rows keyed by `user_id` and tasks scoped through their parent roadmap.

## Gemini insights

The browser invokes `gemini-insights` with a signed-in user session. The Edge Function reads the **server-only** secret `GEMINI_API_KEY` first. It can also read the existing active `ai_settings` row keyed by that name. Ensure the table is inaccessible to public and authenticated database roles. Keep the service role and Gemini key out of Git and all Vite variables. An optional server secret `GEMINI_MODEL` selects the model.

The frontend build does not deploy Edge Functions. Deploy the updated function to the corresponding Supabase project separately with JWT verification enabled. Check one user-requested insight using a test profile. No additional database migration or imports are bundled here.

## Content updates

Edit `src/data/admissions.ts` to refresh SAT dates and the editorial scholarship selection. Update the review date after checking the linked providers. The directory combines these entries with remote listings. Unknown deadline formats stay visible for manual verification.

The new articles and updated guides live in `src/data/guides.ts`. Earlier posts live in `src/data/blogPosts.ts`. Preserve existing slugs when refreshing a guide. The build creates static HTML, canonical links, article metadata and `dist/sitemap.xml`. The four public ChatGPT pages retain their own routes. Private routes use `app.html` with a noindex directive.

For release checks, verify a direct visit to `/blog/ai-college-essay-cheating`, a filtered search on `/blog`, the signup link, `/sitemap.xml`, and `/chatgpt/privacy`. An unknown article should never inherit another article’s metadata.
