import { readFileSync } from 'node:fs';
const topics = JSON.parse(
  readFileSync(new URL('./hackathonTopics.json', import.meta.url), 'utf8').replace(/^\uFEFF/, ''),
);
const builds = [
  [
    'group booking calculator',
    'Can a group stay together?',
    (x) => `
Build a desk tool for a group of ${x.party} people who want the same turn at ${x.a}. The host needs a quick answer before issuing any places. A counter that simply displays a total for the whole event can give a surprisingly misleading answer.
Store a separate capacity, confirmed count and temporary hold count for each activity. Subtract both counts from capacity before comparing the remainder with the requested group size. Keep a second button for releasing a hold. An unavailable activity should explain how many more spaces the group would need.
Give ${x.a} a limit of ${x.n} people, with ${x.n - x.party} places confirmed and one on hold. The board should show ${x.party - 1} available. At ${x.b}, ${x.n + 2} places minus ${x.n - x.party + 2} confirmations leaves exactly ${x.party}. Present the second activity as a choice only if the visitors want its content.
Release the hold at ${x.a}. A group of ${x.party} now fits exactly. Confirm it once and the display should read zero. Use one action identifier for that confirmation so an accidental second tap cannot consume a second batch of places.
Try a negative group size, a blank capacity and a hold larger than the remaining supply. Give each invalid field a message beside its label. Then shrink capacity below existing confirmations. Flag the conflict for a host and preserve the original assignments until someone decides what to do.
For the reveal, let the judge choose between splitting the group and waiting. The moment the host releases a single hold, the choice changes. A successful prototype makes that difference visible without making a decision on behalf of the visitors.`,
  ],
  [
    'session conflict planner',
    'Which sessions fit before the break?',
    (x) => `
Design a personal itinerary for someone who wants to visit ${x.a} and ${x.b} before leaving. A chart of times looks straightforward until the first session ends in a different part of the venue. The job is to protect the time between appointments.
Give each activity a start, finish and stable code. Put the travel estimate on the connection between two activities. In a small prototype three manually entered estimates are enough. Sorting by start time lets the interface explain each pair of consecutive visits in the order the participant experiences them.
Start ${x.a} at ${x.time(0)} and end it at ${x.time(25)}. The next activity at ${x.b} starts at ${x.time(30)}. A five-minute gap looks promising. Enter a ${x.walk}-minute transfer and the itinerary is short by ${x.walk - 5} minutes. Repeat the comparison with a second start at ${x.time(45)}.
The later start leaves ${20 - x.walk} minutes after the transfer. Show that spare time beside the new option. Offer a preview of the revised plan before saving so a participant can consider what the change does to a later stop at ${x.c}.
Test the instant when a visit ends exactly one transfer interval before the next start. Decide whether that counts as a fit and state your convention. Remove one walking estimate and mark the connection unknown. Treating missing data as zero would quietly erase the most important part of the prototype.
Give the judge the transfer control. As they move it past five minutes, keep the original plan visible and point to the precise connection that no longer works. The best evidence is an explanation the visitor could use to choose a later session without asking a volunteer.`,
  ],
  [
    'standby queue simulator',
    'Who gets the next open place?',
    (x) => `
Prototype a standby desk at ${x.a}. Participants who arrive after the activity fills need to see when a spare place appears. A volunteer should be able to explain the order without displaying any names, phone numbers or account details on a public screen.
Issue short fictional ticket codes and store a creation sequence for each. Give a ticket one state at a time, such as waiting, offered, accepted or withdrawn. Let a volunteer offer the oldest waiting ticket a place. Keep acceptance separate so an unanswered offer cannot silently become a confirmed arrival.
Load ${x.n} waiting tickets numbered from ${x.code} through ${x.code + x.n - 1}. Withdraw ticket ${x.code + 1} before two places become available. Offer them to ${x.code} and ${x.code + 2}. The board should show two offers and ${x.n - 3} people still waiting. A ticket for ${x.b} belongs to a separate line.
Mark the first offer accepted and return the second place to circulation after a decline. The next offer should go to ${x.code + 3}. Display a short history of those changes so the volunteer can reconstruct the turn without relying on memory.
Try accepting a withdrawn ticket and pressing the offer button twice when only one opening exists. Neither action should add a participant. Test a fresh queue with no waiting tickets too. The correct state is an open place with no current offer, which is useful information for a walk-in visitor.
During judging, hand out three paper tickets. Let someone withdraw the middle one and ask the audience to predict the next code. A matching sequence on screen gives the judge an immediate way to check whether the queue rule survived a real interruption.`,
  ],
  [
    'offline check-in prototype',
    'What happens when the desk loses its connection?',
    (x) => `
Build a check-in counter that volunteers at ${x.a} can use while the venue connection is unreliable. A second desk at ${x.b} will send a tally later. The challenge is to show which arrivals have been recorded locally and which records the combined board has actually received.
Use invented admission codes for one shared event. Store a separate event identifier alongside every code so yesterday’s list cannot spill into today’s count. A small local log and a simulated receiving screen let the team demonstrate interruption and recovery on a single laptop.
Load ${x.n} distinct codes at the first desk. Add ${x.party} codes at the second, including two that already appeared at the first. Before combining, label both numbers as local counts. The merged total should be ${x.n + x.party - 2}, with two repeated codes available for a volunteer to inspect.
Replay the second batch after a pretend connection failure. A receiver that remembers the event and admission code should still show ${x.n + x.party - 2}. Keep unsent records until the receiving screen acknowledges them. A reassuring check mark that appears too early can hide missing entries.
Test a blank code and a code reused at a different event. One should produce a correction prompt and the other should be counted in the appropriate event. Refresh the local page mid-entry to see whether a saved arrival survives an interruption before the merge.
For the demo, have a judge disconnect the simulated desks and record another arrival at ${x.a}. Show the local number changing while the central number waits. Finish by merging twice. The total should increase by exactly one even though the receiver saw the batch twice.`,
  ],
  [
    'programme change tracker',
    'Can a visitor spot a changed programme?',
    (x) => `
Create a change bulletin for visitors who saved an earlier version of the ${x.topic} timetable. When a host revises a single start time, the audience needs a short explanation of what moved. Reading two long schedules side by side during a busy afternoon is an awkward comparison task.
Give every listed activity a permanent code and each published schedule a revision number. Compare the code sets before inspecting individual fields. A missing row may be a cancellation, while a matching code with a different label can simply be a corrected spelling. Show those outcomes separately.
In revision ${x.party}, put ${x.a} at ${x.time(0)} and ${x.b} at ${x.time(40)}. For revision ${x.party + 1}, move the first start to ${x.time(15)}, keep the second unchanged and add ${x.c} at ${x.time(65)}. Expect one time change, one addition and one unchanged activity.
Put the old and new times beside one another with the words “15 minutes later”. Retain an option to open the full current schedule. People checking a single change still need to know which version they are reading before they share it.
Run a comparison with the rows reordered. The bulletin should stay empty when the contents match. Then feed it two rows with the same permanent code. Report an ambiguous revision and ask for a corrected list instead of making a guess about which row should win.
Give the judge a printout of revision ${x.party}. Ask them to identify their next stop using the bulletin, then compare it with the revised timetable. If the change is clear even when printed without colour, the prototype has passed a useful first test.`,
  ],
  [
    'demand dashboard',
    'Where is demand going unanswered?',
    (x) => `
Make a planning board for a coordinator deciding where to add a repeat session. A count of visitors who got in can hide a busy desk that turned people away. The prototype should distinguish requests, accepted places and unfilled requests for each activity in the ${x.topic} programme.
Use one simulated request per person for one activity. Count a declined request once even if a participant asks twice about the same place. Explain how the numbers were collected so a host can tell whether the board measures people, attempts or seats.
For ${x.a}, record ${x.n + x.party} requests with ${x.n} accepted. Give ${x.b} just ${x.n - 2} requests and accept every one. For ${x.c}, use ${x.party + 2} requests and accept two. The first and third activities both leave ${x.party} requests open even though their attendance totals differ.
Display the unfilled share as well. The first desk leaves ${Math.round((x.party * 100) / (x.n + x.party))}% of requests unmet and the third leaves ${Math.round((x.party * 100) / (x.party + 2))}%, rounded to whole percentages. Ask whether the organiser wants to serve the most additional people or address the largest proportion left waiting.
Give one desk zero requests and show an unavailable percentage beside a count of zero. Reject a row where acceptances exceed requests. Try a repeated identifier in the same activity and verify that the board does not count an extra person.
In the pitch, invite the judge to allocate two additional places. Recalculate the open count at their chosen desk and keep the other desks unchanged. State that this is a planning scenario. Whether those places would actually be taken is a separate question for an organiser to investigate.`,
  ],
  [
    'volunteer rota builder',
    'Can volunteers cover the whole session?',
    (x) => `
At ${x.a} two hosts have promised to help. Each has a different free period and neither can see where a gap might occur. Build a rota that tells a coordinator precisely which minutes still need cover before the doors open.
Represent each assignment as a start and finish on the same day. Sort the intervals and merge overlaps for one desk. A simple strip of labelled blocks makes it possible to see both covered time and the empty space between shifts. Put a text summary beside the strip.
The desk needs one host from ${x.time(0)} to ${x.time(80)}. Give volunteer A the first 35 minutes and volunteer B the final 35. The gap runs from ${x.time(35)} to ${x.time(45)}. A third volunteer available for ten minutes could fill it exactly if they are free then.
Move the third volunteer to ${x.time(30)} through ${x.time(40)}. The sum of all promised minutes still equals 80. Five minutes overlap an existing shift, though, leaving five uncovered at the desk. Make that discrepancy visible beside the total hours volunteered.
Test two shifts touching at a boundary and treat the finish as the instant cover passes to the next person. Then assign the same helper to ${x.b} at the same time. Flag the overlap before accepting it and keep the original rota intact until the coordinator chooses.
Ask the judge to place the ten-minute shift by dragging a block or entering a time with the keyboard. Close the gap and verify that the warning disappears. A time control that works without a mouse also gives you a second route through the live demo.`,
  ],
  [
    'shortlist comparison tool',
    'How should visitors compare three options?',
    (x) => `
Prototype a shortlist for a visitor choosing between ${x.a}, ${x.b} and ${x.c}. Some requirements are firm, while others are preferences. A single popularity score can bury the one fact that makes an activity impossible to attend.
Give each card a start time, remaining places and a displayed ${x.field}. Let the reader choose a latest possible start and the number of places needed. Apply those two checks first. Keep an explanation on every excluded card so the visitor can change the inputs without wondering where an option went.
Use a party of ${x.party} with a latest start of ${x.time(40)}. Give ${x.a} a start of ${x.time(20)} and ${x.party - 1} places. Set ${x.b} at ${x.time(45)} with ${x.party + 1} places. Put ${x.c} exactly at the deadline with ${x.party} places left.
Only the third option clears both checks. Mark it as a possible fit and let the reader inspect the activity details. Extending the deadline by five minutes brings the second option back into consideration. The first still needs an additional place.
Remove the capacity from ${x.c} and display an explicit request to check with the host. Treat a confirmed zero differently from a missing value. Test two equal start times and make sure sorting them does not change which card a reader has saved.
Let a judge choose one constraint to relax and predict which cards will return. After the result appears, point to the field that explains each change. End with a question about whether those activities serve the same purpose for this particular visitor.`,
  ],
  [
    'session reminder designer',
    'When should a visitor leave?',
    (x) => `
Build a reminder preview for someone attending ${x.a}. A generic message sent at the start of the session reaches a visitor too late to be useful. A good prototype works backwards from the agreed arrival time and explains each allowance so the person can adapt it.
Ask for a local start time, travel estimate and preparation time. Show the three values together and calculate the departure and preparation reminders separately. Keep the whole exercise on the screen. Sending messages or connecting personal calendars adds no evidence to the timing calculation.
Set the session at ${x.time(50)}. Allow ${x.walk} minutes to reach the desk and ${x.party} minutes to gather materials. The departure reminder falls at ${x.time(50 - x.walk)}. Preparation begins at ${x.time(50 - x.walk - x.party)}. Label both reminders with the activity name so a visitor knows what they refer to.
If the host moves the session forward by ten minutes, both prompts should also move ten minutes earlier. Show the revised preparation time of ${x.time(40 - x.walk - x.party)} beside the previous value. Give the visitor a chance to review changes before replacing their plan.
Try a start just after midnight with a longer lead time. The prompt must identify the previous calendar day. Also try a reminder that would have occurred before the current simulated time. Display the missed window honestly and avoid implying a message has been delivered.
For judging, place a clock beside the preview and allow the audience to advance it. Ask someone to change the trip estimate for ${x.b}. Confirm that reminders saved for the first activity stay put, even when both sessions happen on the same calendar day.`,
  ],
  [
    'turnaround time estimator',
    'How long might the next turn take?',
    (x) => `
Build an estimate for a visitor at ${x.a} who wants to know whether there is time to come back later. A host can often count the waiting groups but may have little idea how evenly the line moves. Give the visitor a range and show how it was derived.
Model one desk taking one group at a time. Start the clock immediately after a group finishes. Record a handful of fictional turn lengths in minutes, including the pause between groups. Display the sample size directly beside the estimate so a single unusually long turn has some context.
Use five completed turns lasting ${x.party}, ${x.party + 1}, ${x.party + 2}, ${x.party + 3} and ${x.party + 8} minutes. The middle observation is ${x.party + 2}. With three groups ahead and no turn in progress, multiplying the middle value by three gives an illustrative wait of ${3 * (x.party + 2)} minutes.
If all three turns matched the shortest example, the wait would be ${3 * x.party} minutes. Matching the longest would give ${3 * (x.party + 8)} minutes. Describe these as scenarios based on observed examples. The next group could easily take longer or finish sooner.
Try an empty sample, a zero-length turn and an already active group whose remaining time is unknown. A visitor deserves a clear statement of what the estimate excludes. Check that figures from ${x.b} stay separate when a volunteer changes the selected desk.
At the judges’ table, replace the longest observation with a much larger value. The middle stays steady while the long scenario grows. Explain why you chose to display both and ask which number a visitor would use if they had a second commitment at ${x.c}.`,
  ],
];
const section = (heading, ...paragraphs) => ({ heading, paragraphs });
const inspect = [
  (x) =>
    `Make one narrow-screen pass. Cover the right half of a wide mockup and see whether a reader can still identify ${x.a}, understand the current decision and find the next action. On a phone, stack those three pieces in reading order. Let the longer explanation wrap below them, keeping the ${x.field} visible when the visitor returns from another screen.`,
  (x) =>
    `Put the keyboard in front of a teammate who has never seen the screen. Have them start at ${x.a}, inspect the ${x.field} and make one change. Check where focus goes when the result appears. If they have to start again at the top of the page, move the result nearer the action and give the control a specific name.`,
  (x) =>
    `Try a paper test before adding a database. Make a card each for ${x.a}, ${x.b} and ${x.c}. Ask a teammate to change just one value and write down what they expect to happen. Keep the original cards to compare against the screen. An unexpected difference is evidence about the rule or the wording that you can investigate together.`,
  (x) =>
    `Check the output at two levels of detail. A visitor passing ${x.a} needs the decision and its reason in a few words. A volunteer checking the ${x.field} may need to inspect the underlying values. Give them a small expandable explanation and verify that opening it leaves the current selection unchanged.`,
  (x) =>
    `Set up an undo test with the original ${x.topic} example. Ask someone to choose ${x.b} by mistake and return to ${x.a}. Note which values they have to type a second time. Keeping a draft on each card can make recovery easier, as long as the screen identifies which activity a draft belongs to.`,
  (x) =>
    `Test the handover between volunteers. The first person sets up ${x.a} and leaves the screen for a second person to interpret. Ask the newcomer to identify the ${x.field}, the last action and its effect. Record the first question they ask. That question often makes a better label than a long paragraph of instructions.`,
  (x) =>
    `Make a text-only version of the result for ${x.a}. Remove the colour key and cover any icons. The decision, the value that triggered it and the available next step should still be readable. Then try a much longer label for ${x.c} and verify that a wrapped line does not push the action out of view.`,
];
const close = [
  (x) =>
    `Keep one input table, one decision view and a reset control in the first build. Use invented records throughout. The team can validate the ${x.topic} example on paper while one person builds the interface. Save a copy of the starting values for the final rehearsal.`,
  (x) =>
    `A useful weekend submission can run entirely in a browser with a small fixture file. Put the invented values for ${x.a} and ${x.b} in that file and keep the decision logic separate from the display. This gives a second teammate something concrete to test while the first builds the screens.`,
  (x) =>
    `For a short sprint, use a single device and label the event data as simulated. Give one teammate the job of checking the ${x.topic} calculations independently and another the job of narrating a visitor’s choices. Agree on the expected result before polishing the visuals.`,
  (x) =>
    `Start the build with a working example for ${x.a} and a way to restore it. Add the second activity only after the first result is explainable. Leave accounts, live calendars and external feeds for another iteration. Fictional records let everyone on the team reproduce the same demonstration.`,
  (x) =>
    `Draw the visitor screen and the volunteer screen on two pieces of paper. Circle the information both sides need about ${x.a}. Implement just those shared fields in a small local prototype. An invented programme is enough to test the decision without collecting names or asking anyone to join an event.`,
];
const slugify = (s) =>
  s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '');
