import { readFileSync } from 'node:fs'

const input = (file) => JSON.parse(readFileSync(new URL(file, import.meta.url), 'utf8').replace(/^\uFEFF/, ''))
const slugify = (value) =>
  value
    .normalize('NFKD')
    .toLowerCase()
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
const section = (heading, ...paragraphs) => ({ heading, paragraphs })
const provider = 'University of Sydney'

const evidence = {
  'Financial need':
    'Find the university’s definition of financial need and the particular assessment route it accepts. A personal account and a formal assessment serve different purposes. Keep sensitive records out of a general essay or enquiry and submit only what the university requests through its designated channel.',
  'Regional background':
    'Check exactly which period and location the regional criterion measures. A current address, the school you attended and the place you lived before university can lead to different answers. Ask which one counts before gathering a history of addresses.',
  International:
    'Compare the student category shown on your university record with the wording in the award terms. Studying overseas during school or spending a semester abroad tells you little about how the university classifies your enrolment. Ask the university to resolve any mismatch.',
  Domestic:
    'Look up the student classification attached to your offer or enrolment. If that classification might change before you start, ask which point in time the scholarship office uses. A residential address on its own does not settle that question.',
  Honours:
    'Mark where honours starts in your particular degree. An embedded honours pathway and a separate honours year may appear differently on a transcript. If your record still shows only the broader course, ask whether a separate approval or enrolment letter can clarify the stage.',
  Women:
    'Read how the university defines the applicant group and which study pathways it includes. For a combined degree, match the exact stream and entry year to your offer. Use the university’s private support channel if you need clarification about personal circumstances.',
  'Academic record':
    'Find the result the selection panel actually considers. It could refer to entry grades, a particular subject or a period of university study. Mark the relevant lines on a working copy of your transcript and check whether results still in progress can be considered.',
  'Instrument or performance criteria':
    'Put the official title of your principal study beside the instrument or performance area in the award terms. Playing a second instrument in an ensemble can be a different category. Check whether an existing audition is used before recording a new performance.',
  'Indigenous students':
    'Use the university’s own guidance on the applicant group, documentation and confidential support available. Ask the designated student support team about accepted evidence before requesting personal records. An academic statement is a separate task and should only cover the question the selection panel asks.',
  'New students':
    'Check the point at which the university treats a student as commencing. A transfer, deferral or previous study in a different degree can complicate that label. Note the first teaching period on your offer and clarify how previous credit is treated before completing a form.',
}

function money(x) {
  const a = x.amount
  if (a === 'TBC')
    return 'The directory leaves the value unconfirmed. Check the benefits section and the conditions for the relevant intake. If both leave the figure open, ask when the university expects to notify selected students of the value.'
  if (/credit point/i.test(a))
    return 'The calculation uses completed credit rather than a single headline rate. Ask which passing results the university counts and how it records any cap. A planned unit load and previously awarded credit can have different treatment.'
  if (/one.off|one year|1 year/i.test(a))
    return 'The stated period is limited. If the degree runs for several years, find the exact end of the award period and check whether future consideration requires another application.'
  if (/up to.*years/i.test(a))
    return 'Separate the published figure from the maximum duration. Read the continuation terms for each later year and look for any conditions tied to study load, progress or a particular course stage.'
  if (/up to|maximum/i.test(a))
    return 'The upper figure is a ceiling. Look for the rule that determines the value for an individual recipient, including whether a committee decides the final amount or a particular expense sets the limit.'
  if (/varies|variable|value determined|different|various|discretion/i.test(a))
    return 'The amount needs clarification. Find the current basis for setting the value and ask where an individual recipient would see the confirmed terms.'
  if (/approx/i.test(a))
    return 'An approximate figure is a guide to scale. Check the current award notice for a confirmed value and whether it describes the whole benefit or one instalment.'
  if (/p\.?a\b|annum|per year|annual/i.test(a))
    return 'The description uses a yearly figure. Check the schedule for the first payment and whether any later payment depends on continuing enrolment or a review of results.'
  if (/ or /i.test(a))
    return 'The description gives alternatives. Find the decision that separates the options, such as a course or award category, before recording a single value.'
  return 'Look up the payment schedule and the unit attached to the figure. A total, an instalment and a contribution towards one expense can look alike in a short directory entry.'
}

