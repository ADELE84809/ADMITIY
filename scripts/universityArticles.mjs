import { readFile } from 'node:fs/promises'
const stats = JSON.parse(await readFile('scripts/degreeData.json', 'utf8'))
// Plain-language labels for broad two-digit NCES CIP families.
const fields = {
  '01': 'Agriculture and related sciences',
  '03': 'Natural resources and conservation',
  '04': 'Architecture',
  '05': 'Area, ethnic and cultural studies',
  '09': 'Communication and journalism',
  10: 'Communications technology',
  11: 'Computer and information sciences',
  12: 'Personal and culinary services',
  13: 'Education',
  14: 'Engineering',
  15: 'Engineering technologies',
  16: 'Languages and linguistics',
  19: 'Family and consumer sciences',
  22: 'Legal studies',
  23: 'English and literature',
  24: 'Liberal arts and general studies',
  25: 'Library science',
  26: 'Biological and biomedical sciences',
  27: 'Mathematics and statistics',
  29: 'Military technologies',
  30: 'Interdisciplinary studies',
  31: 'Recreation, fitness and kinesiology',
  38: 'Philosophy and religious studies',
  39: 'Theology and religious vocations',
  40: 'Physical sciences',
  41: 'Science technologies',
  42: 'Psychology',
  43: 'Security and protective services',
  44: 'Public administration and social services',
  45: 'Social sciences',
  46: 'Construction trades',
  47: 'Repair technologies',
  48: 'Precision production',
  49: 'Transportation',
  50: 'Visual and performing arts',
  51: 'Health professions',
  52: 'Business and management',
  54: 'History',
}
const questions = {
  '01': 'Find one field or laboratory course and check where it meets. Map the journey from the main campus, then see whether the timetable leaves room for another lab on the same day.',
  '03': 'Look for the split between field observation, environmental policy and data analysis. Read a sample project to see whether you would spend your time collecting samples, interpreting maps or writing recommendations.',
  '09': 'Look for a student publication or production course and check who can contribute. Ask whether first-year students pitch their own work, edit other students’ drafts or start by observing a newsroom.',
  10: 'Read the equipment policy for a production class. Ask when you can reserve space independently, whether training is required and how a commuter could finish an edit outside scheduled studio hours.',
  11: 'Trace a route from introductory programming to a project course. Check whether a student outside the major can register for the first two prerequisites and when an internal application would be due.',
  13: 'Find out when classroom observation starts. Ask how a school placement is assigned, how students travel there and whether a morning in a classroom conflicts with a required lecture.',
  14: 'Check whether you enter a particular branch immediately or complete a shared first year. Follow a design course backwards to its maths prerequisites and look for the first opportunity to build in a team.',
  15: 'Choose one lab and inspect the assessment. Compare the time spent setting up equipment, measuring a process and documenting a result with the time devoted to theoretical analysis.',
  19: 'Compare human development, design and consumer research within this family. Pick a sample assignment from the track you want and identify the setting where students gather evidence.',
  23: 'Look beyond the reading list. Find the first seminar where a student revises a substantial paper after individual feedback, and ask whether creative work can satisfy any of the requirements.',
  24: 'Check how broadly you can combine departments. Try fitting a language sequence and a quantitative course into a single year, including the prerequisites for the courses you hope to take later.',
  26: 'Compare the weekly schedule of a lecture with its associated lab. Ask whether students can join a research group for credit, what preparation is expected and when places are usually allocated.',
  30: 'Identify the department responsible for advising. Map which courses come from other departments and ask how a student gets a place if those courses give priority to their own majors.',
  31: 'Compare the practical placements, anatomy coursework and study of organisations across the available tracks. Look for a sample week that shows how placements fit around scheduled classes.',
  40: 'Check the sequence of maths, laboratory and lecture prerequisites. Highlight any course offered only once a year and ask how a student entering at a different maths level would progress.',
  42: 'Look for the first statistics course and the first research design assignment. Ask whether students work with an existing dataset or collect original observations under supervision.',
  43: 'Compare policy analysis with applied training in the actual curriculum. Ask which placements are available to your applicant group before building an application around a particular experience.',
  44: 'Look for the balance between public policy, programme evaluation and supervised placements. Ask what a first placement involves and how many hours students need to reserve outside lectures.',
  45: 'Compare methods courses across the departments that interest you. Look for a sample project using interviews, archives or a dataset, and ask what a student submits at the end of the term.',
  49: 'Separate the operational, technical and management routes in the catalogue. Ask which parts of the course require access to specialist facilities and how practical sessions are scheduled.',
  50: 'Read the portfolio or audition instructions for your precise route. Find out when students gain access to rehearsal or studio space and what an assessment looks like after the first term.',
  51: 'Identify the exact qualification and check whether progression involves a second application. Ask when supervised experience begins, how sites are allocated and what happens if the first choice is full.',
  52: 'Compare the common business core with the point at which students choose a concentration. Look for the first class where you analyse a real organisation and ask whether access depends on a separate selection process.',
}
const fmt = (n) => n.toLocaleString('en-US')
const pct = (n, total) => ((100 * n) / total).toFixed(1) + '%'
const codes = (t) =>
  Object.keys(t)
    .filter((k) => k !== '99')
    .sort((a, b) => t[b] - t[a] || a.localeCompare(b))
