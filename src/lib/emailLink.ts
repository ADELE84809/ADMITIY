import { createClient } from '@supabase/supabase-js'
import { supabase, supabaseUrl, supabaseAnonKey } from './supabase'

export type Intent = 'email' | 'recovery'
export function readEmailLink(value: string, project: string, intent: Intent) {
  const raw = value.trim()
  if (/^\d{6,10}$/.test(raw)) return { token: raw }
  const invalid = () => {
    throw Error('Use the original, unopened link or code from your latest email.')
  }
  let link: URL
  try {
    link = new URL(raw)
  } catch {
    return invalid()
  }
  if (
    link.origin !== new URL(project).origin ||
    link.pathname !== '/auth/v1/verify' ||
    link.username ||
    link.password ||
    link.hash
  )
    return invalid()
  const type = link.searchParams.get('type')
  if (intent === 'recovery' ? type !== 'recovery' : !['email', 'magiclink', 'signup'].includes(type || ''))
    return invalid()
  const hash = link.searchParams.get('token') || link.searchParams.get('token_hash')
  if (!hash || !/^[-_a-zA-Z0-9]{20,256}$/.test(hash)) return invalid()
  return { token_hash: hash }
}

// No redirects, third party URLs, local storage or telemetry for pasted values.
// Verify the address before changing the main browser session.
export async function verifyInPlace(input: string, address: string, intent: Intent) {
  const email = address.trim().toLowerCase()
  if (!email) throw Error('Enter the email address you used.')
  const credential = readEmailLink(input, supabaseUrl, intent)
  const transient = createClient(supabaseUrl, supabaseAnonKey, {
    auth: {
      storageKey: 'admitiy-verify-' + crypto.randomUUID(),
      persistSession: false,
      autoRefreshToken: false,
      detectSessionInUrl: false,
    },
  })
  const { data, error } = await transient.auth.verifyOtp(
    credential.token_hash
      ? { token_hash: credential.token_hash, type: intent }
      : { email, type: intent, token: credential.token! },
  )
  if (error || !data.session)
    throw Error(
      'This link or code has expired or was already opened. Request a new one and copy it before opening it.',
    )
  if (data.user?.email?.toLowerCase() !== email)
    throw Error('The address does not match the email. Request a new link for your own address.')
  const { error: signInError } = await supabase.auth.setSession({
    access_token: data.session.access_token,
    refresh_token: data.session.refresh_token,
  })
  if (signInError) throw Error('Sign-in could not finish. Please request a fresh email.')
}