const routes = {
  pause:
    'The university page indicated a pause in applications when this guide was prepared. Check for a new round before doing any work on a submission. If the notice remains, use the criteria to prepare questions and move on to another programme whose intake you can confirm.',
  auto: 'The provider has described a process without a separate award application. Verify that this still applies to your cohort and identify which earlier action puts you in the assessment pool. An incomplete course application, missing result or unconfirmed study preference may require attention even when there is no scholarship form.',
  equity:
    'Follow the university’s instructions for the equity assessment and note whether an outside application service is involved. Check that the institution and intake you selected are correct. If the university also requests a separate response, keep the two submission references together.',
  form: 'Look for the application link on the official award page and check the round displayed after opening it. Read the questions in the form before drafting anything. Record any character limits, permitted file types and separate deadlines for supporting material, then work on the item with the longest lead time.',
  check:
    'Read the application section before starting an essay. Look for a nomination, consideration through an existing university process or a separate application. Identify who starts the process and where a decision will appear. If a department must act first, ask for its own internal timing.',
}

function describe(x) {
  const labels = {
    pause: 'check for a new intake before preparing documents',
    auto: 'confirm what triggers consideration without a separate application',
    equity: 'check the assessment route for equity applications',
    form: 'verify the round linked from the application page',
    check: 'identify who initiates consideration',
  }
  return x.name + ' — ' + labels[x.route] + '.'
}

const records = [
  'Keep a working copy of the conditions with the date you read them. Underline requirements separately from preferences. A word such as “may” is worth checking before you treat a possible selection factor as an automatic exclusion.',
  'In your comparison sheet, give every requirement a source and a status. Mark it confirmed only when you have both the current university wording and the matching record. Use “ask” when the course title or date still leaves room for interpretation.',
  'Read the conditions beyond the entry criteria. Note what happens if the recipient changes study load, takes leave or accepts another scholarship. If any of those choices is relevant to you, ask for clarification before assuming that two awards can be held together.',
  'Save the official link alongside the course and intake to which it applies. Record the opening and closing time in Sydney and in your own location where a deadline exists. Keep any earlier date for a referee or faculty nomination on a separate line.',
  'Check each document against the actual instructions. If the panel wants an official record, a screenshot of your timetable might leave out your name, course code or study period. Keep original documents intact and submit only the material requested.',
  'Write down the first step you can complete yourself and the first one that requires someone else. A course change, new transcript or departmental confirmation can take longer than editing an answer. Start with the dependency that could change the rest of your plan.',
]
const evidenceFallback = [
  'Treat the course title as a starting point. For each condition, identify a precise line on an offer, enrolment record or academic transcript that could establish it. If a course has changed its name, ask the faculty to confirm the correspondence between the two versions.',
  'If the selection process invites an example, use one that shows what you personally did. Identify a specific decision, the evidence you used and how you checked the outcome. Keep a distinction between work already completed and an idea you plan to pursue.',
  'When comparing awards open to more than one type of student, read the conditions for your own pathway separately. A coursework applicant and a research student might both appear on the same page but need different records of enrolment or progress.',
  'Check whether an offer, acceptance or active enrolment is required at the point of assessment. Each records a different event. If you are between stages, note which confirmation you already hold and the date on which the next one is expected.',
]

