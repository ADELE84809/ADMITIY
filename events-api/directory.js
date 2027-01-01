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
    return new Response(blob.stream).json()
  },
  write(path, value, exists) {
    return put(path, JSON.stringify(value), {
      access: 'private',
      addRandomSuffix: false,
      allowOverwrite: exists,
      contentType: 'application/json',
    })
  },
  list,
}

export async function registerAccount(user, store = storage) {
  if (!user?.id || !user.email || user.is_anonymous || !user.last_sign_in_at) throw new Error('No sign-in')
  const path = prefix + createHash('sha256').update(user.id).digest('hex') + '.json'
  const previous = await store.read(path)
  if (previous?.email === user.email) return
  const record = { email: user.email, firstSeen: previous?.firstSeen || new Date().toISOString() }
  try {
    await store.write(path, record, Boolean(previous))
  } catch (err) {
    if ((await store.read(path))?.email !== user.email) throw err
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
    for (const row of batch) if (row?.email) rows.push({ email: row.email, firstSeen: row.firstSeen })
  }
  return { rows, cursor: result.hasMore ? result.cursor : null }
}
