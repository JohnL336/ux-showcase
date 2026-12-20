// Invented sample content for the meeting assistant exercise. Nothing here is real.

export type Person = { id: string; name: string; role: string; color: string };

export const ME = 'morgan';

export const people: Person[] = [
  { id: 'morgan', name: 'Morgan Lee', role: 'Product lead', color: '#6a3cc9' },
  { id: 'priya', name: 'Priya Shah', role: 'Operations', color: '#b0356f' },
  { id: 'jordan', name: 'Jordan Kim', role: 'Design', color: '#00796b' },
  { id: 'alex', name: 'Alex Rivera', role: 'Engineering', color: '#b0532a' },
  { id: 'sam', name: 'Sam Okafor', role: 'Marketing', color: '#7a5c00' },
];

export const personName = (id: string) => people.find((p) => p.id === id)?.name ?? 'Unassigned';

export const meeting = {
  title: 'Q1 Launch Planning',
  date: 'Monday, December 7, 2026',
  time: '10:00 – 10:52 AM',
  minutes: 52,
};

export const consultant = { name: 'Dana Reyes', email: 'dana.reyes@example.com' };

// 'ai' = written by the AI, nobody has checked it.
// 'verified' = a person checked it and left it as it was.
// 'edited' = a person changed it (which also counts as checked).
export type Status = 'ai' | 'verified' | 'edited';

export type ActionFields = { task: string; owner: string; due: string };

export type ActionItem = ActionFields & {
  id: number;
  status: Status;
  original: ActionFields; // what the AI first wrote; kept so it can be restored
  source: { time: string; speaker: string; quote: string };
};

function item(id: number, task: string, owner: string, due: string, time: string, speaker: string, quote: string): ActionItem {
  return { id, task, owner, due, status: 'ai', original: { task, owner, due }, source: { time, speaker, quote } };
}

// The item the AI got wrong: Priya offered to do it, but it was given to Morgan.
export const WRONG_ITEM = 3;

export const initialItems: ActionItem[] = [
  item(1, 'Draft the launch timeline and circulate it', 'morgan', '2026-12-11', '06:10', 'morgan', 'I will put the timeline together and send it round this week.'),
  item(2, 'Finish the onboarding screen mockups', 'jordan', '2026-12-14', '11:45', 'jordan', 'The onboarding mockups will be done by next Monday.'),
  item(3, 'Send the revised vendor budget to Finance', 'morgan', '2026-12-11', '18:32', 'priya', 'Leave the vendor budget with me. I will send Finance the revised version by Friday.'),
  item(4, 'Estimate the work for single sign-on', 'alex', '2026-12-16', '24:05', 'alex', 'Give me until the sixteenth and I will have an estimate for single sign-on.'),
  item(5, 'Prepare the announcement email draft', 'sam', '2026-12-18', '29:50', 'sam', 'I can have a first draft of the announcement email by the eighteenth.'),
  item(6, 'Book the beta customer interviews', 'priya', '2026-12-15', '35:20', 'priya', 'I will get the beta interviews booked in by the fifteenth.'),
  item(7, 'Fix the export bug before the beta opens', 'alex', '2026-12-17', '40:14', 'alex', 'The export bug is mine. It will be fixed before the beta opens.'),
  item(8, 'Update the pricing page copy', 'sam', '2026-12-21', '47:02', 'sam', 'I will update the wording on the pricing page by the twenty-first.'),
];

// A point about an action item remembers what it said: owner, wording and date.
export type SummaryPoint = { id: number; text: string; itemId?: number; owner?: string; task?: string; due?: string };

export const initialSummary: SummaryPoint[] = [
  { id: 1, text: 'The team agreed to open the beta on January 12 and plan the public launch for late February.' },
  { id: 2, text: 'Single sign-on is wanted for launch, but its size is not known yet and an estimate was requested.' },
  // This point repeats the mistake, so it has to be updated when item 3 is corrected.
  { id: 3, text: 'Morgan Lee will send the revised vendor budget to Finance by Dec 11.', itemId: WRONG_ITEM, owner: 'morgan', task: 'Send the revised vendor budget to Finance', due: '2026-12-11' },
  { id: 4, text: 'Beta customer interviews will shape the onboarding flow before the announcement goes out.' },
];

export type Question = { id: number; text: string; status: Status };

export const initialQuestions: Question[] = [
  { id: 1, text: 'Is single sign-on required for the beta, or only for the public launch?', status: 'ai' },
  { id: 2, text: 'Who approves the final pricing before the page is updated?', status: 'ai' },
  { id: 3, text: 'Do we need a second vendor quote if the budget goes over the limit?', status: 'ai' },
];

const line = (time: string, speaker: string, text: string) => ({ time, speaker, text });

// A shortened sample of the 52-minute transcript.
export const transcript = [
  line('00:15', 'morgan', 'Thanks everyone. Today is about the dates for the beta and the public launch.'),
  line('02:40', 'alex', 'January 12 works for a beta if we keep the scope small.'),
  line('04:05', 'sam', 'Then marketing would aim the public launch at late February.'),
  line('06:10', 'morgan', 'I will put the timeline together and send it round this week.'),
  line('11:45', 'jordan', 'The onboarding mockups will be done by next Monday.'),
  line('16:58', 'morgan', 'Next, the vendor budget. Finance needs the revised numbers.'),
  line('18:32', 'priya', 'Leave the vendor budget with me. I will send Finance the revised version by Friday.'),
  line('18:49', 'morgan', 'Great, thank you.'),
  line('21:30', 'priya', 'If the budget goes over the limit, do we need a second vendor quote?'),
  line('22:55', 'sam', 'Is single sign-on needed for the beta, or only at launch?'),
  line('24:05', 'alex', 'Give me until the sixteenth and I will have an estimate for single sign-on.'),
  line('29:50', 'sam', 'I can have a first draft of the announcement email by the eighteenth.'),
  line('35:20', 'priya', 'I will get the beta interviews booked in by the fifteenth.'),
  line('40:14', 'alex', 'The export bug is mine. It will be fixed before the beta opens.'),
  line('44:36', 'jordan', 'Who signs off the final pricing? I do not think we decided that.'),
  line('47:02', 'sam', 'I will update the wording on the pricing page by the twenty-first.'),
  line('51:40', 'morgan', 'That is everything. Thanks all.'),
];

export function formatDate(iso: string) {
  if (!iso) return 'not set';
  return new Date(iso + 'T00:00:00Z').toLocaleDateString('en-US', { month: 'short', day: 'numeric', timeZone: 'UTC' });
}
