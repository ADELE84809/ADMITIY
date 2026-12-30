import { useRef, useState } from 'react'
import { verifyInPlace, type Intent } from '../lib/emailLink'

export default function EmailVerification({
  email,
  intent = 'email',
  onVerified,
}: {
  email: string
  intent?: Intent
  onVerified?: () => void
}) {
  const ref = useRef<HTMLInputElement>(null)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function verify() {
    if (busy || !ref.current) return
    const value = ref.current.value
    ref.current.value = ''
    setBusy(true)
    setError('')
    try {
      await verifyInPlace(value, email, intent)
      onVerified?.()
    } catch (e) {
      setError(e instanceof Error ? e.message : 'Please use your latest email.')
    } finally {
      setBusy(false)
    }
  }
  return (
    <div className="text-sm space-y-3 rounded-2xl bg-slate-50 border border-slate-200 p-4">
      <p className="font-semibold">Verify here without opening a new page</p>
      <p className="text-slate-600">
        In your email, hold or right-click the button and choose “Copy link”. Paste it here before opening it. If
        you received a code, enter that instead.
      </p>
      <label className="block">
        Email link or code
        <input
          className="input-field mt-1"
          type="password"
          autoComplete="one-time-code"
          spellCheck={false}
          ref={ref}
          maxLength={4096}
          disabled={busy}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault()
              void verify()
            }
          }}
        />
      </label>
      <button type="button" className="btn-primary w-full" onClick={verify} disabled={busy}>
        {busy ? 'Verifying…' : 'Verify email'}
      </button>
      {error && (
        <p className="text-rose-700" role="alert">
          {error}
        </p>
      )}
    </div>
  )
}
