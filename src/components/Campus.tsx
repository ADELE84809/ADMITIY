import { useState } from 'react'
import { Building2 } from 'lucide-react'
import type { School } from '../lib/directory'

export function Campus({ school: s }: { school: School }) {
  const [failed, setFailed] = useState('')
  return s.image_url && failed !== s.image_url ? (
    <img
      className="absolute inset-0 size-full object-cover"
      loading="lazy"
      referrerPolicy="no-referrer"
      src={s.image_url}
      alt={s.name}
      onError={() => setFailed(s.image_url!)}
    />
  ) : (
    <div className="campus-empty absolute inset-0">
      <Building2 className="mx-auto" size={42} strokeWidth={1.4} />
    </div>
  )
}
export function Credit({ school: s }: { school: School }) {
  if (!s.photo) return null
  const [, artist, license, url, source] = s.photo
  return (
    <p className="mt-2 text-xs text-slate-600 break-words">
      <a className="underline" href={source} target="_blank" rel="noreferrer">
        Wikimedia Commons
      </a>{' '}
      · {artist && !artist.startsWith('No machine-readable') ? artist + ' · ' : ''}
      {url ? (
        <a className="underline" href={url} target="_blank" rel="noreferrer">
          {license}
        </a>
      ) : (
        license
      )}
    </p>
  )
}
