import { BLOG_POSTS } from '../data/blogPosts'

export const site = 'https://admitiy.com'
const shareImage = site + '/admitiy-share-v1.png'
const shareAlt = 'Admitiy graduation cap and wordmark'
const description = 'Plan school subjects, entrance exams and university applications. Compare scholarships, undergraduate degrees and postgraduate options in India and abroad.'
const topics = ['college admissions planning', 'Indian students studying abroad', 'SAT registration dates', 'JEE counselling', 'undergraduate scholarships', 'Common App essays']

export function metadata(path: string) {
  const home = path === '/'
  const blog = path === '/blog'
  const post = BLOG_POSTS.find(p => path === '/blog/' + p.slug)
  const url = site + path
  const event = path === '/hackathons/vibex-codes-26'
  const directory = path === '/hackathons'
  const listing = path === '/hackathons/list'
  const map = path === '/sitemap'
  const indexable = listing || map || directory || event || home || blog || !!post
  const title = event ? 'VibeX Codes ’26 | Participation certificate and recap | Admitiy'
    : listing ? 'List a hackathon | Submit a student coding event | Admitiy'
    : directory ? 'Student hackathon listings and coding competitions | Admitiy'
    : map ? 'Site map | Hackathons, admissions guides and tools | Admitiy'
    : path.startsWith('/certificate/') ? 'Certificate verification | Admitiy'
    : post ? post.title + ' | Admitiy'
    : blog ? 'School, university and postgraduate study guides | Admitiy'
    : home ? 'Admitiy | University admissions, exams and scholarships'
    : path.startsWith('/blog/') ? 'Article not found | Admitiy' : 'Student account | Admitiy'
  const summary = event ? 'Get your VibeX Codes ’26 participation certificate and revisit the 16 November 2026 online hackathon, judging and awards.'
    : listing ? 'Submit a hackathon listing for review on Admitiy. Share your online or in-person coding challenge, eligibility, dates and official registration link with students.'
    : directory ? 'Browse student hackathon listings, explore the VibeX Codes ’26 recap, download a participation certificate or list your own coding competition.'
    : map ? 'Browse Admitiy pages for student hackathons, VibeX certificates, college admissions guides, study tools and ChatGPT support.'
    : post?.excerpt ?? (blog ? 'Explore school Olympiads, JEE and CUET, Common App examples, UCAS, master’s funding, PhD proposals and student hackathons.' : description)
  const keywords = listing ? ['hackathon listing', 'list a hackathon', 'submit a coding competition'] : event || directory ? ['student hackathons','VibeX Codes 26','participation certificate','online coding competitions'] : post?.tags ?? topics
  const schema = []
  if (post) {
    schema.push({
      '@context': 'https://schema.org', '@type': 'BreadcrumbList',
      itemListElement: [['Home', site + '/'], ['Student guides', site + '/blog'], [post.title, url]]
        .map(([name, item], i) => ({ '@type': 'ListItem', position: i + 1, name, item })),
    })
    schema.push({
      '@context': 'https://schema.org', '@type': 'BlogPosting', headline: post.title,
      description: summary, keywords, articleSection: post.category,
      datePublished: post.published ?? post.updated, dateModified: post.updated,
      author: { '@type': 'Organization', name: post.author },
      publisher: { '@type': 'Organization', name: 'Admitiy', url: site, logo: site + '/apple-touch-icon.png' },
      image: shareImage,
      mainEntityOfPage: url, citation: post.sources?.map(s => s.url),
    })
    if (post.faqs?.length) schema.push({
      '@context': 'https://schema.org', '@type': 'FAQPage',
      mainEntity: post.faqs.map(f => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } })),
    })
  } else if (indexable) {
    const type = directory || map ? 'CollectionPage' : blog ? 'Blog' : home ? 'WebSite' : 'WebPage'
    schema.push({ '@context': 'https://schema.org', '@type': type,
      name: home ? 'Admitiy' : title, url, description: summary })
    if (directory || event || listing) {
      const trail = [['Home', '/'], ['Hackathons', '/hackathons']]
      if (event || listing) trail.push([listing ? 'List a hackathon' : 'VibeX Codes ’26', path])
      schema.push({
        '@context': 'https://schema.org', '@type': 'BreadcrumbList',
        itemListElement: trail.map(([name, href], i) => ({
          '@type': 'ListItem', position: i + 1, name, item: site + href,
        })),
      })
    }
  }
  return {
    title, canonical: indexable ? url : '', schema,
    names: {
      description: summary, keywords: keywords.join(', '),
      robots: indexable ? 'index, follow, max-image-preview:large' : 'noindex, nofollow',
      'twitter:card': 'summary_large_image', 'twitter:title': title, 'twitter:description': summary,
      'twitter:image': shareImage, 'twitter:image:alt': shareAlt,
    },
    properties: {
      'og:title': title, 'og:type': post ? 'article' : 'website', 'og:description': summary,
      'og:site_name': 'Admitiy', 'og:url': indexable ? url : site + '/',
      'og:image': shareImage, 'og:image:secure_url': shareImage, 'og:image:type': 'image/png',
      'og:image:width': '1200', 'og:image:height': '630', 'og:image:alt': shareAlt,
    },
  }
}

export function setSeo(path: string) {
  const { title, canonical, names, properties, schema } = metadata(path)
  document.title = title
  document.head.querySelectorAll('[data-seo]').forEach(node => node.remove())
  function append(tag: string, attrs: Record<string, string>) {
    const node = document.createElement(tag)
    node.setAttribute('data-seo', '')
    for (const [key, value] of Object.entries(attrs)) node.setAttribute(key, value)
    document.head.appendChild(node)
    return node
  }
  if (canonical) append('link', { rel: 'canonical', href: canonical })
  for (const [name, content] of Object.entries(names)) append('meta', { name, content })
  for (const [property, content] of Object.entries(properties)) append('meta', { property, content })
  if (schema.length) append('script', { type: 'application/ld+json' }).textContent = JSON.stringify(schema)
}
