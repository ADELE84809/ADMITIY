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

## Student directory and funding

The bundled college directory combines 2024 [NCES IPEDS](https://nces.ed.gov/ipeds/datacenter/DataFiles.aspx?gotoReportId=7&year=2024) data with [OpenAlex](https://openalex.org/) institution records. Admissions figures are historical where present. The external campus thumbnails use institution image references from Wikidata. Author, licence and [Wikimedia Commons](https://commons.wikimedia.org/wiki/Commons:Reusing_content_outside_Wikimedia) source links travel with each entry. A campus icon covers gaps or failed downloads. Review matches when refreshing data, particularly for institutions sharing names.

The funding catalogue is weighted toward [University of Sydney awards](https://www.sydney.edu.au/scholarships/international/bachelors-honours/general.html). Recheck eligibility and current application windows at the provider. Projects include [NASA citizen science](https://science.nasa.gov/citizen-science/) and [MIT's program directory](https://mitadmissions.org/apply/prepare/summer/). The account-scoped progress row holds XP, streaks, badge IDs and namespaced @v3: entries in the existing text[] for saved schools, awards and previously counted actions. The dashboard only displays public badge IDs. A per-account browser queue retries changes after reconnecting. The client uses updated_at for conditional writes and recalculates task totals from the account's checked tasks. The legacy session_id is a stable account identifier, never the sign-in token. The server still enforces ownership via user_id.

## Hackathons and certificates

The public routes /hackathons and /hackathons/vibex-codes-26 are prerendered. The event details follow [Unstop](https://unstop.com/hackathons/vibex-codes-26-globalyogacourse-1766232) with 16 November confirmed by the organiser. Anyone who signs in via an email link and confirms participation can claim. No attendance roster is checked. Anyone holding a verification link can see the issued name, date and identifier. Verification routes are excluded from the sitemap.

The standalone events-api directory deploys only to the separate admitiy-events Vercel project. Keep its private Blob store and sensitive ISSUANCE_SECRET connected to production. Keep the secret stable across deployments. Rotating it changes the one-per-address lookup. No certificate images, email strings or session tokens are stored by the events API. Each certificate is a create-only record whose path is derived from the normalised verified address. Reclaims load the same record. The free storage quota is shared. Check usage before a large event.

The issuing service verifies the session against Admitiy's existing Supabase Auth project and requires email OTP authentication. Password auto-confirmation is insufficient. Set the Auth Site URL to https://admitiy.com/ and allow the production root, /reset-password and /hackathons/vibex-codes-26. The certificate email requests the root URL and the app routes incoming magic links to the event. For an inbox link that would open localhost, copy a fresh unopened link into the verification form. It checks the project host and intended action, ignores redirect_to, and verifies through Supabase Auth. Keep verification values out of logs and use a configured SMTP sender for delivery beyond the project team. Test a link in a fresh browser before opening claims. An accepted send request does not establish delivery.

Authenticated submissions go into the private inbox/ folder in Blob, one per account per UTC day. Visitors without a session can send a draft to the publisher. To approve events, review the registration link and event text, then publish only the approved records as a JSON array in published.json at the store root. Keep existing approved records when adding new ones. The public endpoint reads that one file. Never publish the inbox or the private certificate folder.

Run npm ci --prefix events-api and npm run test:events for the service tests. Redeploy changes to the API separately from the site using the api/events.js handler and the events-api package and lock files. The frontend accepts only the fixed HTTPS service endpoint, and the API permits browser requests from the two Admitiy production origins.
