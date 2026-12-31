import { readFile, mkdir, writeFile } from 'node:fs/promises'

const site = 'https://admitiy.com'
const hubs = {
  colleges: {
    title: 'Colleges and universities',
    item: 'College profile',
    search: 'Search by university, city or country',
    intro: 'Explore institutions by country and compare campus locations, enrolment and admissions resources.',
  },
  funding: {
    title: 'Scholarships',
    item: 'Scholarship',
    search: 'Search by scholarship, provider or subject',
    intro:
      'Find awards by destination and subject. This collection includes both domestic and international awards, with a focus on the University of Sydney.',
  },
  'research-projects': {
    title: 'Student research projects',
    item: 'Research opportunity',
    search: 'Search by project, field or organisation',
    intro:
      'Explore citizen science projects and structured research programmes. Check availability and participation rules with each organiser.',
  },
  activities: {
    title: 'Extracurricular activities',
    item: 'Activity idea',
    search: 'Search by activity, skill or category',
    intro:
      'Find a project to start at school or in your community. Compare weekly time commitments, skills and ways to document your work.',
  },
}

const escape = (value) =>
  String(value).replaceAll('&', '&amp;').replaceAll('"', '&quot;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
const slug = (value) =>
  value
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
const concise = (s) => (s.length <= 164 ? s : s.slice(0, 159).replace(/\s+\S*$/, '') + '…')
const number = (n) => n.toLocaleString('en-US')
const link = (path, label, style = '') => {
  if (!path.startsWith('/') && !/^https:\/\//.test(path)) throw Error('Invalid catalog link ' + path)
  return `<a href="${escape(path)}"${style ? ' class="' + style + '"' : ''}>${escape(label)}</a>`
}
const text = (content, style = '') => (content ? `<p class="${style}">${escape(content)}</p>` : '')
const section = (heading, body) => `<section><h2>${escape(heading)}</h2>${body}</section>`
const grid = (rows) =>
  `<ul class="grid">${rows.map((x) => `<li><a href="${escape(x.path)}">${escape(x.name)}<small>${escape(x.info)}</small></a></li>`).join('')}</ul>`
const facts = (pairs) =>
  '<dl>' +
  pairs
    .filter(([, v]) => v)
    .map(([k, v]) => `<div><dt>${escape(k)}</dt><dd>${escape(v)}</dd></div>`)
    .join('') +
  '</dl>'
const actions = (...pairs) =>
  `<div class="actions">${pairs
    .filter((x) => x[0])
    .map(([url, name], i) => link(url, name, i === 0 ? 'button' : ''))
    .join('')}</div>`
const hero = (content, side) => `<div class="hero"><div>${content}</div>${side}</div>`
const heading = (label, title, description) =>
  text(label, 'kicker') + `<h1>${escape(title)}</h1>` + text(description, 'lead')
const inPlace = (s) => (/^(United States|United Kingdom|Netherlands)$/.test(s) ? 'the ' + s : s)
const groupBy = (rows, field) => {
  const groups = new Map()
  for (const row of rows) {
    const k = field(row)
    if (!groups.has(k)) groups.set(k, [])
    groups.get(k).push(row)
  }
  return groups
}
const sortByName = (a, b) => a.name.localeCompare(b.name, 'en')
const compareName = (s) => slug(s).replace(/^the-/, '')
const searchBox = (hub) =>
  `<div class="search" role="search" data-index="/catalogue-assets/${hub}.json" hidden><label for="q">${hubs[hub].search}</label><input type="search" id="q" autocomplete="off" spellcheck="false"><p role="status"></p><ul class="grid"></ul></div>`

export {escape,link}
export function render({ hub, path, title, description, crumbs, body, school, collection,article,reading }) {
  const url = site + path
  const name = title + ' | Admitiy'
  const trail = [['/', 'Admitiy'], ...crumbs, [path, title]]
  const schema = [
    {
      '@context': 'https://schema.org',
      '@type': article?'BlogPosting':collection ? 'CollectionPage' : 'WebPage',
      ...(article?{headline:title,articleSection:article.group.name,keywords:article.keywords,wordCount:article.wordCount,mainEntityOfPage:url,author:{'@type':'Organization',name:'Admitiy',url:site+'/'},publisher:{'@type':'Organization',name:'Admitiy',url:site+'/'},image:site+'/admitiy-share-v1.png',citation:article.sources?.map(t=>t.url),isPartOf:{'@type':'Blog',url:site+'/blog'}}:{}),
      name: title,
      description,
      url,
      ...(school
        ? { about: { '@type': 'CollegeOrUniversity', name: school.name, url: school.url, location: school.info } }
        : {}),
    },
    {
      '@context': 'https://schema.org',
      '@type': 'BreadcrumbList',
      itemListElement: trail.map(([href, label], i) => ({
        '@type': 'ListItem',
        position: i + 1,
        name: label,
        item: site + href,
      })),
    },
  ]
  const links = Object.entries({
    colleges: 'Colleges',
    funding: 'Scholarships',
    'research-projects': 'Research',
    activities: 'Activities',
  })
    .map(([key, label]) => link('/' + key, label))
    .join('')
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${escape(name)}</title><meta name="description" content="${escape(description)}">
<link rel="canonical" href="${url}"><meta name="robots" content="index, follow, max-image-preview:large">
<meta property="og:type" content="${article?'article':'website'}"><meta property="og:site_name" content="Admitiy">
<meta property="og:title" content="${escape(name)}"><meta property="og:description" content="${escape(description)}">
<meta property="og:url" content="${url}"><meta property="og:image" content="${site}/admitiy-share-v1.png">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/admitiy-logo.svg"><link rel="stylesheet" href="/catalogue-assets/library.css">
${reading?'<link rel="stylesheet" href="/catalogue-assets/reading.css">':''}
<script type="application/ld+json">${JSON.stringify(schema).replaceAll('<', '\\u003c')}</script>
${collection || school?.photo ? '<script defer src="/catalogue-assets/library.js"></script>' : ''}
</head><body>
<a class="skip" href="#main">Skip to content</a>
<header><div class="wrap bar"><a class="brand" href="/"><img src="/admitiy-logo.svg" alt="" width="36" height="36">Admitiy</a>
<nav aria-label="Directories">${reading?'<a href="/blog">Blog</a><a href="/hackathons">Hackathons</a>':''}${links.replace('href="/' + hub + '"', 'aria-current="location" href="/' + hub + '"')}</nav>
<a class="button" href="/signin">Sign in</a></div></header>
<main id="main" class="wrap">
<nav class="crumb" aria-label="Breadcrumb">${trail
    .slice(0, -1)
    .map(([href, label]) => link(href, label))
    .join('<span aria-hidden="true">/</span>')}</nav>
${body}
</main>
<footer><div class="wrap bar"><strong>Admitiy</strong><nav aria-label="More on Admitiy"><a href="/hackathons">Hackathons</a><a href="/blog">Admissions guides</a><a href="/sitemap">Site map</a></nav></div></footer>
</body></html>`
}

function photo(s) {
  const [image, author, license, terms, source] = s.photo
  const credit = author && !author.startsWith('No machine-readable') ? escape(author) + ' · ' : ''
  return `<figure><img src="${escape(image)}" alt="${escape(s.name)}" referrerpolicy="no-referrer" loading="lazy" width="500" height="323"><figcaption>${link(source, 'Wikimedia Commons')} · ${credit}${terms ? link(terms, license) : escape(license)}</figcaption></figure>`
}

function collegeContent(s, db) {
  const nces = s.id.startsWith('us-')
  const reference = nces
    ? 'https://nces.ed.gov/collegenavigator/?id=' + s.id.slice(3)
    : 'https://openalex.org/' + s.id.slice(3)
  const source = link(reference, nces ? 'NCES College Navigator' : 'OpenAlex institution record')
  const type =
    s.kind === 'university'
      ? 'Higher education'
      : s.kind === 'private'
        ? 'Private institution'
        : 'Public institution'
  const admissions = s.apply !== s.url ? s.apply : null
  const aid = s.aid !== s.url && s.aid !== s.apply ? s.aid : null
  const details =
    heading(type, s.name, s.info) +
    actions([s.url, 'Official website'], [admissions, 'Admissions'], [aid, 'Financial aid'])
  const stats = facts([
    ['Location', s.city],
    ['Country', s.country],
    ['Enrolment in 2024', s.enrollment && number(s.enrollment)],
    ['Institution ID', s.id.slice(3)],
  ])
  let body = hero(details, s.photo ? photo(s) : stats)
  if (s.photo) body += stats
  body += `<p class="note">${nces ? 'NCES IPEDS · 2024' : 'OpenAlex'} · ${source}</p>`
  const region = db.byRegion.get(s.region)
  const city = db.byCity.get(s.info)
  const nearby = city.length >= 4 ? city : region.length >= 4 ? region : db.byCountry.get(s.country)
  const others = nearby.filter((r) => r.path !== s.path)
  if (s.enrollment)
    others.sort((a, b) => Math.abs(a.enrollment - s.enrollment) - Math.abs(b.enrollment - s.enrollment))
  body += section(
    'Compare institutions in ' +
      (nearby === city ? s.city : nearby === region ? inPlace(s.region) : inPlace(s.country)),
    grid(others.slice(0, 3)),
  )
  const awards = db.byProvider.get(compareName(s.name))?.filter((a) => a.country === s.country)
  const local = awards?.length
    ? awards
    : db.byDestination.get(s.country)?.filter((item) => !db.schools.has(compareName(item.provider)))
  if (local?.length) {
    body += section(
      awards?.length ? 'Funding from ' + s.name : 'Explore funding in ' + inPlace(s.country),
      grid(local.slice(0, 3)) +
        text(
          awards?.length
            ? 'Check the course, funding round and application process with the provider.'
            : 'Some awards are limited to particular universities. Confirm that your course and institution qualify.',
          'note',
        ) +
        link('/funding', 'Search all scholarships'),
    )
  }
  body += section(
    'Plan your application',
    text(
      'Check entry requirements for your chosen course at ' +
        s.name +
        '. Record the admission deadline and any separate financial aid deadline before you build your shortlist.',
    ) +
      actions(
        ['/universities?' + new URLSearchParams({ q: s.name }), 'Open university planner'],
        ['/blog', 'Admissions guides'],
      ) +
      text('Sign in to use your personal shortlist.', 'note'),
  )
  return body
}

function opportunityContent(hub, row, rows, db) {
  let body
  if (hub === 'funding') {
    const school = db.schools.get(compareName(row.provider))?.filter((s) => s.country === row.country)
    body = hero(
      heading('Scholarship · ' + row.country, row.name, row.provider) +
        actions(
          [row.website_url, 'View award terms'],
          school?.length === 1 ? [school[0].path, 'University profile'] : [],
        ),
      facts([
        ['Award value', row.amount],
        ['Destination', row.country],
        ['Subject', row.level === 'Australia' && row.category],
        ['Listed deadline', row.deadline || 'Check the current round'],
      ]),
    )
    body += section('Who can apply', text(row.eligibility) + text(row.description, 'note'))
    if (row.requirements?.length)
      body += section(
        'Application checklist',
        '<ul class="spaced">' + row.requirements.map((s) => '<li>' + escape(s) + '</li>').join('') + '</ul>',
      )
    body += text(
      'Confirm the deadline, funding amount and any separate application with ' +
        row.provider +
        ' before applying.',
      'note',
    )
  } else if (hub === 'research-projects') {
    body = hero(
      heading('Research · ' + row.field, row.name, row.organization) +
        actions([row.website_url, 'Visit project website']),
      facts([
        ['Field', row.field],
        ['Location', row.location],
        ['Participation', row.stipend],
      ]),
    )
    body += section('What to explore', text(row.description)) + section('Before you join', text(row.eligibility))
  } else {
    body = hero(
      heading('Project idea · ' + row.category, row.name, row.description),
      facts([
        ['Time', row.time_commitment],
        ['Difficulty', row.difficulty],
        ['Skills', row.skills_developed.join(', ')],
      ]),
    )
    body +=
      section('What to produce', text(row.impact)) + section('Record your contribution', text(row.college_value))
  }
  const related = rows.filter((x) => x !== row && x.group === row.group)
  if (related.length < 3) related.push(...rows.filter((x) => x !== row && x.group !== row.group))
  body += section(
    'More ' + hubs[hub].title.toLowerCase(),
    grid(related.slice(0, 3)) + actions(['/' + hub, 'Browse the directory']),
  )
  return body
}

function catalogueData(institutions, funding, projects, activities) {
  const colleges = institutions
    .map((s) => ({
      ...s,
      path: '/colleges/' + slug(s.name) + '-' + s.id.toLowerCase(),
      group: s.country,
      region: s.country === 'United States' ? s.city.split(', ')[1] || s.country : s.country,
      info: s.city === s.country ? s.country : s.city + ', ' + s.country,
      extra: s.aliases,
    }))
    .sort(sortByName)
  const scholarships = funding
    .map((s) => {
      const country = s.id.startsWith('sydney-')
        ? 'Australia'
        : s.id.startsWith('global-')
          ? s.category
          : 'United Kingdom'
      return {
        ...s,
        path: '/funding/' + slug(s.name + ' ' + s.provider),
        country,
        group: country === 'Australia' ? 'Australia · ' + s.category : country,
        info: s.provider + ' · ' + s.amount,
        extra: [country, s.eligibility, s.category].join(' '),
      }
    })
    .sort(sortByName)
  const research = projects
    .map((s) => ({
      ...s,
      path: '/research-projects/' + slug(s.name),
      group: s.field,
      info: s.field + ' · ' + s.organization,
      extra: s.description,
    }))
    .sort(sortByName)
  const interests = activities
    .map((s) => ({
      ...s,
      path: '/activities/' + slug(s.name),
      group: s.category,
      info: s.category + ' · ' + s.time_commitment,
      extra: s.skills_developed.join(' '),
    }))
    .sort(sortByName)
  return {
    rows: { colleges, funding: scholarships, 'research-projects': research, activities: interests },
    byRegion: groupBy(colleges, (s) => s.region),
    byCity: groupBy(colleges, (s) => s.info),
    byCountry: groupBy(colleges, (s) => s.country),
    schools: groupBy(colleges, (s) => compareName(s.name)),
    byDestination: groupBy(scholarships, (s) => s.country),
    byProvider: groupBy(scholarships, (s) => compareName(s.provider)),
  }
}

function* cataloguePages(hub, rows, db) {
  const root = '/' + hub
  const { title, intro } = hubs[hub]
  const groups = groupBy(rows, (s) => s.group)
  const paginate = rows.length > 72
  const groupLinks = []
  const breadcrumbs = new Map()
  if (paginate) {
    for (const [name, items] of groups) {
      const base = root + '/in-' + slug(name)
      const caption = (hub === 'colleges' ? 'Colleges and universities in ' : 'Scholarships in ') + inPlace(name)
      groupLinks.push({
        name,
        path: base,
        info: number(items.length) + ' ' + (hub === 'colleges' ? 'institutions' : 'awards'),
      })
      const total = Math.ceil(items.length / 60)
      const pagePath = (i) => base + (i === 1 ? '' : '-page-' + i)
      for (let i = 1; i <= total; i++) {
        const slice = items.slice((i - 1) * 60, i * 60)
        for (const row of slice) breadcrumbs.set(row.path, [pagePath(i), name + (total > 1 ? ' · ' + i : '')])
        const label = caption + (total > 1 ? ' · ' + slice[0].name + ' to ' + slice.at(-1).name : '')
        const description =
          'Browse ' +
          caption.slice(0, 1).toLowerCase() +
          caption.slice(1) +
          ' from ' +
          slice[0].name +
          ' to ' +
          slice.at(-1).name +
          '.'
        const nav =
          total === 1
            ? ''
            : '<nav class="pages" aria-label="Pages">' +
              Array.from({ length: total }, (_, n) =>
                n + 1 === i ? '<b aria-current="page">' + i + '</b>' : link(pagePath(n + 1), n + 1),
              ).join('') +
              '</nav>'
        yield {
          hub,
          path: pagePath(i),
          title: label,
          description: concise(description),
          collection: true,
          crumbs: [[root, title]],
          body:
            heading(
              title,
              caption,
              'From ' + slice[0].name + ' to ' + slice.at(-1).name,
            ) +
            searchBox(hub) +
            section('Browse by name', grid(slice) + nav),
        }
      }
    }
  }
  const overview = paginate
    ? section(
        hub === 'colleges' ? 'Browse by country' : 'Browse by destination and subject',
        grid(groupLinks.sort(sortByName)),
      )
    : [...groups]
        .sort(([a], [b]) => a.localeCompare(b, 'en'))
        .map(([name, items]) => section(name, grid(items)))
        .join('')
  yield {
    hub,
    path: root,
    title,
    description: intro,
    collection: true,
    crumbs: [],
    body: heading('Student directory', title, intro) + searchBox(hub) + overview,
  }
  for (const row of rows) {
    const college = hub === 'colleges'
    const crumbs = [[root, title]]
    if (paginate) crumbs.push(breadcrumbs.get(row.path))
    const summary = college
      ? row.name +
        ' in ' +
        row.info +
        '. ' +
        (row.enrollment ? 'Reported enrolment in 2024 was ' + number(row.enrollment) + '. ' : '') +
        'Find the institution website and compare colleges.'
      : hub === 'funding'
        ? row.name + ' from ' + row.provider + '. ' + row.amount + '. ' + row.eligibility
        : row.name + '. ' + row.description
    yield {
      hub,
      path: row.path,
      title: row.name + (college ? ' · ' + row.info : hub === 'funding' ? ' · ' + row.provider : ''),
      description: concise(summary),
      crumbs,
      school: college ? row : undefined,
      body: college ? collegeContent(row, db) : opportunityContent(hub, row, rows, db),
    }
  }
}

export async function generateCatalogue(server, out = 'dist',backlinks=new Map()) {
  const [raw, { funding, projects, activities }, { mergeAwards }] = await Promise.all([
    readFile('public/data/institutions.json', 'utf8'),
    server.ssrLoadModule('/src/data/opportunities.ts'),
    server.ssrLoadModule('/src/data/admissions.ts'),
  ])
  const db = catalogueData(JSON.parse(raw), mergeAwards(funding), projects, activities)
  const paths = new Set(),
    titles = new Set()
  await mkdir(out + '/catalogue-assets', { recursive: true })
  for (const [hub, rows] of Object.entries(db.rows)) {
    await mkdir(out + '/' + hub, { recursive: true })
    const search = rows.map((s) => [s.path, s.name, s.info, s.extra || ''])
    await writeFile(out + '/catalogue-assets/' + hub + '.json', JSON.stringify(search))
    const writes = []
    for (const page of cataloguePages(hub, rows, db)) {
      if (!/^\/[a-z-]+(?:\/[a-z0-9-]+)?$/.test(page.path) || paths.has(page.path) || titles.has(page.title))
        throw Error('Invalid or duplicate catalogue page ' + page.path)
      const post=backlinks.get(page.path)
      if(post) page.body+=section('Related reading',link(post.path,post.title))
      if(page.path==='/colleges')page.body+=section('Explore degree trends',link('/reading/universities','Compare subjects and historical admissions at US universities'))
      if(page.path==='/funding')page.body+=section('Compare awards',link('/reading/scholarships','University of Sydney scholarship guides'))
      if(page.path==='/activities')page.body+=section('Academic competitions',link('/reading/olympiads','Explore Olympiads by subject'))
      if(page.path==='/activities')page.body+=section('Writing about your projects',link('/reading/admissions','Application writing workshops'))
      paths.add(page.path)
      titles.add(page.title)
      writes.push(writeFile(out + page.path + '.html', render(page)))
      if (writes.length === 32) await Promise.all(writes.splice(0))
    }
    await Promise.all(writes)
    console.log('Public directory', hub, rows.length, 'records')
  }
  return [...paths]
}
