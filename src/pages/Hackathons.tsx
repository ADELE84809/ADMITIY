import EmailVerification from '../components/EmailVerification'
import { useEffect, useState, type FormEvent } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { ArrowUpRight, ArrowLeft, BadgeCheck, CodeXml, Plus, Mail, CalendarDays } from 'lucide-react'
import { useAuth } from '../lib/AuthContext'
import { eventRequest } from '../lib/events'
import { supabase, isSupabaseConfigured } from '../lib/supabase'
import PublicHeader from '../components/PublicHeader'
import VibeCertificate, { NightSky, type Receipt } from '../components/VibeCertificate'
import '@fontsource/space-grotesk/latin-700.css'
import './Hackathons.css'

const source = 'https://unstop.com/hackathons/vibex-codes-26-globalyogacourse-1766232'
const vibex = '/hackathons/vibex-codes-26'
const contact = 'admitiy.founder@gmail.com'
const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/i
type Listing = {
  id: string
  title: string
  venue: string
  event_date: string
  details: string
  host: string
  registration: string
}
type Status = 'checking' | 'ready' | 'unavailable'
const dateText = (iso: string) =>
  new Date(iso + 'T12:00:00').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })

export default function Hackathons() {
  const { user } = useAuth()
  const { pathname, hash } = useLocation()
  const { id } = useParams()
  const detail = pathname.replace(/\/+$/, '') === vibex
  const [status, setStatus] = useState<Status>('checking')
  const [events, setEvents] = useState<Listing[]>([])
  useEffect(() => {
    if (id) return
    let active = true
    async function refresh() {
      if (!isSupabaseConfigured) {
        setStatus('unavailable')
        return
      }
      const { data, error } = await eventRequest('hackathon_directory')
      if (active) {
        setStatus(error ? 'unavailable' : 'ready')
        setEvents(data || [])
      }
    }
    refresh().catch(() => {
      if (active) setStatus('unavailable')
    })
    return () => {
      active = false
    }
  }, [id])
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash, pathname, status])
  return (
    <div className="min-h-screen bg-white">
      <PublicHeader signedIn={!!user} />
      <main id="content" className="event-page public-width pt-8 sm:pt-14 pb-16">
        {(detail || id) && (
          <Link to="/hackathons" className="inline-flex gap-2 items-center mb-6 font-medium text-blue-700">
            <ArrowLeft size={17} />
            All hackathons
          </Link>
        )}
        {id ? (
          <Verify key={id} id={id} />
        ) : detail ? (
          <EventDetail status={status} />
        ) : (
          <>
            <div className="flex flex-wrap gap-5 items-end justify-between mb-8">
              <div>
                <p className="kicker text-blue-700 flex items-center gap-2">
                  <CodeXml size={18} /> Student community
                </p>
                <h1 className="text-5xl sm:text-6xl mt-3 tracking-tighter">Hackathons</h1>
                <p className="text-slate-600 mt-3">
                  Find a build challenge or bring your event to Admitiy students.
                </p>
              </div>
              <a className="btn-primary flex gap-2 items-center" href="#list">
                <Plus size={18} />
                List a hackathon
              </a>
            </div>
            {events
              .filter((e) => new Date(e.event_date + 'T23:59:59') >= new Date())
              .map((e) => (
                <Community key={e.id} data={e} />
              ))}
            <div className="relative isolate overflow-hidden rounded-3xl text-white bg-[#080c29]">
              <svg
                className="absolute inset-0 size-full -z-10"
                viewBox="0 0 1200 800"
                preserveAspectRatio="xMaxYMax slice"
                aria-hidden="true"
              >
                <NightSky prefix="directory" />
              </svg>
              <div className="bg-gradient-to-r from-[#080c29] via-[#080c29ee] to-transparent p-6 sm:p-12 lg:p-16">
                <p className="text-cyan-200 font-mono text-sm tracking-widest uppercase">Admitiy presents</p>
                <h2 className="text-4xl sm:text-6xl lg:text-7xl mt-5 tracking-tighter text-transparent bg-clip-text bg-gradient-to-r from-white via-cyan-200 to-fuchsia-300 w-fit">
                  VibeX Codes ’26
                </h2>
                <p className="mt-4 text-indigo-100">16 November 2026 · Online · Ended</p>
                <div className="flex flex-wrap gap-3 mt-9">
                  <Link
                    className="bg-white rounded-xl px-5 py-3 font-semibold text-indigo-950"
                    to={vibex + '#claim'}
                  >
                    Get your certificate
                  </Link>
                  <Link
                    className="inline-flex gap-2 items-center px-4 py-3 font-semibold bg-indigo-950/80 rounded-xl border border-white/30"
                    to={vibex}
                  >
                    Event recap <ArrowUpRight size={19} />
                  </Link>
                </div>
              </div>
            </div>
            {events
              .filter((e) => new Date(e.event_date + 'T23:59:59') < new Date())
              .map((e) => (
                <Community key={e.id} data={e} />
              ))}
            <Proposal status={status} />
          </>
        )}
      </main>
    </div>
  )
}

