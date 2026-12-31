import { useEffect, useState, type FormEvent } from 'react'
import { Link, Navigate, useLocation, useParams } from 'react-router-dom'
import { ArrowUpRight, ArrowLeft, BadgeCheck, CodeXml, Plus, Mail, CalendarDays } from 'lucide-react'
import { useAuth } from '../lib/AuthContext'
import { eventRequest } from '../lib/events'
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
  const currentPath = pathname.replace(/\/+$/, '')
  const detail = currentPath === vibex
  const listing = currentPath === '/hackathons/list'
  const [status, setStatus] = useState<Status>('checking')
  const [events, setEvents] = useState<Listing[]>([])
  useEffect(() => {
    if (id || detail) return
    let active = true
    async function refresh() {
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
  }, [id, detail])
  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView()
  }, [hash, pathname, status])
  if (currentPath === '/hackathons' && hash === '#list') return <Navigate to="/hackathons/list" replace />
  return (
    <div className="min-h-screen bg-white">
      <PublicHeader signedIn={!!user} />
      <main id="content" className="event-page public-width pt-8 sm:pt-14 pb-16">
        {(listing || detail || id) && (
          <Link to="/hackathons" className="inline-flex gap-2 items-center mb-6 font-medium text-blue-700">
            <ArrowLeft size={17} />
            All hackathons
          </Link>
        )}
        {id ? (
          <Verify key={id} id={id} />
        ) : detail ? (
          <EventDetail />
        ) : listing ? (
          <Proposal status={status} />
        ) : (
          <>
            <div className="flex flex-wrap gap-5 items-end justify-between mb-8">
              <div>
                <p className="kicker text-blue-700 flex items-center gap-2">
                  <CodeXml size={18} /> Student community
                </p>
                <h1 className="text-5xl sm:text-6xl mt-3 tracking-tighter">Student hackathons</h1>
                <p className="text-slate-600 mt-3">
                  Browse hackathon listings, revisit past challenges or claim your participation certificate.{' '}
                  <a className="text-blue-700 underline" href="/reading/hackathons">Explore hackathon project ideas</a>
                </p>
              </div>
              <Link className="btn-primary flex gap-2 items-center" to="/hackathons/list">
                <Plus size={18} />
                List a hackathon
              </Link>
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
            <div className="mt-10 flex flex-wrap justify-between gap-4 text-sm text-slate-600">
              <p>
                Organising a coding competition?{' '}
                <Link className="underline text-blue-700" to="/hackathons/list">
                  Submit your hackathon listing
                </Link>
              </p>
              <Link className="underline" to="/sitemap">
                Site map
              </Link>
            </div>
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
    <section id="list" className="grid lg:grid-cols-[1fr_1.5fr] gap-7 lg:gap-16 mt-4 items-start">
      <div>
        <p className="kicker text-blue-700">For organisers</p>
        <h1 className="text-4xl sm:text-5xl tracking-tight mt-3">List a hackathon</h1>
        <p className="mt-4 text-slate-600 leading-7">
          Invite students to your online or in-person coding competition. We review every hackathon listing before
          it appears in the{' '}
          <Link className="underline text-blue-700" to="/hackathons">
            student directory
          </Link>
          .
        </p>
        <h2 className="mt-7 text-xl">What to include</h2>
        <ul className="mt-3 space-y-2 list-disc pl-5 text-slate-600 marker:text-blue-600">
          <li>Describe what teams will build and who can enter.</li>
          <li>Include team size, fees and the registration deadline with its time zone.</li>
          <li>
            Link to the official registration page. Leave personal contact details out of the public description.
          </li>
        </ul>
        {emailOnly && (
          <p className="mt-4 text-sm text-slate-600">
            Choose “Prepare email” to create a draft, then send it to <span className="break-all">{contact}</span>.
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
        className="grid sm:grid-cols-2 gap-4 rounded-2xl bg-slate-50 border border-slate-200 p-4 sm:p-7 min-w-0"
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
          <p role="status" className="text-sm text-slate-700 break-words">
            {result}
          </p>
        </div>
      </form>
    </section>
  )
}

function EventDetail() {
  return (
    <>
      <p className="kicker text-blue-700">Admitiy · Registration closed</p>
      <h1 className="text-5xl sm:text-7xl tracking-tighter mt-2">VibeX Codes ’26</h1>
      <p className="mt-4 text-slate-600">16 November 2026 · Discord · Free entry · Teams of 1–4</p>
      <section id="claim" className="grid lg:grid-cols-[1.65fr_1fr] gap-8 my-9 items-center">
        <Claim />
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

function Claim() {
  const [email, setEmail] = useState('')
  const [name, setName] = useState('')
  const [receipt, setReceipt] = useState<Receipt>()
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [retrieve, setRetrieve] = useState(false)
  const [confirmed, setConfirmed] = useState(false)

  async function submit(e: FormEvent) {
    e.preventDefault()
    if (busy) return
    if (!retrieve && !name.trim()) {
      setMessage('Enter your name as you want it printed.')
      return
    }
    setBusy(true)
    setMessage('')
    const { data, error } = await eventRequest('vibex_claim', {
      email: email.trim(),
      full_name: retrieve ? null : name.trim(),
    })
    setBusy(false)
    if (error) {
      const messages: Record<string, string> = {
        registration_required:
          'We couldn’t match this email. Use the exact address on your VibeX Codes ’26 Unstop registration.',
        invalid_participant: 'Enter your name without links or special formatting.',
        slow_down: 'Too many attempts. Please wait one minute and try again.',
      }
      setMessage(
        messages[error.message] ||
          'Couldn’t reach the certificate service. Please try again with the same address.',
      )
    } else if (!data) {
      setMessage('No certificate found. Check your registration email or claim your first copy.')
    } else {
      setReceipt(data)
      setEmail('')
      setName('')
      setConfirmed(false)
      setRetrieve(false)
      document.getElementById('claim')?.scrollIntoView()
    }
  }

  return (
    <>
      <VibeCertificate name={retrieve ? '' : name} receipt={receipt} />
      <div>
        <h2 className="text-3xl tracking-tight">
          {receipt ? 'Your certificate' : retrieve ? 'Find your certificate' : 'Certificate of participation'}
        </h2>
        {receipt ? (
          <>
            <p className="mt-3" role="status">
              Issued to <strong className="break-words">{receipt.name}</strong>. Using the same email again always
              returns this original copy.
            </p>
            <button className="mt-5 text-blue-700 underline" onClick={() => setReceipt(undefined)}>
              Clear certificate
            </button>
          </>
        ) : (
          <>
            <p className="mt-3 text-slate-600">
              {retrieve
                ? 'Enter your Unstop registration email to download your original copy.'
                : 'Use the email you registered with on Unstop. Each address gets one certificate.'}
            </p>
            <form className="mt-5 space-y-4" onSubmit={submit} onChange={() => setMessage('')} aria-busy={busy}>
              <label className="block">
                Registered email
                <input
                  className="input-field"
                  type="email"
                  name="email"
                  autoComplete="email"
                  maxLength={320}
                  required
                  disabled={busy}
                  value={email}
                  onChange={(e) => {
                    setEmail(e.target.value)
                    setConfirmed(false)
                  }}
                />
              </label>
              {!retrieve && (
                <>
                  <label className="block">
                    Full name on certificate
                    <input
                      className="input-field"
                      name="full_name"
                      autoComplete="name"
                      required
                      maxLength={72}
                      disabled={busy}
                      value={name}
                      onChange={(e) => {
                        setName(e.target.value)
                        setConfirmed(false)
                      }}
                    />
                  </label>
                  <label className="flex gap-3 items-start text-slate-700">
                    <input
                      type="checkbox"
                      className="mt-1 size-4 shrink-0"
                      required
                      checked={confirmed}
                      disabled={busy}
                      onChange={(e) => setConfirmed(e.target.checked)}
                    />
                    <span>
                      I participated in VibeX Codes ’26 and checked my name. Once issued, the name is final and
                      visible to anyone with the certificate link.
                    </span>
                  </label>
                </>
              )}
              {message && (
                <p className="text-sm text-rose-700" role="alert">
                  {message}
                </p>
              )}
              <button type="submit" disabled={busy} className="btn-primary w-full">
                {busy ? 'Please wait…' : retrieve ? 'Find certificate' : 'Get certificate'}
              </button>
            </form>
            <button
              type="button"
              disabled={busy}
              className="mt-4 text-sm font-medium text-blue-700 underline underline-offset-4"
              onClick={() => {
                setRetrieve(!retrieve)
                setConfirmed(false)
                setMessage('')
              }}
            >
              {retrieve ? 'Back to claim' : 'Already claimed? Retrieve certificate'}
            </button>
            <p className="mt-4 text-xs text-slate-600">
              Anyone who knows the registered email can claim or retrieve the certificate. We don’t send a
              verification link.
            </p>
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
            This record confirms that Admitiy issued the certificate. The claimant supplied the name and confirmed
            participation.
          </p>
        </>
      )}
    </div>
  )
}
