# Project memory

## Product intent & audience

- Authenticated web app with user sign-up/sign-in console
- Supabase-backed authentication
- Deployed on Vercel

## Brand personality & voice

- Direct, troubleshooting-oriented tone

## Visual design & UX direction

- Sign-up form shows clear, specific error messages (weak-password, short-password, network failures) instead of generic catch-alls

## Decisions, constraints & rationale

- **Client-side password rule (sign-up form):** Requires 1 uppercase letter, 1 number, 1 special character (@, #, !, etc.) in any order; **no minimum length enforced** per user request
- Rationale: user wanted passwords like "User@1234" to pass regardless of sequence; length was not the actual blocker
- **Server-side password policy:** Supabase platform-level default (6-char min); cannot be changed via application code
- **Known deployment blocker:** Vercel sign-up fails when `VITE_SUPABASE_URL` and `VITE_SUPABASE_ANON_KEY` environment variables are missing — root cause of generic "We could not create your account" errors
- **Security note:** Allowing any-length passwords is a known risk acknowledged but implemented per user request

## Open questions & assumptions

- Vercel environment variables may still need to be added/redeployed by user
- Exact production error after adding env vars is unconfirmed
- User may revisit no-min-length password policy for production hardening
- Full Supabase project config and other auth flows (OAuth, reset, etc.) not yet explored