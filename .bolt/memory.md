# Project memory

## Product intent & audience

- Authenticated web app with user sign-up/sign-in console
- Supabase-backed authentication
- Deployed on Vercel

## Brand personality & voice

- Direct, troubleshooting-oriented tone
- Prefers plain-language, honest error messages over technical jargon or misleading explanations
- Assistant addresses user casually ("bro"), user reciprocates — informal rapport is fine

## Visual design & UX direction

- Sign-up form shows clear, specific error messages (weak-password, short-password, network failures) instead of generic catch-alls
- Sign-in screen shows a banner notice at top when Supabase connection settings (env vars) are missing
- Endless blue loading screen with spinner: app detects missing config and never hangs on it
- Sign-in errors are categorized to guide diagnosis: "Incorrect email or password" vs. "couldn't reach sign-in server" (config) vs. setup banner
- Avoid error copy that blames user environment (e.g., "VPN or ad blocker") when cause is deployment/config

## Decisions, constraints & rationale

- **Client-side password rule (sign-up form):** Requires 1 uppercase letter, 1 number, 1 special character in any order; **no minimum length enforced** per user request (rationale: user wanted "User@1234"-style passwords; length was not the blocker)
- **Server-side password policy:** Supabase platform-level default (6-char min); cannot be changed via application code
- **Live-site auth failure root cause:** Vercel deployment missing `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`; adding env vars alone is insufficient — a **redeploy** is required afterward
- **Diagnostic method established:** When live-site sign-in fails, verify server-side health directly in Supabase (account exists, email confirmed, recent successful sign-in timestamps) before debugging app code — DB was confirmed healthy; no password reset flow exists yet, but assistant can update a password directly in the database on request
- **Security note:** Any-length passwords is a known risk acknowledged but implemented per user request

## Open questions & assumptions

- Awaiting from user: exact on-screen error message and email being used, to pick the fix path (wrong password vs. missing env vars/redeploy)
- User may not yet have redeployed after adding env vars; live sign-in won't work until both are done
- Post-fix production behavior unconfirmed
- No password reset flow built; assistant offered manual DB password updates as stopgap
- User may revisit no-min-length password policy for production hardening
- Full Supabase project config and other auth flows (OAuth, reset, etc.) not yet explored