import type { Scholarship, ResearchOpportunity, Extracurricular } from '../lib/supabase'
import sydney from './sydney.json'
import research from './research.json'

const partnerAwards = [
  [
    'Warwick Undergraduate Global Excellence Scholarship',
    'University of Warwick',
    'United Kingdom',
    'Check offer requirements, eligible courses and the separate application.',
    'https://warwick.ac.uk/study/scholarships-and-bursaries/global-excellence-2027/faqs/',
  ],
  [
    'Undergraduate International Excellence Scholarships',
    'University of Leeds',
    'United Kingdom',
    'Review eligible degrees and any automatic consideration for international students.',
    'https://www.leeds.ac.uk/scholarship/15/undergraduate-international-excellence-scholarships',
  ],
  [
    'International Undergraduate Scholarship',
    'University of Sheffield',
    'United Kingdom',
    'Confirm the entry year, overseas fee classification and exclusions.',
    'https://sheffield.ac.uk/international/fees-and-funding/scholarships/undergraduate',
  ],
  [
    'International Excellence Scholarship',
    'University of St Andrews',
    'United Kingdom',
    'Check merit criteria and when to apply for funding after your course application.',
    'https://www.st-andrews.ac.uk/study/scholarships/scholarships-catalogue/undergraduate-scholarships/international-excellence-scholarship/',
  ],
  [
    'International Undergraduate Scholarships',
    'University of St Andrews',
    'United Kingdom',
    'Review financial need requirements and prepare supporting evidence.',
    'https://www.st-andrews.ac.uk/study/scholarships/scholarships-catalogue/undergraduate-scholarships/university-of-st-andrews-international-undergraduate-scholarships/',
  ],
  [
    'Global Futures Scholarships',
    'University of Manchester',
    'United Kingdom',
    'Eligibility varies by home country and degree level.',
    'https://www.manchester.ac.uk/study/international/finance-and-scholarships/funding/global-futures-scholarship/index.htm',
  ],
  [
    'International Undergraduate Scholarship',
    'Royal Holloway, University of London',
    'United Kingdom',
    'Check entry qualifications and degree restrictions.',
    'https://www.royalholloway.ac.uk/studying-here/fees-and-funding/scholarships/royal-holloway-international-undergraduate-scholarship/',
  ],
  [
    'Exeter Excellence Scholarships',
    'University of Exeter',
    'United Kingdom',
    'Select your degree level and check international tuition status.',
    'https://www.exeter.ac.uk/study/funding/exeterexcellence/',
  ],
  [
    'Stamps Scholarship',
    'University of Miami',
    'United States',
    'Check first-year application deadlines and merit selection.',
    'https://admissions.miami.edu/undergraduate/financial-aid/scholarships/stamps/index.html',
  ],
  [
    'Cornelius Vanderbilt Scholarship',
    'Vanderbilt University',
    'United States',
    'Review signature merit scholarship deadlines and the separate application.',
    'https://www.vanderbilt.edu/scholarships/signature/',
  ],
  [
    'Emory University Scholar Programs',
    'Emory University',
    'United States',
    'Check the early merit consideration date and application questions.',
    'https://apply.emory.edu/financial-aid/scholar-program',
  ],
  [
    'Cooke College Scholarship Program',
    'Jack Kent Cooke Foundation',
    'United States',
    'High school seniors should check US school and financial need requirements.',
    'https://www.jkcf.org/our-scholarships/college-scholarship-program/how-to-apply/',
  ],
  [
    'Coca-Cola Scholars Program',
    'Coca-Cola Scholars Foundation',
    'United States',
    'Check graduation year, US school and residency requirements.',
    'https://www.coca-colascholarsfoundation.org/apply/',
  ],
  [
    'Central Sector Scheme of Scholarship for College and University Students',
    'Ministry of Education',
    'India',
    'Review Class 12 results, family income limits and the National Scholarship Portal.',
    'https://scholarships.gov.in/public/schemeGuidelines/FAQ_DOHE_CSSS.pdf',
  ],
  [
    'Aditya Birla Scholarship',
    'Aditya Birla Group',
    'India',
    'Check participating institutions and the campus nomination route.',
    'https://www.adityabirlascholars.net/the-scholarship/',
  ],
  [
    'Foundation For Excellence Scholarship',
    'Foundation For Excellence',
    'India',
    'Review eligible professional degrees, financial need and entrance exam criteria.',
    'https://ffe.org/scholarships/',
  ],
  [
    'FFE WSP Scholarship Program',
    'Foundation For Excellence',
    'India',
    'Check the eligible institutions and engineering disciplines.',
    'https://ffe.org/ffe-wsp-scholarship-program/',
  ],
  [
    'FFE Cognizant Outreach Scholarship Program',
    'Foundation For Excellence',
    'India',
    'Review college, course and selection requirements.',
    'https://ffe.org/ffe-cognizant-outreach-scholarship-program/',
  ],

  [
    'Reliance Foundation Undergraduate Scholarships',
    'Reliance Foundation',
    'India',
    'First-year undergraduate students in India. Check the income and academic criteria.',
    'https://scholarships.reliancefoundation.org/UG_Scholarship.aspx',
  ],
  [
    'Lester B. Pearson International Scholarships',
    'University of Toronto',
    'Canada',
    'International undergraduate applicants. Ask your school about nomination.',
    'https://future.utoronto.ca/pearson-scholarships',
  ],
  [
    'International Scholars Program',
    'University of British Columbia',
    'Canada',
    'International undergraduate students with substantial financial need. Review the nomination route.',
    'https://you.ubc.ca/financial-planning/scholarships-awards-international-students/',
  ],
  [
    'GREAT Scholarships',
    'British Council',
    'United Kingdom',
    'Applicants to eligible postgraduate courses from participating countries.',
    'https://study-uk.britishcouncil.org/scholarships-funding/great-scholarships',
  ],
]