function Community({ data: e }: { data: Listing }) {
  return (
    <article id={e.id} className="rounded-2xl my-5 border p-6 sm:p-8 break-words">
      <p className="flex gap-2 items-center text-sm text-blue-800">
        <CalendarDays size={18} />
        {dateText(e.event_date)} · {e.venue}
      </p>
      <h2 className="mt-3 text-3xl tracking-tight">{e.title}</h2>
      <p className="text-slate-600">Hosted by {e.host}</p>
      <p className="my-4 max-w-3xl">{e.details}</p>
      {e.registration.startsWith('https://') && (
        <a
          href={e.registration}
          rel="noopener noreferrer nofollow ugc"
          target="_blank"
          className="text-blue-700 font-medium inline-flex items-center gap-1"
        >
          Official event page <ArrowUpRight size={17} />
        </a>
      )}
      <a href={'#' + e.id} className="ml-6 underline text-slate-600 text-sm">
        Permalink
      </a>
    </article>
  )
}

function Proposal({ status }: { status: Status }) {
  const { user } = useAuth()
  const [result, setResult] = useState('')
  const [busy, setBusy] = useState(false)
  const [draft, setDraft] = useState('')
  const emailOnly = status === 'unavailable' || !user
  async function send(ev: FormEvent<HTMLFormElement>) {
    ev.preventDefault()
    const form = ev.currentTarget
    const input = Object.fromEntries(new FormData(form).entries()) as Record<string, string>
    const args = Object.fromEntries(Object.entries(input).map(([key, value]) => [key, value.trim()]))
    if (
      !/^https:\/\/[A-Za-z0-9.-]+\.[A-Za-z]{2,}(\/[^\s]*)?$/.test(args.event_url) ||
      args.description.length < 30 ||
      args.event_title.length < 3 ||
      args.organiser.length < 2 ||
      args.location_label.length < 2
    ) {
      setResult(
        'Check the title, organiser, location and HTTPS link. Include at least 30 characters about the event.',
      )
      return
    }
    const mail =
      'mailto:' +
      contact +
      '?subject=' +
      encodeURIComponent('List a hackathon · ' + args.event_title) +
      '&body=' +
      encodeURIComponent(
        [
          args.event_title,
          args.organiser,
          args.starts,
          args.location_label,
          args.event_url,
          args.description,
        ].join('\n\n'),
      )
    if (emailOnly) {
      setDraft(mail)
      setResult('Review your draft in your email app and send it for approval.')
      return
    }
    setBusy(true)
    try {
      const { error } = await eventRequest('propose_hackathon', args)
      if (error) {
        if (error.message === 'daily_limit') {
          setResult('One submission per account per day. Try again tomorrow.')
          return
        }
        throw error
      }
      setResult('Submitted for review. Approved events appear here.')
      form.reset()
    } catch {
      setResult('Submission unavailable. You can email a draft instead.')
      setDraft(mail)
    } finally {
      setBusy(false)
    }
  }
  const now = new Date()
  return (
    <section id="list" className="grid lg:grid-cols-[1fr_1.5fr] gap-7 lg:gap-16 mt-14 pt-10 border-t">
      <div>
        <p className="kicker text-blue-700">For organisers</p>
        <h2 className="text-3xl sm:text-4xl tracking-tight mt-3">List a hackathon</h2>
        <p className="mt-4 text-slate-600 leading-7">
          Share the challenge, who can enter and the official registration page. We review each listing before
          publishing. Keep personal contact details out of the description.
        </p>
        {emailOnly && (
          <p className="mt-4 text-sm text-slate-600">
            Send your listing to {contact} for review.
            {status === 'ready' && (
              <>
                {' '}
                Or{' '}
                <Link className="underline text-blue-700" to="/signin?from=hackathons">
                  sign in to submit here
                </Link>
                .
              </>
            )}
          </p>
        )}
      </div>
      <form
        onSubmit={send}
        onChange={() => {
          setDraft('')
          setResult('')
        }}
        className="grid sm:grid-cols-2 gap-4"
      >
        <label>
          Event name
          <input className="input-field" name="event_title" minLength={3} maxLength={90} required />
        </label>
        <label>
          Organiser
          <input className="input-field" name="organiser" minLength={2} maxLength={80} required />
        </label>
        <label>
          Start date
          <input
            className="input-field"
            type="date"
            name="starts"
            required
            min={new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10)}
          />
        </label>
        <label>
          Location
          <input
            className="input-field"
            name="location_label"
            placeholder="Online or city"
            minLength={2}
            maxLength={80}
            required
          />
        </label>
        <label className="sm:col-span-2">
          Registration page
          <input
            className="input-field"
            type="url"
            name="event_url"
            required
            maxLength={500}
            placeholder="https://…"
          />
        </label>
        <label className="sm:col-span-2">
          Challenge and eligibility
          <textarea
            rows={4}
            required
            minLength={30}
            maxLength={500}
            name="description"
            className="input-field"
            placeholder="30–500 characters"
          />
        </label>
        <div className="sm:col-span-2 flex flex-wrap items-center gap-4">
          {!draft ? (
            <button className="btn-primary" disabled={busy || status === 'checking'}>
              {busy ? 'Submitting…' : emailOnly ? 'Prepare email' : 'Submit for review'}
            </button>
          ) : (
            <a href={draft} className="btn-primary inline-flex gap-2 items-center">
              <Mail size={18} />
              Open email draft
            </a>
          )}
          <p role="status" className="text-sm text-slate-700">
            {result}
          </p>
        </div>
      </form>
    </section>
  )
}

