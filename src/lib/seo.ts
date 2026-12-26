const SITE_URL = 'https://admitiy.com'

function upsertMeta(attr: 'name' | 'property', key: string, content: string) {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`)
  if (!el) {
    el = document.createElement('meta')
    el.setAttribute(attr, key)
    document.head.appendChild(el)
  }
  el.setAttribute('content', content)
}

function upsertJsonLd(data: object, id: string) {
  let el = document.getElementById(id) as HTMLScriptElement | null
  if (!el) {
    el = document.createElement('script')
    el.id = id
    el.type = 'application/ld+json'
    document.head.appendChild(el)
  }
  el.textContent = JSON.stringify(data)
}

export function setSeo(opts: { title: string; description: string; path: string; type?: string; jsonLd?: object }) {
  document.title = opts.title
  upsertMeta('name', 'description', opts.description)
  upsertMeta('name', 'robots', 'index, follow, max-image-preview:large, max-snippet:-1')
  upsertMeta('property', 'og:title', opts.title)
  upsertMeta('property', 'og:description', opts.description)
  upsertMeta('property', 'og:type', opts.type || 'website')
  upsertMeta('property', 'og:url', `${SITE_URL}${opts.path}`)
  upsertMeta('property', 'og:site_name', 'Admitiy')
  upsertMeta('name', 'twitter:card', 'summary_large_image')
  upsertMeta('name', 'twitter:title', opts.title)
  upsertMeta('name', 'twitter:description', opts.description)
  const canonical = document.head.querySelector('link[rel="canonical"]')
  if (canonical) canonical.setAttribute('href', `${SITE_URL}${opts.path}`)
  if (opts.jsonLd) upsertJsonLd(opts.jsonLd, 'seo-jsonld')
}

export function faqJsonLd(faqs: { q: string; a: string }[]) {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(f => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }
}

export function articleJsonLd(p: { title: string; description: string; path: string; updated: string; author: string }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: p.title,
    description: p.description,
    dateModified: p.updated,
    datePublished: p.updated,
    author: { '@type': 'Organization', name: p.author },
    publisher: { '@type': 'Organization', name: 'Admitiy' },
    mainEntityOfPage: `${SITE_URL}${p.path}`,
  }
}
