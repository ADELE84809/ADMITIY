import { createHmac } from 'node:crypto'
import { get, put } from '@vercel/blob'
import { registerAccount, directoryPage, isOwner } from '../directory.js'

const issuer = 'https://kgaqzmxdxgdnhacpcezk.supabase.co/auth/v1'
const origins = ['https://admitiy.com', 'https://www.admitiy.com']
const uuid = /^[a-f0-9]{8}(?:-[a-f0-9]{4}){3}-[a-f0-9]{12}$/
class ClientError extends Error {}
const requireValue = (test, msg) => {
  if (!test) throw new ClientError(msg)
}

export function keyFor(address) {
  const secret = process.env.ISSUANCE_SECRET
  if (!secret || secret.length < 32) throw new Error('Missing configuration')
  let [user, domain] = address.trim().toLowerCase().split('@')
  if (['googlemail.com', 'gmail.com'].includes(domain)) {
    user = user.split('+')[0].replaceAll('.', '')
    domain = 'gmail.com'
  }
  const h = createHmac('sha256', secret)
    .update('VibeX26:' + user + '@' + domain)
    .digest('hex')
  return [h.slice(0, 8), h.slice(8, 12), h.slice(12, 16), h.slice(16, 20), h.slice(20, 32)].join('-')
}

async function read(path) {
  const blob = await get(path, { access: 'private', useCache: false })
  if (!blob) return null
  if (blob.statusCode !== 200) throw new Error('Read failed')
  return new Response(blob.stream).json()
}

const write = (path, data) =>
  put(path, JSON.stringify(data), {
    access: 'private',
    addRandomSuffix: false,
    allowOverwrite: false,
    contentType: 'application/json',
  })

async function account(headers) {
  const bearer = headers.authorization
  requireValue(/^Bearer [\w-]+\.[\w-]+\.[\w-]+$/.test(bearer || '') && headers.apikey, 'sign_in_required')
  // Verify the session with the issuing project before reading any claims.
  const response = await fetch(issuer + '/user', {
    headers: { authorization: bearer, apikey: headers.apikey },
    redirect: 'error',
    signal: AbortSignal.timeout(8000),
  })
  requireValue(response.ok, 'sign_in_required')
  const user = await response.json()
  const claims = JSON.parse(Buffer.from(bearer.split('.')[1], 'base64url'))
  requireValue(
    user.id &&
      claims.sub === user.id &&
      claims.iss === issuer &&
      claims.role === 'authenticated' &&
      user.email &&
      !user.is_anonymous,
    'sign_in_required',
  )
  return user
}

let roster
export function registrationSet() {
  if (roster) return roster
  const packed = Buffer.from(process.env.VIBEX_26_ROSTER || '', 'base64')
  if (packed.length !== 32 + 1524 * 16) throw Error('Roster unavailable')
  const key = packed.subarray(0, 32)
  const tags = new Set()
  for (let i = 32; i < packed.length; i += 16) tags.add(packed.subarray(i, i + 16).toString('hex'))
  if (tags.size !== 1524) throw Error('Roster incomplete')
  roster = {
    size: tags.size,
    includes: (email) =>
      tags.has(
        createHmac('sha256', key)
          .update('vibex26-registration:' + email)
          .digest('hex')
          .slice(0, 32),
      ),
  }
  return roster
}

// Bound failed guesses per function instance. No addresses or client IPs are logged.
const misses = new Map()
function lookupBudget(headers) {
  const requester = headers['x-vercel-forwarded-for'] || headers['x-real-ip']
  if (!requester) return
  const token = createHmac('sha256', process.env.ISSUANCE_SECRET).update(String(requester)).digest('hex')
  let window = misses.get(token)
  if (!window || Date.now() >= window.until) {
    if (misses.size >= 4096) misses.delete(misses.keys().next().value)
    window = { until: Date.now() + 60000, count: 0 }
    misses.set(token, window)
  }
  requireValue(window.count < 12, 'slow_down')
  return window
}

export async function claim(email, name, storage = { read, write }) {
  // Eligibility uses the literal registration address, even for Gmail. Only the
  // immutable receipt ID uses the previous inbox normalization for compatibility.
  requireValue(typeof email === 'string' && email.length <= 320, 'registration_required')
  email = email.trim().toLowerCase()
  requireValue(registrationSet().includes(email), 'registration_required')
  const id = keyFor(email)
  const path = 'vibex26/' + id + '.json'
  const previous = await storage.read(path)
  if (previous || name === null) return previous
  requireValue(typeof name === 'string', 'invalid_participant')
  const cleaned = name.trim().normalize('NFC').replace(/\s+/gu, ' ')
  requireValue(
    cleaned.length <= 72 && /\p{L}/u.test(cleaned) && !/[<>/@\p{Cc}\u202A-\u202E\u2066-\u2069]/u.test(cleaned),
    'invalid_participant',
  )
  const record = { id, name: cleaned, issued: new Date().toISOString() }
  try {
    await storage.write(path, record)
    return record
  } catch (err) {
    // A concurrent request could have created this exact key first.
    const winner = await storage.read(path)
    if (winner) return winner
    throw err
  }
}

