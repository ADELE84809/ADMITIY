import type { BlogPost } from './blogPosts'
import { awards, displayDate, reviewed, satDates, satSource } from './admissions'

const mit = { label: 'MIT Admissions · Tests and scores', url: 'https://mitadmissions.org/apply/firstyear/tests-scores/' }
const uc = { label: 'University of California · First-year application', url: 'https://admission.universityofcalifornia.edu/how-to-apply/applying-as-a-first-year/filling-out-the-application.html' }
const board = { label: 'College Board · SAT dates and deadlines', url: satSource }
const ucas = { label: 'UCAS · Undergraduate application deadlines', url: 'https://www.ucas.com/applying/applying-to-university/dates-and-deadlines-for-uni-applications' }
const funding = awards.map(a => ({ label: a.provider + ' · ' + a.name, url: a.website_url }))
const editorial = { updated: reviewed, author: 'Admitiy Editorial Team', readMinutes: 2 }

export const guides: BlogPost[] = [
  {
    ...editorial,
    slug: 'ai-college-essay-cheating',
    title: 'Is using AI on a college essay cheating?',
    excerpt: 'Yale draws a line between asking for feedback and outsourcing your story. See how to spot that line in a Common App draft.',
    category: 'Controversial', featured: true,
    tags: ['AI college essay policy', 'ChatGPT and Common App essays', 'Yale admissions', 'personal statement editing', 'application ethics'],
    sources: [{ label: 'Yale Undergraduate Admissions · AI policy', url: 'https://admissions.yale.edu/ai-policy' }],
    content: [
      { type: 'p', text: 'Picture two applicants. One has a parent who edits magazines. The other has a phone and a few evenings after work. Both want someone to point out the confusing parts of a first draft. Should only the first student get help?' },
      { type: 'p', text: 'We think a blanket ban on feedback would reward access to private coaching. But a tool that silently replaces a student’s judgment can erase the very thing a reader wants to understand.' },
      { type: 'h2', text: 'Where Yale draws the line' },
      { type: 'p', text: 'Yale allows early brainstorming and checks for grammar or spelling. Submitting an AI-written response can put an offer of admission at risk. Other colleges can set different rules, so check each policy before opening an editing tool.' },
      { type: 'h2', text: 'Take the bus route example' },
      { type: 'p', text: 'Imagine you kept a notebook of missed buses because your sister kept arriving late to school. Your first draft spends three paragraphs describing traffic and one sentence on what you did about it.' },
      { type: 'list', items: [
        'A useful question for a reader is “Where did you first understand why I was counting the buses?” You decide which scene comes first.',
        'A request to rewrite the opening as a moving account of civic leadership hands over the central creative decision. It could also inflate an ordinary family responsibility into an invented campaign.',
        'Try writing the scene yourself from memory. What was on the first page of that notebook? Whose bus did you miss while taking notes?',
      ] },
      { type: 'h2', text: 'Keep an editing record' },
      { type: 'p', text: 'Save the first draft and record the feedback that changed your mind. Read the result aloud. If a line sounds impressive but you cannot explain why you wrote it, start that sentence again. Leave other people’s private details out of prompts.' },
    ],
    faqs: [{ q: 'Can I use ChatGPT to proofread a Yale essay?', a: 'Yale allows spelling and grammar checks. Keep the substance, structure and wording your own, and review the current policy before submitting.' }],
  },
  {
    ...editorial,
    slug: 'sat-retake-worth-it-mit-uc',
    title: 'Is a higher SAT score worth another exam fee?',
    excerpt: 'MIT requires a test. The University of California ignores SAT and ACT scores for admission. Which policy should determine your next six Saturdays?',
    category: 'Controversial', featured: true,
    tags: ['SAT retake strategy', 'MIT SAT requirements', 'UC test-free policy', 'ACT vs SAT', 'international applicants', '2027 SAT dates'],
    sources: [mit, uc, board],
    content: [
      { type: 'p', text: 'A student with a 1450 can spend six Saturdays chasing a 1500. A friend with the same score can spend them finishing a portfolio. It is easy to call the first student more ambitious until you see where each is applying.' },
      { type: 'h2', text: 'Start with two rows in a spreadsheet' },
      { type: 'list', items: [
        'MIT requires an SAT or ACT for first-year applicants. Record the latest eligible test date for your round and whether you already have a test on file.',
        'The University of California excludes SAT and ACT scores from admission and scholarship decisions. A retake solely for those decisions adds no value. Separate requirements such as English proficiency still deserve their own check.',
      ] },
      { type: 'p', text: 'A testing requirement tells you whether you need a result. It tells you very little about the value of an extra 50 points. Treat published score ranges as descriptions of a previous class. They cannot tell you what would happen if the same applicant submitted a different score.' },
      { type: 'h2', text: 'Run a one-week experiment before paying' },
      { type: 'p', text: 'Take a timed practice test. Label every miss as a gap in knowledge, a reading mistake or a time problem. Spend a week on the most common cause, then try unfamiliar questions. A repeated gain on new material is a better reason to book than a high score on a familiar test.' },
      { type: 'callout', text: 'Write down the work you would give up for a retake. If it is a scholarship essay due next week, finish that first. If the score cannot arrive in time, cross that school off the retake calculation.' },
    ],
    faqs: [{ q: 'Will a better SAT help me win a UC scholarship?', a: 'UC says it excludes these scores from scholarship decisions. Check independent scholarship providers separately.' }],
  },
  {
    ...editorial,
    slug: 'full-tuition-vs-full-ride-uk',
    title: 'When a “full scholarship” still leaves rent unpaid',
    excerpt: 'Compare Reach Oxford, Bristol Think Big and UCL Global for 2027 entry. The phrase “full tuition” leaves a crucial question unanswered.',
    category: 'Controversial', featured: true,
    tags: ['full tuition vs full ride', 'UK scholarships for Indian students', 'UCL Global Undergraduate Scholarship', 'Think Big Bristol', 'Reach Oxford 2027', 'living costs'],
    sources: funding,
    content: [
      { type: 'p', text: 'The most expensive word in a scholarship announcement can be “full”. A family sees it and stops comparing costs. An award letter might apply it only to the line marked tuition.' },
      { type: 'h2', text: 'Three offers a family might confuse' },
      { type: 'p', text: 'Reach Oxford lists course fees, a living grant and an annual return flight. Bristol describes Think Big as help with tuition. UCL offers several versions of its global undergraduate scholarship, with living support attached to only some awards. Even two students who win at the same university could face different bills.' },
      { type: 'h2', text: 'Try the rent test' },
      { type: 'p', text: 'Imagine a fictional award that covers £24,000 of annual fees in full. Your housing estimate is £800 a month for ten months. Food and travel add another £250 each month. You still need £10,500 before any deposits, equipment or travel home. These figures illustrate the calculation. Actual costs at each university vary.' },
      { type: 'list', items: [
        'List costs for every year, including holidays if the tenancy continues through summer.',
        'Subtract only confirmed grants. Keep pending awards in a separate column and record renewal conditions.',
        'Write down when the first payment arrives. A grant paid after enrolment may leave an earlier housing deposit uncovered.',
      ] },
      { type: 'callout', text: 'Ask the funding office for the costs that remain after the specific award in your letter. A smaller scholarship at a cheaper campus can leave a smaller bill.' },
    ],
  },
  {
    ...editorial, published: '2026-12-10',
    slug: 'sat-2026-guide-indian-students',
    title: 'Spring SAT dates in India and when to register',
    excerpt: 'March, May and June digital SAT dates, regular and late registration deadlines, and a planning checklist for Indian students.',
    category: 'Exams', tags: ['SAT exam dates 2027 India', 'digital SAT registration', 'SAT late deadline', 'College Board', 'SAT device loan'],
    sources: [board, mit, uc],
    content: [
      { type: 'h2', text: 'Spring weekend SAT calendar' },
      { type: 'p', text: 'College Board lists the same weekend dates for US and international test takers. Registration closes at 11:59 pm US Eastern time. Check your local time and test centre availability before making travel plans.' },
      { type: 'list', items: satDates.map(d => displayDate(d.test) + ' test · Register by ' + displayDate(d.register) + ' · Late deadline ' + displayDate(d.late)) },
      { type: 'callout', text: 'Need to borrow a device? Register and request one at least 30 days before the test. Waiting for the regular registration deadline can leave you without a device.' },
      { type: 'h2', text: 'Which date fits your application?' },
      { type: 'p', text: 'Work backwards from the last test your college accepts. A spring 2027 sitting may be too late for a course starting that autumn. Check board exams, school practicals and travel dates against the available centres.' },
      { type: 'h2', text: 'Set a useful practice target' },
      { type: 'p', text: 'Check whether your colleges use the SAT at all. MIT requires either the SAT or ACT, while UC excludes both from its admission decisions. Take a timed practice test, review your mistakes by topic and try a fresh set after a week. Track accuracy and time separately.' },
    ],
  },
  {
    ...editorial, published: '2026-12-10',
    slug: 'scholarships-indian-students-fully-funded',
    title: 'UK undergraduate scholarships for Indian students',
    excerpt: 'Check deadlines, eligibility and funding at Oxford, Bristol and UCL. See which awards require an offer and which let you apply earlier.',
    category: 'Guides', tags: ['2027 scholarship deadlines', 'Indian students abroad', 'undergraduate financial aid', 'UCAS', 'Reach Oxford', 'Think Big', 'UCL Global'],
    sources: [ucas, ...funding],
    content: [
      { type: 'h2', text: 'First check the course deadline' },
      { type: 'p', text: 'UCAS sets 13 January 2027 at 6 pm UK time as the equal consideration deadline for most 2027 undergraduate courses. Courses with an October deadline, including Oxford, follow an earlier schedule. A scholarship deadline does not extend the admission deadline.' },
      ...awards.flatMap(a => [
        { type: 'h2' as const, text: a.name },
        { type: 'p' as const, text: 'Application deadline · ' + displayDate(a.deadline) },
        { type: 'p' as const, text: a.eligibility + ' ' + a.description },
        { type: 'list' as const, items: [a.amount, ...(a.requirements ?? [])] },
      ]),
      { type: 'callout', text: 'Before accepting a place, check which costs remain, whether funding renews and what evidence the provider needs. Save a copy of the award conditions with your budget.' },
    ],
  },
]