function EventDetail({ status }: { status: Status }) {
  const { user } = useAuth()
  return (
    <>
      <p className="kicker text-blue-700">Admitiy · Registration closed</p>
      <h1 className="text-5xl sm:text-7xl tracking-tighter mt-2">VibeX Codes ’26</h1>
      <p className="mt-4 text-slate-600">16 November 2026 · Discord · Free entry · Teams of 1–4</p>
      <section id="claim" className="grid lg:grid-cols-[1.65fr_1fr] gap-8 my-9 items-center">
        <Claim key={user?.id || 'visitor'} status={status} />
      </section>
      <section className="border-t pt-9 grid md:grid-cols-2 gap-8 leading-7 text-slate-700">
        <div>
          <h2 className="text-2xl mb-3">The challenge</h2>
          <p>
            Admitiy’s 12-hour online hackathon brought together first-time coders and experienced builders.
            Students could form teams across colleges and disciplines. Unstop recorded 1,524 registrations before
            entry closed on 7 November at 9 am IST.
          </p>
          <p className="mt-3">
            The Discord briefing ran from 9 am to noon IST. Teams had until 9 pm to share a working project or
            repository, a short explanation and a demo or screenshots. They had to build during the event, credit
            licensed materials and disclose earlier work and AI assistance.
          </p>
        </div>
        <div>
          <h2 className="text-2xl mb-3">Judging and awards</h2>
          <p>
            Judges considered how useful the idea was, what was original, how it worked and how clearly the team
            explained it. Results were scheduled for 19 November at 8:50 pm IST.
          </p>
          <p className="mt-3">
            Unstop listed a winner’s certificate and conditional sponsor credits. These included up to $30,000 in
            Koyeb credits for eligible first and second place startups, $1,000 in ImageKit credits for third place
            and up to $2,400 in Langfuse credits for the top 100. Sponsor terms apply.
          </p>
          <a
            className="inline-flex gap-2 items-center text-blue-700 mt-4 font-medium"
            href={source}
            target="_blank"
            rel="noopener noreferrer"
          >
            Original Unstop listing <ArrowUpRight size={17} />
          </a>
        </div>
      </section>
    </>
  )
}