export function proposal(args) {
  const valid = (s, min, max) => typeof s === 'string' && s.trim().length >= min && s.length <= max
  const {
    event_title: title,
    organiser: host,
    location_label: venue,
    starts: event_date,
    description: details,
    event_url: registration,
  } = args
  requireValue(
    valid(title, 3, 90) &&
      valid(host, 2, 80) &&
      valid(venue, 2, 80) &&
      valid(details, 30, 500) &&
      valid(registration, 10, 500) &&
      /^https:\/\/[A-Za-z0-9.-]+\.[A-Za-z]{2,}(\/[^\s]*)?$/.test(registration) &&
      /^\d{4}-\d{2}-\d{2}$/.test(event_date) &&
      Number.isFinite(Date.parse(event_date)) &&
      event_date === new Date(event_date).toISOString().slice(0, 10) &&
      event_date >= new Date().toISOString().slice(0, 10),
    'invalid_submission',
  )
  const id = createHmac('sha256', process.env.ISSUANCE_SECRET)
    .update('listing:' + registration)
    .digest('hex')
    .slice(0, 32)
  return { id, title, host, venue, event_date, details, registration }
}

let catalogue,
  refreshAt = 0

export default async function handler(req, res) {
  const origin = req.headers.origin
  res.setHeader('Vary', 'Origin')
  res.setHeader('Cache-Control', 'private, no-store')
  res.setHeader('X-Content-Type-Options', 'nosniff')
  if (origin && !origins.includes(origin)) return res.status(403).end()
  if (origin) res.setHeader('Access-Control-Allow-Origin', origin)
  res.setHeader('Access-Control-Allow-Methods', 'POST,OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type,Authorization,apikey')
  res.setHeader('Access-Control-Max-Age', '3600')
  if (req.method === 'OPTIONS') return res.status(204).end()
  if (req.method !== 'POST') return res.status(405).end()
  try {
    requireValue(
      req.headers['content-type']?.startsWith('application/json') &&
        req.body &&
        JSON.stringify(req.body).length < 5000,
      'invalid_request',
    )
    const { action, args = {} } = req.body
    let data
    if (action === 'directory_record') {
      // Never use an email or user id supplied in the request body.
      const user = await account(req.headers)
      await registerAccount(user, undefined, args?.usage)
      data = true
    } else if (action === 'directory_list') {
      if (!isOwner(req.headers.authorization)) return res.status(403).json({ error: 'access_denied' })
      requireValue(args && (args.cursor === undefined || (typeof args.cursor === 'string' && args.cursor.length <= 2048)), 'invalid_request')
      data = await directoryPage(args.cursor)
    } else if (action === 'vibex_verify') {
      requireValue(uuid.test(args.receipt_id), 'invalid_request')
      data = await read('vibex26/' + args.receipt_id + '.json')
    } else if (action === 'vibex_claim') {
      const budget = lookupBudget(req.headers)
      try {
        data = await claim(args.email, args.full_name)
      } catch (error) {
        if (error.message === 'registration_required') {
          if (budget) budget.count++
          if (args.full_name === null) return res.status(200).json({ data: null })
        }
        throw error
      }
    } else if (action === 'propose_hackathon') {
      const user = await account(req.headers)
      const event = proposal(args)
      const date = new Date().toISOString().slice(0, 10)
      const key = createHmac('sha256', process.env.ISSUANCE_SECRET)
        .update(date + ':' + user.id)
        .digest('hex')
        .slice(0, 32)
      const path = 'inbox/' + date + '/' + key + '.json'
      requireValue(!(await read(path)), 'daily_limit')
      await write(path, event)
      data = event.id
    } else if (action === 'hackathon_directory') {
      // Only the curator can upload the approved public list. No access to inbox files.
      if (!catalogue || Date.now() >= refreshAt) {
        const rows = await read('published.json')
        catalogue = Array.isArray(rows) ? rows : []
        refreshAt = Date.now() + 300000
      }
      data = catalogue
    } else throw new ClientError('invalid_request')
    return res.status(200).json({ data })
  } catch (err) {
    if (err instanceof ClientError)
      return res.status(err.message === 'slow_down' ? 429 : 400).json({ error: err.message })
    return res.status(503).json({ error: 'temporarily_unavailable' })
  }
}
