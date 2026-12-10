export function describeAuthError(raw: string, mode: 'signin' | 'signup'): string {
  const msg = raw.toLowerCase()

  if (msg.includes('failed to fetch') || msg.includes('networkerror') || msg.includes('load failed')) {
    return "We couldn't reach the sign-in server. This usually means the site's server connection settings are missing or the service is temporarily down — it's not your internet. Try again in a few minutes."
  }
  if (msg.includes('invalid login')) {
    return 'Incorrect email or password. Please try again.'
  }
  if (msg.includes('email not confirmed')) {
    return 'Your email still needs to be confirmed. Check your inbox for the confirmation link.'
  }
  if (msg.includes('already registered') || msg.includes('already been registered')) {
    return 'An account with this email already exists. Try signing in instead.'
  }
  if (msg.includes('password should be at least')) {
    return 'Password is too short for the server. Try a longer password.'
  }
  // Weak / common password — Supabase checks against known breach lists and
  // pattern dictionaries. Match the various ways this error can be phrased.
  if (
    msg.includes('weak_password') ||
    msg.includes('weak password') ||
    (msg.includes('password') && (msg.includes('weak') || msg.includes('common') || msg.includes('breach') || msg.includes('compromised') || msg.includes('not strong') || msg.includes('too easy') || msg.includes('predictable') || msg.includes('dictionary')))
  ) {
    return 'That password is too common or easy to guess. Avoid sequential numbers (like 1234), repeated characters, and common words. Try a more unique password.'
  }
  if (msg.includes('rate limit') || msg.includes('too many')) {
    return 'Too many attempts. Please wait a few minutes and try again.'
  }
  if (msg.includes('unexpected token') || msg.includes('json')) {
    return 'The sign-in service is not responding correctly right now. Please try again shortly.'
  }
  return mode === 'signin'
    ? 'We could not sign you in. Please check your details and try again.'
    : 'We could not create your account. Please check your details and try again.'
}
