import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { supabase, supabaseAnonKey } from '../lib/supabase'

type Usage = {
  day: string
  device: string
  visits: number
  features: Record<string, [number, number]>
  last: number
  sent: number
}
function read(key: string) {
  try {
    return localStorage.getItem(key)
  } catch {
    return null
  }
}

export default function Usage({ id }: { id: string }) {
  const { pathname } = useLocation()
  const pref = 'admitiy:usage:' + id
  const [enabled, set] = useState(() => read(pref) === 'yes')
  const feature = pathname.split('/')[1] || 'dashboard'
  useEffect(() => {
    if (!enabled || !['https://admitiy.com', 'https://www.admitiy.com'].includes(location.origin)) return
    const key = pref + ':daily'
    let lastInput = Date.now(),
      lastTick = lastInput,
      opened = false,
      busy = false,
      closed = false
    function get(): Usage {
      const day = new Date().toISOString().slice(0, 10)
      let data
      try {
        data = JSON.parse(read(key) || 'null')
      } catch {}
      if (data?.day === day) return data
      return {
        day,
        device: crypto.randomUUID().replace(/-/g, '').slice(0, 24),
        visits: 0,
        features: {},
        last: 0,
        sent: 0,
      }
    }
    function save(data: Usage) {
      try {
        localStorage.setItem(key, JSON.stringify(data))
      } catch {}
    }
    async function send() {
      const data = get()
      if (busy || read(pref) !== 'yes' || !data.last || data.last <= data.sent || Date.now() - data.sent < 120000)
        return
      busy = true
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession()
        if (session?.user.id !== id || read(pref) !== 'yes') return
        const { day, device, visits, features } = data
        const response = await fetch('https://admitiy-events.vercel.app/api/events', {
          method: 'POST',
          credentials: 'omit',
          redirect: 'error',
          referrerPolicy: 'no-referrer',
          keepalive: true,
          signal: AbortSignal.timeout(12000),
          headers: {
            'Content-Type': 'application/json',
            Authorization: 'Bearer ' + session.access_token,
            apikey: supabaseAnonKey,
          },
          body: JSON.stringify({ action: 'directory_record', args: { usage: { day, device, visits, features } } }),
        })
        if (response.ok && (await response.json()).data === true) {
          const latest = get()
          if (latest.device === device) {
            latest.sent = Math.max(data.last, latest.sent)
            save(latest)
          }
        }
      } catch {
        /* Retry at the next checkpoint without interrupting study. */
      } finally {
        busy = false
      }
    }
    function tick() {
      const now = Date.now(),
        delta = Math.min(5, Math.floor((now - lastTick) / 1000))
      lastTick = now
      if (closed || document.hidden || !document.hasFocus() || now - lastInput > 60000 || read(pref) !== 'yes')
        return
      const data = get(),
        pair = data.features[feature] || [0, 0]
      if (now - data.last > 1800000) {
        data.visits++
        opened = false
      }
      if (!opened) {
        pair[0]++
        opened = true
      }
      pair[1] += Math.max(0, delta)
      data.features[feature] = pair
      data.last = now
      save(data)
    }
    function active() {
      if (Date.now() - lastInput > 60000) lastTick = Date.now()
      lastInput = Date.now()
    }
    function visibility() {
      lastTick = Date.now()
      if (document.hidden) void send()
      else {
        active()
        tick()
      }
    }
    const events = ['keydown', 'pointerdown', 'scroll', 'focus']
    events.forEach((e) => window.addEventListener(e, active, true))
    document.addEventListener('visibilitychange', visibility)
    const start = setTimeout(tick, 50),
      timer = setInterval(tick, 5000),
      sync = setInterval(() => void send(), 600000)
    const first = setTimeout(() => void send(), 20000)
    return () => {
      closed = true
      clearTimeout(start)
      clearTimeout(first)
      clearInterval(timer)
      clearInterval(sync)
      events.forEach((e) => window.removeEventListener(e, active, true))
      document.removeEventListener('visibilitychange', visibility)
      if (opened) void send()
    }
  }, [feature, enabled, pref, id])
  if (feature !== 'dashboard') return null
  return (
    <label className="flex items-start gap-3 m-4 text-xs leading-5 text-neutral-600">
      <input
        className="mt-1"
        type="checkbox"
        checked={enabled}
        onChange={(e) => {
          try {
            localStorage.setItem(pref, e.target.checked ? 'yes' : 'no')
            if (!e.target.checked) localStorage.removeItem(pref + ':daily')
            set(e.target.checked)
          } catch {
            set(false)
          }
        }}
      />
      Optional · Share visits, feature opens and active time from this browser with Admitiy’s admin alongside my
      account email for usage and streak reports. Uncheck to stop future sharing.
    </label>
  )
}