function Claim({ status }: { status: Status }) {
  const { user, loading } = useAuth()
  const [email, setEmail] = useState(user?.email || '')
  const [name, setName] = useState('')
  const [verified, setVerified] = useState(false)
  const [receipt, setReceipt] = useState<Receipt>()
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [sent, setSent] = useState(false)
  useEffect(() => {
    if (status !== 'ready' || !user) return
    let active = true
    setBusy(true)
    eventRequest('vibex_claim', { full_name: null }).then(({ data, error }) => {
      if (!active) return
      if (!error) {
        setVerified(true)
        if (data) setReceipt(data)
      } else if (!error.message.includes('email_link_required'))
        setMessage('Couldn’t retrieve your certificate. Try again shortly.')
      setBusy(false)
    })
    return () => {
      active = false
    }
  }, [status, user])
  async function submit(e: FormEvent) {
    e.preventDefault()
    if (busy) return
    setBusy(true)
    setMessage('')
    try {
      if (!verified) {
        const { error } = await supabase.auth.signInWithOtp({
          email: email.trim(),
          options: { emailRedirectTo: 'https://admitiy.com/' },
        })
        if (error) throw error
        setSent(true)
      } else {
        if (!name.trim()) {
          setMessage('Enter your name.')
          return
        }
        const { data, error } = await eventRequest('vibex_claim', { full_name: name.trim() })
        if (error || !data) throw error
        setReceipt(data)
      }
    } catch (err) {
      const error = err as { message?: string; status?: number } | null
      if (error?.message?.includes('email_link_required')) {
        setVerified(false)
        setSent(false)
        setMessage('Verify your address again to continue.')
      } else
        setMessage(
          error?.message?.includes('invalid_participant')
            ? 'Use your name without links or special formatting.'
            : error?.status === 429
              ? 'Please wait before requesting another link.'
              : verified
                ? 'Couldn’t issue your certificate. Please retry.'
                : 'Couldn’t send the email. Please retry or contact ' + contact + '.',
        )
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <VibeCertificate name={name} receipt={receipt} />
      <div>
        <h2 className="text-3xl tracking-tight">
          {receipt ? 'Your certificate' : 'Certificate of participation'}
        </h2>
        {receipt ? (
          <>
            <p className="mt-3">
              Issued to <strong className="break-words">{receipt.name}</strong>. Request a new link with the same
              email to download this copy again.
            </p>
            <Link className="inline-block mt-4 text-blue-700 underline" to={'/certificate/' + receipt.id}>
              Check this certificate
            </Link>
          </>
        ) : (
          <>
            <p className="mt-3 text-slate-600">
              One certificate per verified email. Returning participants can retrieve their original copy.
            </p>
            {status === 'unavailable' ? (
              <div className="mt-4">
                <p className="text-sm text-slate-600">
                  Online issuance is currently unavailable. Preview your name below or contact{' '}
                  <a className="underline" href={'mailto:' + contact}>
                    {contact}
                  </a>
                  .
                </p>
                <label>
                  Preview name
                  <input
                    className="input-field"
                    maxLength={72}
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                  />
                </label>
              </div>
            ) : status === 'checking' || loading ? (
              <p role="status">Checking availability…</p>
            ) : sent && !verified ? (
              <div className="mt-4 space-y-3">
                <p role="status" className="break-words">
                  Check {email}. Copy the link into the box below to stay on Admitiy.
                </p>
                <EmailVerification email={email} />
                <button className="text-blue-700 underline" onClick={() => setSent(false)}>
                  Change address or request a new link
                </button>
              </div>
            ) : (
              <form className="mt-4 space-y-4" onSubmit={submit}>
                {verified ? (
                  <>
                    <p className="text-sm break-all text-emerald-700">Email verified · {user?.email}</p>
                    <label>
                      Full name
                      <input
                        className="input-field"
                        autoComplete="name"
                        required
                        maxLength={72}
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </label>
                    <label className="flex gap-3 items-start text-slate-700">
                      <input type="checkbox" className="mt-1" required />
                      <span>
                        I participated in VibeX Codes ’26. I’ve checked the spelling. My name will be fixed and
                        visible to anyone with my verification link.
                      </span>
                    </label>
                  </>
                ) : (
                  <>
                    <label>
                      Email address
                      <input
                        className="input-field"
                        type="email"
                        required
                        value={email}
                        autoComplete="email"
                        onChange={(e) => setEmail(e.target.value)}
                      />
                    </label>
                    <p className="text-sm text-slate-600">
                      Verify your inbox to sign in or create a free Admitiy account. You can also copy the link
                      from your email and verify it here.
                    </p>
                  </>
                )}
                <button disabled={busy} className="btn-primary">
                  {busy ? 'Please wait…' : verified ? 'Issue certificate' : 'Email me a sign-in link'}
                </button>
              </form>
            )}
            {message && (
              <p className="mt-4 text-sm text-rose-700" role="alert">
                {message}
              </p>
            )}
          </>
        )}
      </div>
    </>
  )
}

function Verify({ id }: { id: string }) {
  const [receipt, setReceipt] = useState<Receipt>()
  const [info, setInfo] = useState('Checking certificate…')
  useEffect(() => {
    if (!uuid.test(id)) {
      setInfo('Invalid certificate link.')
      return
    }
    let active = true
    eventRequest('vibex_verify', { receipt_id: id }).then(({ error, data }) => {
      if (!active) return
      if (error) setInfo('Verification unavailable. Please try again shortly.')
      else if (!data) setInfo('No certificate matches this code.')
      else setReceipt(data)
    })
    return () => {
      active = false
    }
  }, [id])
  return (
    <div className="max-w-4xl mx-auto">
      <h1 className="text-3xl sm:text-5xl tracking-tight">Certificate verification</h1>
      {!receipt ? (
        <p role="status" className="my-6">
          {info}
        </p>
      ) : (
        <>
          <p className="flex items-center gap-2 mt-6 text-emerald-800 font-medium">
            <BadgeCheck />
            Issued by Admitiy · {new Date(receipt.issued).toLocaleDateString('en-GB')}
          </p>
          <p className="my-5 break-words">{receipt.name} · VibeX Codes ’26 · 16 November 2026</p>
          <VibeCertificate name={receipt.name} receipt={receipt} />
          <p className="mt-6 text-sm text-slate-600">
            This record confirms issuance to a verified email address. The participant supplied their name and
            confirmed their participation.
          </p>
        </>
      )}
    </div>
  )
}