export function hackathonArticles() {
  return topics.flatMap(([topic, short, place, a, b, c, problem, field, detail, first, second], i) => {
    return Array.from({ length: 5 }, (_, k) => {
      const j = (i * 3 + k * 7) % builds.length;
      const [kind, question, generate] = builds[j];
      const start = 540 + 5 * ((i * 13 + j * 9) % 72);
      const x = {
        topic,
        field,
        a,
        b,
        c,
        n: 10 + ((i * 11 + j * 5) % 19),
        party: 3 + ((i * 7 + j * 3) % 6),
        walk: 6 + ((i * 5 + j * 3) % 11),
        code: 100 + 10 * i + j,
        time(offset) {
          const m = start + offset;
          return Math.floor(m / 60) + ':' + String(m % 60).padStart(2, '0');
        },
      };
      const [intro, scope, example, change, test, demo] = generate(x).trim().split('\n');
      const extra = [
        'Before offering ' +
          b +
          ' in place of ' +
          a +
          ', show the group both activity cards. The ' +
          field +
          ' changes from “' +
          first +
          '” to “' +
          second +
          '”. A better head count alone is a poor reason to transfer the group. Give them a way to stay with their original choice.',
        'Label the first stop “' +
          first +
          '” and the second “' +
          second +
          '” in the ' +
          field +
          ' field. Ask the visitor which one they would keep if the transfer took longer than planned. Preserving that choice turns the conflict warning into a useful replanning tool.',
        'Write “' +
          first +
          '” on the ticket for ' +
          a +
          ' and “' +
          second +
          '” on one for ' +
          b +
          '. Ask the host to call the next ticket by code and read back the ' +
          field +
          '. This catches an offer drawn from the wrong line even when both tickets have the same number.',
        'For a second test, change the ' +
          field +
          ' at ' +
          a +
          ' from “' +
          first +
          '” to “' +
          second +
          '” while the desk is offline. Preserve the local version beside the arrival. A reviewer needs to know what participants saw at check-in if the programme changes while they wait.',
        'Try a quieter revision that leaves the times intact and updates the ' +
          field +
          ' from “' +
          first +
          '” to “' +
          second +
          '”. This is a good test of whether your comparison reaches beyond the timetable. A visitor relying on the original description still needs to see the change.',
        'Add the ' +
          field +
          ' to the comparison. For the mock data use “' +
          first +
          '” at ' +
          a +
          ' and “' +
          second +
          '” at ' +
          b +
          '. Ask a host what would make the two sessions interchangeable. Open places at one may do very little for the demand at the other.',
        'For the handover at ' +
          a +
          ', attach a short brief showing “' +
          first +
          '” as the ' +
          field +
          '. Give ' +
          b +
          ' a separate brief marked “' +
          second +
          '”. Ask the relief volunteer to read back the correct version. Being free for the shift is only one part of arriving prepared.',
        'Put “' +
          first +
          '” and “' +
          second +
          '” into the ' +
          field +
          ' field on the first two cards. Give the third an unconfirmed value. Ask someone who specifically needs “' +
          first +
          '” which host they would contact first, and whether a possible time fit alone answers their question.',
        'Read the reminder aloud using “' +
          first +
          '” as the ' +
          field +
          '. Change the same field to “' +
          second +
          '” without moving the start time. The reminder should reflect the new description while keeping the agreed departure time unless the visitor revises their own preparation estimate.',
        'Add a note beneath the sample explaining that these timings came from a session marked “' +
          first +
          '”. A later session has “' +
          second +
          '” as its ' +
          field +
          '. A host should decide whether those earlier observations are useful before carrying the estimate across.',
      ][j];
      const keyword = topic + ' ' + kind;
      const title =
        short +
        ' ' +
        kind +
        [
          ' for a student hackathon',
          ' with a worked example',
          ' in a weekend build',
          ' for a campus hackathon',
          ' with test cases',
        ][k];
      const demoCheck = inspect[(i + k * 3) % inspect.length](x);
      const minimum = close[(Math.floor(i / 2) + k * 2) % close.length](x);
      return {
        title,
        slug: 'hackathon-' + slugify(keyword),
        summary:
          question +
          ' Build ' +
          (kind.startsWith('offline') ? 'an ' : 'a ') +
          kind +
          ' for ' +
          place +
          ' with sample data and edge tests.',
        keywords: [
          keyword,
          topic + ' hackathon project',
          kind + ' prototype',
          topic + ' student challenge',
          field,
        ],
        sections: [
          section(question, problem, intro),
          section('Build a first version for ' + a, scope, detail, minimum),
          section('Work through the example', example, change, extra),
          section('Test where the design can fail', test, demoCheck),
          section('Show the decision to the judges', demo),
        ],
        links: [
          { path: '/hackathons', label: 'Explore hackathons on Admitiy' },
          { path: '/hackathons/list', label: 'List a student hackathon' },
        ],
      };
    });
  });
}