export const funding: Scholarship[] = [
  ...partnerAwards.map(([name, provider, category, eligibility, website_url]) => ({
    id: 'global-' + provider + '-' + name,
    name,
    provider,
    category,
    eligibility,
    website_url,
    description: 'Check the current application round and list of eligible programmes.',
    deadline: '',
    level: null,
    amount: 'See award terms',
    requirements: null,
    posted_date: '',
    is_new: false,
  })),
  ...sydney.map((x) => ({
    id: 'sydney-' + x.url.split('/').pop(),
    name: x.name,
    provider: 'University of Sydney',
    category: x.subject,
    level: 'Australia',
    eligibility:
      x.audience.join(' and ') +
      ' students. ' +
      (x.tags.length
        ? 'Check criteria for ' + x.tags.join(', ') + '.'
        : 'Check the eligible degrees and year of study.'),
    website_url: x.url,
    description:
      'Undergraduate or honours funding in ' +
      (x.subject === 'General' ? 'eligible programmes' : x.subject.toLowerCase()) +
      '.',
    deadline: '',
    amount: x.amount === 'TBC' ? 'Amount to be confirmed' : x.amount,
    requirements: null,
    posted_date: '',
    is_new: false,
  })),
]

export const projects: ResearchOpportunity[] = research.map(
  ([name, organization, field, description, website_url, location]) => {
    const volunteer = organization === 'NASA Citizen Science'
    return {
      name,
      organization,
      field,
      description,
      website_url,
      location,
      id: 'project-' + website_url,
      duration: null,
      is_paid: false,
      is_remote: location === 'Online',
      application_deadline: null,
      prestige: '',
      evidence: null,
      skills_gained: null,
      stipend: volunteer ? 'Volunteer' : 'Check fees and funding',
      eligibility: volunteer
        ? 'Check age, account and participation rules on the project page.'
        : 'Check school year, residency, costs and the next intake with the programme.',
    }
  },
)

