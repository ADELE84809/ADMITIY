import {useAuth} from '../lib/AuthContext'
import EmailVerification from './EmailVerification'
import { useEffect, useRef, useState } from 'react'
import { ArrowRight, Eye, EyeOff, GraduationCap, Loader2, X } from 'lucide-react'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { describeAuthError } from '../lib/authErrors'

export type Mode = 'signin' | 'signup' | 'forgot' | 'update'
const labels = {
  signin: ['Welcome back', 'Sign in'],
  signup: ['Start your college plan', 'Create account'],
  forgot: ['Reset your password', 'Send reset link'],
  update: ['Choose a new password', 'Update password'],
}

export default function AccountDialog({ initial, onClose, invalidLink }: {
  initial: Mode
  onClose: () => void
  invalidLink: boolean
}) {
  const {startRecovery}=useAuth()
  const dialog = useRef<HTMLDialogElement>(null)
  const [mode, setMode] = useState(initial)
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [visible, setVisible] = useState(false)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState(invalidLink ? 'This link is invalid or expired. Request a new link.' : '')
  const [notice, setNotice] = useState('')
  const [resend, setResend] = useState(invalidLink)
  const newPassword = mode === 'signup' || mode === 'update'
  const requirements = [
    { label: '8 characters', met: password.length >= 8 },
    { label: 'Uppercase letter', met: /[A-Z]/.test(password) },
    { label: 'Number', met: /\d/.test(password) },
    { label: 'Symbol', met: /[^a-zA-Z0-9\s]/.test(password) },
  ]
  const redirect = import.meta.env.PROD ? 'https://admitiy.com' : window.location.origin

  useEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])
  useEffect(() => { dialog.current?.querySelector('input')?.focus() }, [mode])

  function change(next: Mode) {
    setMode(next)
    setPassword('')
    setVisible(false)
    setResend(false)
    setError('')
    setNotice('')
  }

  async function submit(again = false) {
    if (busy || !isSupabaseConfigured) return
    const address = email.trim()
    setError('')
    setNotice('')
    if (newPassword && !again && requirements.some(item => !item.met)) {
      setError('Include at least 8 characters, an uppercase letter, a number and a symbol.')
      return
    }
    setBusy(true)
    try {
      const options = { emailRedirectTo: redirect + '/' }
      if (again) {
        const { error } = await supabase.auth.resend({ type: 'signup', email: address, options })
        if (error) throw error
        setNotice('If confirmation is pending, check your email for a new link.')
      } else if (mode === 'forgot') {
        const { error } = await supabase.auth.resetPasswordForEmail(address, { redirectTo: redirect + '/reset-password' })
        if (error) throw error
        setNotice('If this email has an account, a reset link is on its way. Check your spam folder too.')
      } else if (mode === 'update') {
        const { error } = await supabase.auth.updateUser({ password })
        if (error) throw error
        setPassword('')
        setNotice('Password updated. You can now continue to your dashboard.')
      } else if (mode === 'signup') {
        const { data, error } = await supabase.auth.signUp({ email: address, password, options })
        if (error) throw error
        if (!data.session) {
          change('signin')
          setResend(true)
          setNotice('Check your inbox for a confirmation link. If you already have an account, sign in below.')
        }
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email: address, password })
        if (error) throw error
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : 'NetworkError'
      if (/email not confirmed/i.test(message)) setResend(true)
      setError(again || mode === 'forgot' ? 'Could not send a link. Check the address and try again in a minute.'
        : mode === 'update' ? 'Could not change the password. Try a different password or request a fresh reset link.'
        : describeAuthError(message, mode))
    } finally {
      setBusy(false)
    }
  }

  const complete = mode === 'update' && notice
  return (
    <dialog ref={dialog} aria-labelledby="account-title" className="account-panel m-auto w-[calc(100%-2rem)] rounded-3xl p-0 shadow-2xl backdrop:bg-slate-950/65 backdrop:backdrop-blur-sm"
      onCancel={e => { e.preventDefault(); if (!busy) onClose() }}
      onClick={e => { if (!busy && e.target === e.currentTarget) onClose() }}>
      <div className="account-grid">
        <aside className="account-photo">
          <img src="https://thumb.wikimedia.org/wikipedia/commons/thumb/2/23/University_of_Sydney_Main_Quadrangle.jpg/960px-University_of_Sydney_Main_Quadrangle.jpg" alt="" referrerPolicy="no-referrer" onError={e=>e.currentTarget.hidden=true}/>
          <div><span className="kicker text-blue-100">Study abroad</span>
            <p className="mt-3 text-4xl font-serif tracking-tight">Where will you study next?</p>
            <a href="https://commons.wikimedia.org/wiki/File:University_of_Sydney_Main_Quadrangle.jpg" className="block text-white/90 text-xs mt-6 underline underline-offset-4" target="_blank" rel="noreferrer">University of Sydney · Wikimedia Commons</a>
          </div>
        </aside>
        <div className="p-6 sm:p-9">

        <div className="flex items-center justify-between mb-6">
          <span className="inline-flex items-center gap-2 text-primary-700 font-semibold"><GraduationCap /> Admitiy</span>
          <button disabled={busy} onClick={onClose} className="p-3 -mr-2 rounded-full hover:bg-neutral-100" aria-label="Close"><X size={19}/></button>
        </div>
        <h2 className="font-serif text-3xl tracking-tight mb-2" id="account-title">{complete ? 'All set' : labels[mode][0]}</h2>
        <p className="text-sm leading-6 text-slate-600 mb-6">{mode==='signup'?'Create a free account to save drafts and build your college list.':mode==='signin'?'Sign in to pick up your plan where you left off.':mode==='forgot'?'Enter your email to request a reset link.':'Choose a password you haven’t used here before.'}</p>
        {notice && <p role="status" className="mb-4 bg-emerald-50 text-emerald-900 rounded-xl p-3 text-sm">{notice}</p>}
        {notice && mode==='forgot' && <div className="mb-4"><EmailVerification email={email} intent="recovery" onVerified={()=>{startRecovery();change('update')}}/></div>}
        {complete ? <button className="btn-primary w-full" onClick={onClose}>Continue</button> :
        <form onSubmit={e => { e.preventDefault(); void submit() }}>
          <fieldset disabled={busy} className="space-y-4 text-sm">
            {(mode === 'signin' || mode === 'signup') && <p className="text-xs leading-5 text-neutral-600">
              Admitiy stores your email in a private account directory for account administration.
              For removal, contact admitiy.founder@gmail.com.
            </p>}
            {mode !== 'update' && <label className="block font-medium">Email address
              <input name="email" autoComplete="email" type="email" required placeholder="you@example.com" className="input-field mt-1.5 font-normal" value={email}
                onChange={e => { setEmail(e.target.value); setError(''); setNotice('') }} />
            </label>}
            {mode !== 'forgot' && <div>
              <div className="flex items-center justify-between mb-1.5">
                <label htmlFor="account-password" className="font-medium">{mode === 'update' ? 'New password' : 'Password'}</label>
                {mode === 'signin' && <button type="button" className="text-primary-700" onClick={() => change('forgot')}>Forgot password?</button>}
              </div>
              <div className="relative">
                <input id="account-password" name="password" required className="input-field pr-12" value={password}
                  autoComplete={newPassword ? 'new-password' : 'current-password'} type={visible ? 'text' : 'password'}
                  aria-describedby={newPassword ? 'password-hint' : undefined} onChange={e => { setPassword(e.target.value); setError('') }} />
                <button type="button" aria-label={visible ? 'Hide password' : 'Show password'} onClick={() => setVisible(!visible)} className="absolute inset-y-0 right-0 px-3 text-neutral-600">
                  {visible ? <EyeOff size={18}/> : <Eye size={18}/>}
                </button>
              </div>
              {newPassword && <ul id="password-hint" className="mt-3 grid grid-cols-2 gap-x-2 gap-y-1 text-xs leading-5">
                {requirements.map(item => <li key={item.label} className={item.met ? 'text-emerald-700' : 'text-neutral-600'}>
                  <span aria-hidden>{item.met ? '✓ ' : '○ '}</span>
                  <span className="sr-only">{item.met ? 'Met ' : 'Required '}</span>{item.label}
                </li>)}
              </ul>}
            </div>}
            {error && <p role="alert" className="rounded-lg p-3 bg-red-50 text-red-800">{error}</p>}
            {!isSupabaseConfigured && <p role="alert">Account access is unavailable right now. You can still read the admissions guides.</p>}
            <button type="submit" disabled={!isSupabaseConfigured} className="btn-primary min-h-12 w-full flex items-center gap-2 justify-center disabled:opacity-60">
              {busy ? <><Loader2 className="animate-spin" size={16}/> Please wait…</> : <>{labels[mode][1]} <ArrowRight size={16}/></>}
            </button>
            {resend && mode === 'signin' && <button type="button" className="text-primary-700 w-full" disabled={!email.trim() || !isSupabaseConfigured} onClick={() => submit(true)}>Resend confirmation email</button>}
            {mode !== 'update' && <button type="button" className="block w-full text-primary-700 font-medium" onClick={() => change(mode === 'signin' ? 'signup' : 'signin')}>
              {mode === 'signin' ? 'New to Admitiy? Create an account' : 'Back to sign in'}
            </button>}
          </fieldset>
        </form>}
      </div>
      </div>
    </dialog>
  )
}
