import { olympiadArticles, finder } from './olympiads.mjs'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
import { admissionArticles } from './admissionArticles.mjs'
import { hackathonArticles } from './hackathonArticles.mjs'
import { scholarshipArticles } from './scholarshipArticles.mjs'
import { universityArticles } from './universityArticles.mjs'
import { render, escape as esc, link } from './catalogue.mjs'
const collections = JSON.parse(await readFile('src/data/collections.json', 'utf8'))
const builders = {
  olympiads: olympiadArticles,
  universities: universityArticles,
  admissions: admissionArticles,
  scholarships: scholarshipArticles,
  hackathons: hackathonArticles,
}
const archive = (g) => '/reading/' + g.id
const blog = '/blog'
const credits = {
  olympiads: 'Independent student guide · Check the organiser for current notices',
  universities: 'Analysis of historical NCES IPEDS data',
  admissions: 'Fictional student examples for writing practice',
  scholarships: 'Independent comparison using published award records',
  hackathons: 'Design exercise with illustrative data',
}
const entry = (p) =>
  `<li><a href="${p.path}">${esc(p.title)}<small>${esc(p.location || p.group.name)} · ${p.minutes} min read</small></a></li>`
const table = (t) =>
  `<details class="figures" open><summary>Bachelor’s degrees by first major</summary><table><thead><tr>${t.headers.map((c) => '<th scope="col">' + esc(c) + '</th>').join('')}</tr></thead><tbody>${t.rows.map(([k, ...values]) => '<tr><th scope="row">' + esc(k) + '</th>' + values.map((v) => '<td>' + esc(v) + '</td>').join('') + '</tr>').join('')}</tbody></table></details>`
function article(p, others) {
  const g = p.group
  const headings = p.sections.map((s, i) => link('/blog/' + p.slug + '#section-' + i, s.heading)).join('')
  const sources = p.sources?.length
    ? `<section class="references"><h2>Sources and further reading</h2>${p.sources.map((t) => link(t.url, t.label)).join('')}</section>`
    : ''
  const body = `<article class="feature ${g.id}"><div class="intro"><p class="kicker">${esc(g.name)}</p><h1>${esc(p.title)}</h1><p class="lead">${esc(p.summary)}</p><p class="note">Admitiy · ${credits[g.id]}</p></div>
 <div class="reading"><aside><nav aria-label="In this article"><strong>In this article</strong>${headings}</nav></aside><div class="story">
 ${p.sections.map(({ heading, paragraphs }, i) => `<section id="section-${i}"><h2>${esc(heading)}</h2>${paragraphs.map((t) => '<p>' + esc(t) + '</p>').join('')}${i === 1 && p.table ? table(p.table) : ''}</section>`).join('')}
 ${sources}<details class="citation"><summary>Cite this article</summary><p>Admitiy. “${esc(p.title)}.” The Admitiy blog. <a href="https://admitiy.com${p.path}">https://admitiy.com${p.path}</a></p></details><section class="references"><h2>Explore on Admitiy</h2>${p.links.map((t) => link(t.path, t.label)).join('')}</section>
 </div></div></article><section><h2>Keep reading</h2><ul class="grid">${others.map(entry).join('')}</ul></section>`
  return render({
    path: p.path,
    title: p.title,
    description: p.summary,
    crumbs: [
      [blog, 'Blog'],
      [archive(g), g.name],
    ],
    body,
    article: p,
    reading: true,
  })
}
const words = (t) =>
  new Set(
    t
      .toLowerCase()
      .split(/[^\p{L}\p{N}]+/u)
      .filter((w) => w.length > 3),
  )