const ideas = `STEM|Community transit atlas|Map walking times between bus stops and local libraries.|Compare timetables with observations and publish a route guide.|Mapping,Data visualisation|3
Community Service|Homework circle|Ask a teacher which topic needs more practice. Run a weekly small-group clinic.|Use an anonymous exit question to see what is still unclear.|Tutoring,Listening|2
Arts|Neighbourhood audio archive|Record local stories with written permission and offer a transcript for approval.|Publish a short listening guide and a transcript in two languages.|Editing,Interviewing|3
Leadership|Student budget forum|Collect proposals for a club purchase and invite members to score them against an agreed budget.|Share the decision, receipts and what members would change next term.|Budgeting,Facilitation|2
Research|Shade and heat study|Log surface temperatures in shaded and unshaded parts of the school at the same hour.|Plot variation over four weeks and explain which days are hard to compare.|Sampling,Statistics|2
Sports|Inclusive sports clinic|Adapt drills for different experience levels with a coach.|Track repeat attendance and adjust one drill after each session.|Coaching,Teamwork|3
Work|Family business inventory|Help a local shop count stock and design a reorder sheet without customer information.|Compare stockouts over two sales cycles and document the handover.|Spreadsheets,Operations|3
Academic|Bilingual debate briefs|Turn one public policy question into a short brief with sources for both sides.|Host a moderated discussion and revise unsupported claims.|Writing,Debate|2
STEM|Accessible web club|Review a school club site with keyboard navigation and large text.|Fix focus order and contrast, then record a before-and-after test.|Web design,Accessibility|3
Community Service|Library language exchange|Pair readers for supervised conversation practice at a library.|Create prompt cards and record which topics led to longer conversations.|Mentoring,Languages|2
Arts|Student exhibition|Curate a small exhibition around a shared local theme.|Write artist notes and use visitor feedback to improve the next show.|Curation,Design|4
Research|Night sky diary|Observe local sky brightness using the same method across several nights.|Compare observations with public light pollution maps and cloud cover.|Astronomy,Measurement|2
Sports|Match analysis desk|Chart shot locations from games your team has permission to review.|Discuss one pattern with the coach and test a change in practice.|Data analysis,Sport|2
Leadership|Club succession guide|Interview outgoing officers about recurring deadlines and tasks.|Have a new member run a meeting using the guide and identify gaps.|Documentation,Organisation|1
Work|Translation portfolio|Translate public information for a community partner and ask a fluent speaker to review it.|Keep a glossary and approved samples showing revisions.|Translation,Quality review|2
Academic|Maths puzzle column|Create original puzzles at three difficulty levels for a school newsletter.|Publish worked solutions and compare alternative methods sent by readers.|Reasoning,Teaching|2
STEM|Water use dashboard|Use approved aggregate meter readings to chart a building’s water use.|Mark holidays and maintenance days before interpreting changes.|Data cleaning,Charting|2
Arts|Theatre sound design|Plan cues and record original ambient sound for a production.|Test every cue in rehearsal and maintain a show log.|Sound design,Production|4
Research|Local history index|Compare old maps and newspaper records to trace changes on one street.|Publish an annotated timeline with source references and unresolved questions.|Archives,Fact checking|3
Community Service|Device help desk|Offer a supervised session on accessibility settings and video calls without handling passwords.|Write a one-page guide to the most common requests.|Teaching,Empathy|2
Leadership|Peer orientation team|Work with new students to identify the three most confusing parts of joining the school.|Test an orientation walk and revise the map after feedback.|Planning,Public speaking|2
Work|Community design studio|Create a poster and digital announcement for a local organisation.|Record the brief, revision requests and final approved artwork.|Design,Client communication|3
Sports|Equipment exchange|Organise a collection of gently used sports gear with a supervising teacher.|Track which sizes are requested and organise a fair distribution system.|Logistics,Leadership|2
Academic|Economics price diary|Track a fixed basket of staple goods at the same stores each week.|Graph price changes and document package sizes and promotions.|Economics,Quantitative analysis|2
Research|Bird observation log|Observe from a fixed point without disturbing wildlife. Record time and weather.|Compare sightings per hour across months and note observation bias.|Ecology,Field notes|2
STEM|Robotics repair journal|Test a school robot on a repeatable route and document failed attempts.|Compare one design change at a time and chart completion rates.|Prototyping,Testing|4
Arts|Accessible film screenings|Choose public-domain films and organise captioned screenings.|Run a discussion and document caption or venue improvements.|Film studies,Accessibility|2
Community Service|School supply swap|Collect surplus materials through a teacher and organise them by subject.|Track requests filled without publishing recipient names.|Service,Logistics|2
Academic|Philosophy reading group|Compare two short arguments and assign a student to present the strongest objection.|Publish a reading list and a revised argument map.|Critical thinking,Moderation|2
Leadership|Community sports league|Coordinate a small round robin with balanced schedules and clear rules.|Gather participant feedback and document scheduling improvements.|Coordination,Conflict resolution|4
Work|School event photography|Plan a shot list with organisers and respect permission requirements.|Deliver a curated gallery and archive the permissions alongside it.|Photography,Project planning|3
STEM|Open-source documentation|Test a beginner tutorial and identify missing setup steps.|Submit an edited guide and record feedback from another beginner.|Technical writing,Collaboration|2`

export const activities: Extracurricular[] = ideas.split('\n').map((row) => {
  const [category, name, description, impact, skills, hours] = row.split('|')
  return {
    id: 'idea-' + name,
    name,
    category,
    description,
    impact,
    skills_developed: skills.split(','),
    difficulty: Number(hours) > 2 ? 'Moderate' : 'Easy',
    time_commitment: 'Plan for ' + hours + ' h/week',
    prestige: '',
    examples: null,
    tags: null,
    evidence: null,
    college_value: 'Keep a dated record of your role, a sample of your work and a change you made after feedback.',
  }
})
