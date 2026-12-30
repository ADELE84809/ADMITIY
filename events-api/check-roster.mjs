import { list } from '@vercel/blob'
import { mkdirSync, writeFileSync } from 'node:fs'
import { registrationSet } from './api/events.js'

const size = registrationSet().size
let count = 0
let cursor
do {
  const page = await list({ prefix: 'vibex26/', cursor, limit: 1000 })
  count += page.blobs.length
  cursor = page.cursor
} while (cursor)
console.log('Registration count', size, 'Existing certificate records', count)
mkdirSync('public', { recursive: true })
writeFileSync('public/index.html', 'Admitiy events API')
