import { createContext, useContext, useState, useEffect, type ReactNode } from 'react'
import type { User } from '@supabase/supabase-js'
import { supabase, supabaseAnonKey, isSupabaseConfigured } from './supabase'

// One successful sync per account on this browser. Do not retain another email locally.
async function recordSignIn(id: string, token: string, updated: string | undefined) {
  if (location.origin !== 'https://admitiy.com' && location.origin !== 'https://www.admitiy.com') return
  const marker = 'admitiy:directory:v1:' + id
  const version = updated || '1'
  try {
    if (localStorage.getItem(marker) === version) return
  } catch { /* Storage may be disabled. The server also deduplicates. */ }
  try {
    const r = await fetch('https://admitiy-events.vercel.app/api/events', {
      method: 'POST', credentials: 'omit', redirect: 'error', referrerPolicy: 'no-referrer',
      headers: { 'Content-Type': 'application/json', Authorization: 'Bearer ' + token, apikey: supabaseAnonKey },
      body: JSON.stringify({ action: 'directory_record' }), signal: AbortSignal.timeout(12000)
    })
    if (r.ok && (await r.json()).data === true) localStorage.setItem(marker, version)
  } catch { /* Keep authentication independent of the directory. Retry at the next sign-in. */ }
}

type AuthContextType = {
  user: User | null
  loading: boolean
  recovering: boolean
  startRecovery: () => void
  finishRecovery: () => void
  signOut: () => Promise<void>
}

const AuthContext = createContext<AuthContextType | undefined>(undefined)

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [loading, setLoading] = useState(isSupabaseConfigured)
  const [recovering, setRecovering] = useState(false)

  useEffect(() => {
    if (!isSupabaseConfigured) return
    // INITIAL_SESSION also covers reloads. A second getSession can race sign-out.
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') setRecovering(true)
      if (!session) setRecovering(false)
      setUser(session?.user ?? null)
      setLoading(false)
      if (session?.user.email && !session.user.is_anonymous && (event === 'SIGNED_IN' || event === 'USER_UPDATED')) {
        void recordSignIn(session.user.id, session.access_token, session.user.updated_at)
      }
    })
    return () => data.subscription.unsubscribe()
  }, [])

  const signOut = async () => {
    const { error } = await supabase.auth.signOut({ scope: 'local' })
    if (error) throw error
  }

  return (
    <AuthContext.Provider value={{ user, loading, recovering, startRecovery: () => setRecovering(true), finishRecovery: () => setRecovering(false), signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) throw new Error('useAuth must be used within AuthProvider')
  return ctx
}
