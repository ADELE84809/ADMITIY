import { readFile } from 'node:fs/promises'
const hbcse = 'https://olympiads.hbcse.tifr.res.in/'
const iarcs = 'https://www.iarcs.org.in/inoi/'
const section = (heading, ...paragraphs) => ({ heading, paragraphs })
const links = [
  { path: '/reading/olympiads', label: 'Find an Olympiad by subject' },
  { path: '/activities', label: 'Plan a school project' },
]
const computing = {
  slug: 'olympiad-indian-computing-zio-zco',
  title: 'Indian Computing Olympiad registration and preparation for ZIO and ZCO',
  summary:
    'Compare the written and programming routes into INOI, check registration with IARCS and try a short puzzle using both approaches.',
  keywords: [
    'Indian Computing Olympiad registration',
    'ZIO vs ZCO',
    'INOI eligibility',
    'Indian Computing Olympiad question papers',
    'IARCS syllabus',
  ],
  sections: [
    section(
      'Choose a route before choosing a book',
      'If you enjoy solving puzzles but have never written a program, look at the Zonal Informatics Olympiad (ZIO) first. The Indian Association for Research in Computing Science, or IARCS, describes ZIO as a written examination. The Zonal Computing Olympiad (ZCO) asks you to write programs. Both form part of the Indian Computing Olympiad.',
      'For the 2026–27 cycle, IARCS allowed eligible students to enter either exam or both and qualify for the Indian National Olympiad in Informatics through either one. The announcement covers students attending school up to Class 12 across school boards. Use the notice for your own cycle to check eligibility, centres, programming languages and registration status.',
    ),
    section(
      'Check the registration window on IARCS',
      'Follow the Indian Computing Olympiad link below and read the cycle name before opening a registration form. A calendar year on an archive page can refer to the national round, even when an earlier exam took place in the previous year. Write the actual test date and the registration deadline in separate places.',
      'If you plan to attempt both exams, confirm which entries appear in your acknowledgement. Save it privately. A page showing solutions or lists of qualifiers is useful for revision but cannot confirm an active registration.',
    ),
    section(
      'Try the same problem on paper and in code',
      'Imagine a school can lend a single camera. Three teams request it from nine to eleven, ten to twelve, and eleven to one. A team can collect it exactly when another returns it. How many teams can use it if every booking has to run in full?',
      'On paper, draw the intervals. Choosing the middle booking blocks both others. The first and last fit together, so two is possible. Three cannot fit because the first and middle overlap. That last sentence proves you have reached the best answer.',
      'For a programming exercise, represent each booking by its start and finish. Sort by finish time, then accept a booking whenever its start is at least the end of the last booking you accepted. Try giving your program the same requests in reverse order. A correct result should not depend on the original order.',
    ),
    section(
      'Turn past papers into a study plan',
      'Open the official archive and try one written question and one programming task. Keep separate notes for understanding the statement, finding a correct method and implementing it. If your written reasoning is strong but your code fails on touching intervals, focus your next session on boundary cases. If both answers break down before you start, work through smaller examples before adding a timer.',
    ),
  ],
  links: [...links, { path: '/reading/hackathons', label: 'More coding project examples' }],
  sources: [
    { url: iarcs, label: 'IARCS · Indian Computing Olympiad' },
    { url: iarcs + 'archives.php', label: 'Official past papers and solutions' },
  ],
}
const results = {
  slug: 'olympiad-ioqm-result-cutoff-region',
  title: 'IOQM results and regional cutoffs explained',
  summary:
    'Check the IOQM result, find the selection rules for your region and tell a qualifying score from confirmation of an RMO place.',
  keywords: [
    'IOQM result and cutoff',
    'IOQM regional cutoff',
    'RMO selection criteria',
    'IOQM answer key',
    'IOQM result Rajasthan',
  ],
  sections: [
    section(
      'Start with the right selection notice',
      'Two classmates can read the same IOQM score and reach different conclusions because one is looking at a certificate rule and the other is reading the selection rules for the Regional Mathematical Olympiad. Before comparing scores, write the question at the top of your notes. Are you checking your marks, looking for a certificate or confirming that you can take the next examination?',
      'Open the mathematical Olympiad page maintained by HBCSE. Find the programme year that matches your paper and follow the selection document specifically for the move from IOQM to RMO. A document about advancing from RMO to INMO covers a later decision.',
    ),
    section(
      'Work through the regional table',
      'Use the region recorded in the registration documents. If a student searches for the Rajasthan cutoff after moving house, the first thing to check is the region assigned to that entry. The nearest exam centre or the address on a new school identity card may not answer that question.',
      'Copy the heading above the relevant column as well as the number. Look for class categories, minimum requirements, special provisions and the treatment of ties in the same notice. If a provision is absent, leave it as an open question. A coaching chart from a different year cannot fill in a missing rule.',
    ),
    section(
      'When a score matches the published boundary',
      'Consider an imaginary shortlist with a boundary of forty marks. A student has exactly forty. One possible rule includes everyone at the boundary. Another could use a separate tie procedure. The mark alone cannot distinguish these two systems. This example illustrates why you need the wording beside the table. It is not a published IOQM cutoff.',
      'Now compare the score shown on the organiser’s result page with the figure you calculated from the key. Check whether you used the final version of the key and the instructions for the correct booklet. Keep a private record of any difference, including the question and the calculation.',
    ),
    section(
      'Confirm the next step',
      'Look for an explicit selection status or an official list of qualifiers, then read the instructions for the next stage. A result screenshot shared by a friend cannot establish your own status. If anything is unclear, use the official contact shown for your cycle and ask about the particular row or clause.',
      'If you are waiting for a correction, keep practising proof problems in the meantime. Pick a problem you solved mentally and write down why your answer covers every case. That is useful preparation regardless of the final selection decision.',
    ),
  ],
  links: [
    ...links,
    { path: '/blog/olympiad-rmo-inmo-proof-writing-practice', label: 'Practice for RMO and INMO' },
  ],
  sources: [
    {
      url: hbcse + 'mathematical-olympiad-2026-2027/',
      label: 'HBCSE · mathematical Olympiad selection notices for the reference cycle',
    },
    { url: hbcse, label: 'HBCSE · current Olympiad announcements' },
  ],
}
export async function olympiadArticles() {
  const sets = await Promise.all(
    ['Math', 'Science', 'School'].map(async (name) =>
      JSON.parse((await readFile('scripts/olympiad' + name + '.json', 'utf8')).replace(/^\uFEFF/, '')),
    ),
  )
  return [...sets.flat(), computing, results]
}
export const finder = [
  ['Mathematics', 'IOQM, RMO, INMO', hbcse + 'information-brochures/'],
  ['Science', 'Physics, chemistry, biology, astronomy and junior science', hbcse + 'information-brochures/'],
  ['Computing', 'Indian Computing Olympiad · ZIO, ZCO and INOI', iarcs],
  ['School maths', 'SOF IMO', 'https://sofworld.org/imo'],
  ['School science', 'SOF ISO', 'https://sofworld.org/iso'],
  ['English', 'SOF IEO', 'https://sofworld.org/ieo'],
  ['Computer science', 'SOF ICSO', 'https://sofworld.org/icso'],
  ['Commerce', 'SOF ICO', 'https://sofworld.org/ico'],
  ['General knowledge', 'SOF IGKO', 'https://sofworld.org/igko'],
  ['Social studies', 'SOF ISSO', 'https://sofworld.org/isso'],
  ['Hindi', 'SOF IHO', 'https://sofworld.org/iho'],
  ['Past papers', 'HBCSE question archive', hbcse + 'past-papers-sample-questions/'],
]