export function scholarshipArticles() {
  const awards = new Map(input('../src/data/sydney.json').map((x) => [x.url, x]))
  const groups = input('./scholarshipTopics.json')
  const stories = []
  for (const { topic, example, items } of groups) {
    const rows = items.map((x) => {
      const data = awards.get(x.url)
      if (!data || !x.question || !routes[x.route]) throw Error('Missing scholarship facts for ' + x.alias)
      return { ...data, ...x }
    })
    for (const [i, a] of rows.entries()) {
      const b = rows[(i + 1) % rows.length],
        c = rows[(i + Math.ceil(rows.length / 2)) % rows.length]
      const j = stories.length
      const tag = [...a.tags, ...(a.audience.length === 1 ? a.audience : [])].find((k) => evidence[k])
      const category = (x) => x.audience.map((t) => t.toLowerCase()).join(' and ')
      const audience =
        category(a) === category(b) && category(a) === category(c)
          ? 'All three directory entries include ' +
            category(a) +
            ' students. That shared label leaves the academic conditions unresolved. Check the university’s exact definitions, especially if your programme or classification is changing.'
          : 'The directory lists ' +
            category(a) +
            ' students for ' +
            a.alias +
            ', ' +
            category(b) +
            ' students for ' +
            b.alias +
            ' and ' +
            category(c) +
            ' students for ' +
            c.alias +
            '. Verify your own classification against the official terms before comparing the academic criteria.'
      const amounts = (x) => (x.amount === 'TBC' ? 'value unconfirmed' : x.amount.replace(/\.$/, ''))
      const benefit = [a, b, c].every((x) => x.amount === 'TBC')
        ? 'None of these three entries has a confirmed figure in the directory. Ask whether the award covers a specific cost, takes the form of a tuition credit or provides a payment. The distinction matters if you are comparing support for the same period of study.'
        : 'For comparison, the directory pairs ' +
          b.alias +
          ' with “' +
          amounts(b) +
          '” and ' +
          c.alias +
          ' with “' +
          amounts(c) +
          '”. Look at the duration and purpose alongside the number. Confirm all three values on the university pages for your own intake.'
      const sections = [
        section(
          'Where to start with ' + a.alias,
          'Considering ' +
            a.name +
            ' at the University of Sydney? Start by checking ' +
            a.focus +
            '. A useful question to take to the university is “' +
            a.question +
            '”',
          example,
        ),
        section(
          'How the other two awards differ',
          b.name +
            ' brings a different question into the comparison. Review ' +
            b.focus +
            '. In practical terms, ask “' +
            b.question +
            '”',
          'For ' +
            c.name +
            ', the point to investigate is ' +
            c.focus +
            '. Before treating it as an alternative, check one detail with the provider. “' +
            c.question +
            '”',
          audience,
        ),
        section(
          'Which evidence belongs in your file?',
          evidence[tag] || evidenceFallback[j % evidenceFallback.length],
          records[j % records.length],
        ),
        section(
          'Reading the benefit for ' + a.alias,
          (a.amount === 'TBC' ? '' : 'The directory records “' + amounts(a) + '” for ' + a.alias + '. ') +
            money(a),
          benefit,
        ),
        section(
          'A checklist for the current intake',
          routes[a.route],
          'Check the two comparison routes independently. ' + describe(b) + ' ' + describe(c),
          records[(j + 2 + (i % 3)) % records.length],
        ),
      ]
      const keys = [
        a.name + ' eligibility',
        a.alias + ' vs ' + b.alias,
        'University of Sydney ' + topic + ' scholarships',
      ]
      const title = [
        a.alias + ' scholarship guide for Sydney applicants',
        a.alias + ' vs ' + b.alias + ' at Sydney',
        'How to check ' + a.alias + ' scholarship eligibility',
        a.alias + ' funding and two related Sydney awards',
        'Applying for ' + a.alias + ' at the University of Sydney',
        a.alias + ' scholarship terms and application checklist',
      ][j % 6]
      const summary =
        'Compare ' +
        a.alias +
        ', ' +
        b.alias +
        ' and ' +
        c.alias +
        ' at the University of Sydney. Check eligibility, award terms and application steps.'
      const brief = 'Compare ' + a.alias + ' with two other Sydney awards. Check ' + a.focus + '.'
      stories.push({
        slug: 'scholarship-' + slugify(a.alias) + '-sydney-guide',
        title,
        summary:
          summary.length <= 164
            ? summary
            : brief.length <= 164
              ? brief
              : 'Review ' +
                a.alias +
                ' alongside two other University of Sydney awards. Compare application routes, eligibility and evidence.',
        keywords: keys,
        sections,
        links: [a, b, c].map((x) => ({
          path: '/funding/' + slugify(x.name + ' ' + provider),
          label: x.alias + ' award details',
        })),
        sources: [a, b, c].map((x) => ({ url: x.url, label: provider + ' · ' + x.name })),
      })
    }
  }
  return stories
}
