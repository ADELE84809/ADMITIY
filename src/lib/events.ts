import { supabase, supabaseAnonKey } from './supabase'

type Action = 'vibex_verify' | 'vibex_claim' | 'hackathon_directory' | 'propose_hackathon'
type Result = { data: any; error: null } | { data: null; error: { message: string } }
const endpoint = 'https://admitiy-events.vercel.app/api/events'

export async function eventRequest(action: Action, args: Record<string, unknown> = {}): Promise<Result> {
  try {
    const headers: Record<string, string> = { 'Content-Type': 'application/json' }
    if (action === 'propose_hackathon' || action === 'vibex_claim') {
      const {
        data: { session },
      } = await supabase.auth.getSession()
      if (!session) return { data: null, error: { message: 'sign_in_required' } }
      headers.Authorization = 'Bearer ' + session.access_token
      headers.apikey = supabaseAnonKey
    }
    const response = await fetch(endpoint, {
      method: 'POST',
      headers,
      credentials: 'omit',
      redirect: 'error',
      referrerPolicy: 'no-referrer',
      body: JSON.stringify({ action, args }),
      signal: AbortSignal.timeout(15000),
    })
    const payload = await response.json()
    if (!response.ok) return { data: null, error: { message: payload.error || 'unavailable' } }
    return { data: payload.data, error: null }
  } catch {
    return { data: null, error: { message: 'unavailable' } }
  }
}
