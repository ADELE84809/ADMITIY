# Project memory

## Product intent & audience

- Authenticated web app with user sign-up/sign-in console
- Supabase-backed authentication
- Deployed on Vercel

## Brand personality & voice

- Direct, troubleshooting-oriented tone
- Prefers plain-language, honest error messages over technical jargon or misleading explanations

## Visual design & UX direction

- Sign-up form shows clear, specific error messages (weak-password, short-password, network failures) instead of generic catch-alls
- Sign-in screen shows a banner notice at top when Supabase connection settings (env vars) are missing
- Endless blue loading screen with spinner: app now detects missing config and never hangs on it
- Avoid error copy that blames user environment (e.g., "VPN or ad blocker") when cause is deployment/config

## Decisions, constraints & rationale

- **Client-side password rule (sign-up form):** Requires 1 uppercase letter, 1 number, 1 special character (@, #, !, etc.) in any order; **no minimum length enforced** per user request
- Rationale: user wanted passwords like "User@1234" to pass regardless of sequence; length was not the actual blocker
- **Server-side password policy:** Supabase platform-level default (6-char min); cannot be changed via application code
- **Root cause of live-site auth failures confirmed:** Vercel deployment missing `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY`; causes network-style errors on all sign-in attempts (including existing accounts). Database itself is reachable/running.
- **Error messaging fix:** Replaced misleading "VPN or ad blocker" network error text with plain-language explanation pointing to missing deployment config
- **Security note:** Allowing any-length passwords is a known risk acknowledged but implemented per user request

## Open questions & assumptions

- User still needs to add the two env vars in Vercel settings and redeploy; sign-in on live site will not work until then
- Exact production behavior after env vars are added is unconfirmed
- User may revisit no-min-length password policy for production hardening
- Full Supabase project config and other auth flows (OAuth, reset, etc.) not yet explored