function similar(p, pool) {
  const excluded = new Set([p.path, ...p.links.map((l) => l.path)])
  return pool
    .filter((q) => !excluded.has(q.path))
    .map((q) => ({
      q,
      score:
        [...p.tokens].filter((t) => q.tokens.has(t)).length + (p.location && p.location === q.location ? 6 : 0),
    }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 3)
    .map((x) => x.q)
}
export async function generateArticles() {
  const all = [],
    paths = new Set(),
    titles = new Set(),
    keys = new Set(),
    descriptions = new Set(),
    bodies = new Set(),
    backlinks = new Map()
  await mkdir('dist/reading', { recursive: true })
  for (const g of collections) {
    const articles = await builders[g.id]()
    if (articles.length !== g.count) throw Error('Update count for ' + g.name)
    const rows = []
    for (const p of articles) {
      p.group = g
      p.path = '/blog/' + p.slug
      const body = p.sections.flatMap((s) => s.paragraphs).join(' ')
      p.wordCount = body.trim().split(/\s+/).length
      if (
        p.wordCount < 390 ||
        !p.links.length ||
        !p.keywords.length ||
        !/^[-a-z0-9]+$/.test(p.slug) ||
        /\bundefined\b|\bNaN\b/.test(body)
      )
        throw Error('Check ' + p.path + ' ' + p.wordCount)
      for (const [s, v] of [
        [paths, p.path],
        [titles, p.title],
        [descriptions, p.summary],
        [keys, p.keywords[0].toLowerCase()],
        [bodies, body],
      ]) {
        if (s.has(v)) throw Error('Duplicate ' + p.slug + ' ' + v.slice(0, 90))
        s.add(v)
      }
      p.minutes = Math.ceil(p.wordCount / 205)
      p.tokens = words([p.title, ...p.keywords].join(' '))
      for (const l of p.links)
        if (/^\/(funding|colleges)\//.test(l.path) && !backlinks.has(l.path))
          backlinks.set(l.path, { path: p.path, title: p.title })
      all.push(p)
      rows.push(p)
    }
    const hub = archive(g)
    const directory =
      g.id === 'olympiads'
        ? `<section class="exam-finder"><h2>What do you need today?</h2>
<div class="exam-links">${[
            ['olympiad-sof-results-roll-number-help', 'SOF results'],
            ['olympiad-sof-school-registration', 'School registration'],
            ['olympiad-ioqm-result-cutoff-region', 'IOQM cutoffs'],
            ['olympiad-nse-student-registration', 'NSE registration'],
            ['olympiad-maths-past-papers-and-solutions', 'Maths past papers'],
            ['olympiad-indian-computing-zio-zco', 'ZIO and ZCO'],
          ]
            .map(([slug, text]) => link('/blog/' + slug, text))
            .join('')}</div>
<h2>Official links by subject</h2><p>Match the organiser on your school circular before selecting an exam. Enter personal details only on the official portal.</p>
<div class="exam-grid">${finder.map(([name, exam, url]) => `<a href="${esc(url)}"><strong>${esc(name)} ↗</strong><span>${esc(exam)}</span></a>`).join('')}</div>
<p class="tools">${link('https://results.sofworld.org/results', 'Official SOF results ↗')} ${link('/olympiad-planner.csv', 'Download the study planner (CSV)')}</p>
<h2>Preparation and application guides</h2></section>`
        : ''
    const body = `<div class="intro ${g.id}"><p class="kicker">${g.name}</p><h1>${g.title}</h1><p class="lead">${g.description}</p></div>${directory}
  <div class="lookup" hidden><label>Search this collection<input type="search" autocomplete="off" placeholder="Search by topic or keyword"></label><p role="status"></p></div>
  <ul class="library">${rows
    .sort((a, b) => a.title.localeCompare(b.title, 'en'))
    .map(
      (p) =>
        `<li data-find="${esc(p.keywords.join(' '))}"><a href="${p.path}">${esc(p.title)}</a><small>${esc(p.location || p.group.name)} · ${p.minutes} min read</small></li>`,
    )
    .join('')}</ul><script defer src="/catalogue-assets/reading.js"></script>`
    await writeFile(
      'dist' + hub + '.html',
      render({
        path: hub,
        title: g.id === 'olympiads' ? 'Olympiad exams in India · Results, registration and past papers' : g.title,
        description: g.description,
        crumbs: [[blog, 'Blog']],
        body,
        collection: true,
        reading: true,
      }),
    )
    paths.add(hub)
    for (let i = 0; i < rows.length; i += 24)
      await Promise.all(
        rows.slice(i, i + 24).map((p) => writeFile('dist' + p.path + '.html', article(p, similar(p, rows)))),
      )
  }
  await writeFile(
    'dist/catalogue-assets/articles.json',
    JSON.stringify(all.map((p) => [p.path, p.title, p.group.name, p.keywords.join(' '), p.minutes])),
  )
  console.log('New articles', all.length, 'linked profiles', backlinks.size)
  return { paths: [...paths], backlinks, all }
}
