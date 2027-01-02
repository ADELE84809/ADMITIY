import { createHash, timingSafeEqual } from 'node:crypto'
import { get, put, list } from '@vercel/blob'

// SHA-256 verifier for a random 256-bit owner key. The key stays outside the repo.
const verifier = 'c0b6ea1080f77f032bb68e05ab05c1c901830bdc3d0ec682e77cda28f4f60f1b'
const prefix = 'account-directory/v1/'
export function isOwner(header, expected = verifier) {
  if (typeof header !== 'string' || !/^Bearer [A-Za-z0-9_-]{43}$/.test(header)) return false
  return timingSafeEqual(createHash('sha256').update(header.slice(7)).digest(), Buffer.from(expected, 'hex'))
}

const storage = {
  async read(path) {
    const blob = await get(path, { access: 'private', useCache: false })
    if (!blob) return null
    if (blob.statusCode !== 200) throw new Error('Private storage unavailable')
    const row = await new Response(blob.stream).json()
    Object.defineProperty(row, '_etag', { value: blob.blob.etag })
    return row
  },
  write(path, value, exists, etag) {
    return put(path, JSON.stringify(value), {
      access: 'private',
      addRandomSuffix: false,
      allowOverwrite: exists,
      ...(etag ? { ifMatch: etag } : {}),
      contentType: 'application/json',
    })
  },
  list,
}

const tools = new Set(
  'dashboard universities simulator sat-prep roadmaps extracurriculars scholarships research profile-scorer'.split(
    ' ',
  ),
)
export function mergeUsage(history = {}, update, now = Date.now()) {
  const day = new Date(now).toISOString().slice(0, 10)
  if (!update || update.day !== day || !/^[a-f0-9]{24}$/.test(update.device) || typeof update.device !== 'string')
    throw Error('Bad usage')
  const valid = (n, max) => Number.isInteger(n) && n >= 0 && n <= max
  if (!valid(update.visits, 1000) || !update.features || typeof update.features !== 'object')
    throw Error('Bad usage')
  const cutoff = new Date(now - 29 * 86400000).toISOString().slice(0, 10)
  const days = Object.fromEntries(Object.entries(history).filter(([d]) => d >= cutoff))
  const today = { ...days[day] }
  const old = today[update.device]
  if (!old && Object.keys(today).length >= 8) throw Error('Device limit')
  const features = { ...old?.features }
  for (const [name, pair] of Object.entries(update.features)) {
    if (
      !tools.has(name) ||
      !Array.isArray(pair) ||
      pair.length !== 2 ||
      !valid(pair[0], 5000) ||
      !valid(pair[1], 86400)
    )
      throw Error('Bad usage')
    const [opens, seconds] = features[name] || [0, 0]
    features[name] = [Math.max(opens, pair[0]), Math.max(seconds, pair[1])]
  }
  if (!Object.keys(features).length || Object.values(features).reduce((s, p) => s + p[1], 0) > 86400)
    throw Error('Bad usage')
  const next = { visits: Math.max(old?.visits || 0, update.visits), features }
  if (JSON.stringify(next) === JSON.stringify(old)) return history
  today[update.device] = next
  return { ...days, [day]: today }
}

export async function registerAccount(user, store = storage, usage, attempt = 0) {
  if (!user?.id || !user.email || user.is_anonymous || !user.last_sign_in_at) throw new Error('No sign-in')
  const path = prefix + createHash('sha256').update(user.id).digest('hex') + '.json'
  const previous = await store.read(path)
  const days = usage ? mergeUsage(previous?.days, usage) : previous?.days
  if (previous?.email === user.email && days === previous.days) return
  const record = {
    email: user.email,
    firstSeen: previous?.firstSeen || new Date().toISOString(),
    days,
    lastActive: usage ? new Date().toISOString() : previous?.lastActive,
  }
  try {
    await store.write(path, record, Boolean(previous), previous?._etag)
  } catch (err) {
    if (
      attempt === 0 &&
      (err.name === 'BlobPreconditionFailedError' || err.name === 'BlobAlreadyExistsError' || !previous)
    )
      return registerAccount(user, store, usage, 1)
    throw err
  }
}

export async function directoryPage(cursor, store = storage) {
  const result = await store.list({ prefix, limit: 25, cursor })
  const rows = []
  const paths = result.blobs
    .map((b) => b.pathname)
    .filter((p) => p.startsWith(prefix) && /^[a-f0-9]{64}\.json$/.test(p.slice(prefix.length)))
  for (let i = 0; i < paths.length; i += 5) {
    const batch = await Promise.all(paths.slice(i, i + 5).map((p) => store.read(p)))
    for (const row of batch)
      if (row?.email) {
        const days = {}
        for (const [date, devices] of Object.entries(row.days || {})) {
          if (date < new Date(Date.now() - 29 * 86400000).toISOString().slice(0, 10)) continue
          const summary = (days[date] = { visits: 0, features: {} })
          for (const device of Object.values(devices)) {
            summary.visits += device.visits
            for (const [name, [count, seconds]] of Object.entries(device.features)) {
              const pair = (summary.features[name] ||= [0, 0])
              pair[0] += count
              pair[1] += seconds
            }
          }
        }
        rows.push({ email: row.email, firstSeen: row.firstSeen, lastActive: row.lastActive, days })
      }
  }
  return { rows, cursor: result.hasMore ? result.cursor : null }
}