const change = (a, b) => (a === b ? 'unchanged' : fmt(Math.abs(b - a)) + (b > a ? ' higher' : ' lower'))
const section = (heading, ...paragraphs) => ({ heading, paragraphs })
const slug = (s) =>
  s
    .toLowerCase()
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
export async function universityArticles() {
  const db = new Map(JSON.parse(await readFile('public/data/institutions.json', 'utf8')).map((s) => [s.id, s]))
  const all = stats.map((row) => ({ ...row, ...db.get(row.id) }))
  for (const s of all) {
    s.path = '/colleges/' + slug(s.name) + '-' + s.id
    s.slug = slug(s.name) + '-majors-and-admissions'
  }
  return all.map((s) => {
    const [y0, y1, y] = s.degrees,
      [a, b, c] = s.admissions
    const n = s.name
    const ranked = codes(y)
    const [one, two, three] = ranked
    const lead = fields[one],
      next = fields[two]
    const state = s.city.split(', ').at(-1)
    const candidates = all.filter((t) => t !== s && t.degrees[2][one])
    const score = (t) =>
      (t.city.endsWith(', ' + state) ? 1 : 0) +
      (s.kind === t.kind ? 0.4 : 0) -
      Math.abs(Math.log(t.degrees[2]['99'] / y['99']))
    const peer = candidates.sort((a, b) => score(b) - score(a))[0]
    const other = peer?.degrees[2]
    const gains = ranked
      .filter((k) => k !== one)
      .sort((j, k) => Math.abs(y[k] - (y0[k] || 0)) - Math.abs(y[j] - (y0[j] || 0)))
    const shift = gains[0]
    const delta = 100 * (y[one] / y['99'] - (y0[one] || 0) / y0['99'])
    const sum = y[one] + y[two] + y[three]
    const title = `${n} majors and admissions data`
    const summary = `Compare ${fmt(y['99'])} bachelor’s degrees at ${n} in 2023–24 across ${ranked.length} fields. See the three-year trend and historical admissions figures.`
    const first = `${lead} ${y[one] === y[two] ? 'shared the lead' : 'was the largest field'} at ${n} in ${s.city} by number of bachelor’s degrees awarded in 2023–24. The university reported ${fmt(y[one])} in that category, or ${pct(y[one], y['99'])} of the total. ${next} accounted for ${fmt(y[two])} (${pct(y[two], y['99'])}).`
    const same =
      delta > 0.05
        ? 'grew by ' + delta.toFixed(1) + ' percentage points'
        : delta < -0.05
          ? 'fell by ' + Math.abs(delta).toFixed(1) + ' percentage points'
          : 'changed by less than a tenth of a percentage point'
    const discuss = peer
      ? section(
          'A comparison with ' + peer.name,
          `For a second point of reference, look at ${peer.name} in ${peer.city}. It reported ${fmt(other[one])} awards in ${lead.toLowerCase()} out of ${fmt(other['99'])} bachelor’s degrees. That works out to ${pct(other[one], other['99'])}, compared with ${pct(y[one], y['99'])} at ${n}. This comparison favours institutions with similar award totals, the same state or the same public or private status.`,
          `${other[one] > y[one] !== other[one] / other['99'] > y[one] / y['99'] ? 'The order changes depending on whether you look at counts or percentages.' : 'Read the counts and the percentages together.'} Counts describe the scale of past completions. Shares tell you how much of the institution’s degree activity fell in that field. Neither measure tells you how many students share a tutorial or how much time an adviser can offer.`,
        )
      : section(
          'Checking a specialist field',
          'This field has no second match in the selected set. Compare the department’s published curriculum and examples of student work before drawing a conclusion from the number of degrees alone.',
        )
    const sections = [
      section(
        'Which subjects account for the most degrees?',
        first,
        `Add ${fields[three].toLowerCase()} with ${fmt(y[three])} awards and the three largest categories together represent ${pct(sum, y['99'])}. The remaining ${ranked.length - 3} fields account for ${fmt(y['99'] - sum)} degrees. These are broad subject families. A single line can include several majors with different entry routes.`,
      ),
      section(
        'How the subject mix changed over three years',
        `Across all subjects the totals were ${fmt(y0['99'])} in 2021–22, ${fmt(y1['99'])} in 2022–23 and ${fmt(y['99'])} in 2023–24. Over those same years the counts for ${lead.toLowerCase()} were ${fmt(y0[one] || 0)}, ${fmt(y1[one] || 0)} and ${fmt(y[one])}. Its share of all bachelor’s degrees ${same} between the first and last years.`,
        `Another shift worth checking is in ${fields[shift].toLowerCase()}. The latest count of ${fmt(y[shift])} was ${change(y0[shift] || 0, y[shift])} compared with 2021–22. Check for renamed departments or changes in reporting before treating a change in awards as a change in student demand.`,
      ),
      discuss,
      section(
        'What the admissions figures mean',
        `For fall 2023 the institution reported ${fmt(a)} first-time, degree- or certificate-seeking undergraduate applicants, ${fmt(b)} admissions and ${fmt(c)} students who enrolled. The historical admission rate was ${pct(b, a)}. Of the admitted students, ${pct(c, b)} enrolled. That second measure is called yield. It uses only admitted students as its denominator.`,
        `These figures cover the institution as a whole in one earlier cycle. The students graduating in 2023–24 generally entered in different years. Dividing degrees by applications would mix separate cohorts. For your own planning, confirm whether your course uses direct admission, later entry to a major or an additional review.`,
      ),
      section(
        'Two questions for a department visit',
        lead + ' — ' + questions[one],
        next + ' — ' + questions[two],
      ),
      section(
        'How to read the records',
        `We grouped first majors from NCES IPEDS completion files by two-digit CIP subject family, counting bachelor’s awards only. Second majors are excluded. The table follows each family across the three reporting years. A zero means no awards counted under that code. Check the current catalogue for course availability and the admissions office for this year’s requirements.`,
      ),
    ]
    const table = {
      headers: ['Field', '2021–22', '2022–23', '2023–24'],
      rows: [...ranked, ...new Set([...codes(y0), ...codes(y1)].filter((k) => !y[k]))].map((k) => [
        fields[k],
        ...s.degrees.map((t) => fmt(t[k] || 0)),
      ]),
    }
    if (!questions[one] || !questions[two] || table.rows.some((r) => !r[0])) throw Error('Review codes ' + n)
    return {
      slug: s.slug,
      title,
      summary,
      table,
      sections,
      school: s.id,
      location: s.city,
      keywords: [
        n + ' majors',
        n + ' acceptance rate 2023',
        n + ' ' + lead.toLowerCase(),
        n + ' undergraduate admissions',
        s.city + ' colleges',
        ...[s.aliases].filter((a) => a && a.trim() && a.length < 72),
      ],
      links: [
        { path: s.path, label: n + ' profile' },
        ...(peer ? [{ path: '/blog/' + peer.slug, label: peer.name + ' degree trends' }] : []),
        { path: '/funding', label: 'Find scholarships' },
      ],
      sources: [
        {
          url: 'https://nces.ed.gov/collegenavigator/?id=' + s.id.slice(3),
          label: 'NCES College Navigator · ' + n,
        },
        {
          url: 'https://nces.ed.gov/ipeds/datacenter/DataFiles.aspx?gotoReportId=7&year=2024',
          label: 'IPEDS completion files C2022_A through C2024_A',
        },
        {
          url: 'https://nces.ed.gov/ipeds/datacenter/DataFiles.aspx?gotoReportId=7&year=2023',
          label: 'IPEDS admissions file ADM2023',
        },
        { url: s.url, label: 'Institution website' },
      ],
    }
  })
}
