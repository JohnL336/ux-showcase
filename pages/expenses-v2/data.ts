// The facts of the exercise and the company rules.
// Anything the exercise does not say is listed in ASSUMPTIONS and shown on screen.

export const MANAGER = 'Jordan';
export const OWN_APPROVER = 'Sam Rivera';
export const TRIP = 'Design team business trip';

export type Id = `EXP-${number}`;
export type Expense = {
  id: Id;
  employee: string;
  type: 'Hotel' | 'Train' | 'Taxi' | 'Dinner' | 'Lunch';
  amount: number;
  submitted: string;
  vendor: string;
  date: string;
  receiptNo: string;
  note: string; // the explanation; empty = none was written
};

const dinner = {
  employee: 'Morgan',
  type: 'Dinner',
  amount: 120,
  vendor: 'Harbour Table',
  date: '2 Dec 2026',
  receiptNo: 'HT-5521',
  note: 'Team dinner after the client workshop.',
} as const;

// The first three people come from the exercise. Priya, Leo and Nina are extra sample data.
export const EXPENSES: Expense[] = [
  { id: 'EXP-101', employee: 'Jordan', type: 'Hotel', amount: 420, submitted: '3 Dec, 09:10', vendor: 'Linden Hotel', date: '1–3 Dec 2026', receiptNo: 'LH-2087', note: 'Hotel stay for the business trip.' },
  { id: 'EXP-102', employee: 'Alex', type: 'Train', amount: 85, submitted: '3 Dec, 11:25', vendor: 'City Rail', date: '1 Dec 2026', receiptNo: 'CR-9914', note: 'Train to the client.' },
  { ...dinner, id: 'EXP-103', submitted: '3 Dec, 18:02' },
  { ...dinner, id: 'EXP-104', submitted: '4 Dec, 08:47' },
  { id: 'EXP-105', employee: 'Priya', type: 'Hotel', amount: 310, submitted: '4 Dec, 09:15', vendor: 'Station Inn', date: '1–3 Dec 2026', receiptNo: 'SI-0442', note: 'Two nights near the client office.' },
  { id: 'EXP-106', employee: 'Priya', type: 'Train', amount: 140, submitted: '4 Dec, 09:18', vendor: 'City Rail', date: '3 Dec 2026', receiptNo: 'CR-9981', note: 'Return train home.' },
  { id: 'EXP-107', employee: 'Leo', type: 'Lunch', amount: 64, submitted: '4 Dec, 10:02', vendor: 'Corner Café', date: '2 Dec 2026', receiptNo: 'CC-3310', note: 'Lunch during the workshop.' },
  { id: 'EXP-108', employee: 'Leo', type: 'Dinner', amount: 135, submitted: '4 Dec, 10:05', vendor: 'Olive Room', date: '1 Dec 2026', receiptNo: 'OR-1208', note: '' },
  { id: 'EXP-109', employee: 'Nina', type: 'Taxi', amount: 38, submitted: '4 Dec, 12:40', vendor: 'Metro Cabs', date: '3 Dec 2026', receiptNo: 'MC-7753', note: 'Taxi to the station.' },
];

// The same receipt sent twice. The first one is kept when they are merged.
export const ORIGINAL: Id = 'EXP-103';
export const COPY: Id = 'EXP-104';
export const byId = (id: Id) => EXPENSES.find((e) => e.id === id)!;

export const RULES = [
  'Hotel above $350: needs manager approval.',
  'Meal above $100: needs a receipt and an explanation.',
  'Transport below $100: approved automatically.',
  'Duplicate submissions must be flagged.',
];

export const ASSUMPTIONS = [
  'Priya, Leo, Nina and their expenses are added sample data, to show bulk approval.',
  'Morgan’s dinner has a receipt and an explanation. Merging keeps the first submission.',
  `Jordan cannot approve their own expense. It goes to Jordan’s manager, called ${OWN_APPROVER} here.`,
  'Vendors, dates and receipt numbers are made-up sample details.',
];

export const usd = (n: number) => `$${n.toLocaleString('en-GB')}`;
export const sumOf = (list: Expense[]) => list.reduce((n, e) => n + e.amount, 0);

// What Jordan has done so far. Everything is forgotten when the page is reloaded.
export type Review = {
  merged: boolean; // the two copies of the dinner are now one expense
  approved: Id[];
  rejected: Partial<Record<Id, string>>; // the reason for each rejection
  asked: Id[]; // an explanation has been requested
};
export const START: Review = { merged: false, approved: [], rejected: {}, asked: [] };

const isTransport = (e: Expense) => e.type === 'Train' || e.type === 'Taxi';
export const isMeal = (e: Expense) => e.type === 'Dinner' || e.type === 'Lunch';
export const isAuto = (e: Expense) => isTransport(e) && e.amount < 100;
export const isOwn = (e: Expense) => e.employee === MANAGER;
export const isDuplicate = (e: Expense, r: Review) => !r.merged && (e.id === ORIGINAL || e.id === COPY);
export const needsExplanation = (e: Expense) => isMeal(e) && e.amount > 100 && !e.note;

// After a merge the second copy is no longer a separate expense.
export const listed = (r: Review) => EXPENSES.filter((e) => !(r.merged && e.id === COPY));

export type Status = 'pending' | 'flagged' | 'approved' | 'rejected';
export const STATUS_LABEL: Record<Status, string> = { pending: 'Pending', flagged: 'Flagged', approved: 'Approved', rejected: 'Rejected' };

export function statusOf(e: Expense, r: Review): Status {
  if (e.id in r.rejected) return 'rejected';
  if (isAuto(e) || r.approved.includes(e.id)) return 'approved';
  if (isDuplicate(e, r) || (needsExplanation(e) && !r.asked.includes(e.id))) return 'flagged';
  return 'pending';
}

// One short line for the overview: what is happening and who has to act.
export function nextStep(e: Expense, r: Review) {
  if (e.id in r.rejected) return `Rejected: ${r.rejected[e.id]}`;
  if (isAuto(e)) return 'Approved automatically: transport below $100';
  if (r.approved.includes(e.id)) return 'Approved by you';
  if (isOwn(e)) return `Your own expense: waiting for ${OWN_APPROVER}`;
  if (isDuplicate(e, r)) return 'Same receipt sent twice: compare and merge';
  if (needsExplanation(e)) return r.asked.includes(e.id) ? `Waiting for ${e.employee}’s explanation` : 'Meal above $100 with no explanation';
  if (e.id === ORIGINAL) return 'Ready to approve (2 submissions merged)';
  return 'Ready to approve';
}

// Why Jordan cannot approve this expense now. An empty string means it can be approved.
export function blockedBecause(e: Expense, r: Review) {
  if (e.id in r.rejected) return 'Rejected by you.';
  if (isAuto(e)) return 'Already approved automatically.';
  if (r.approved.includes(e.id)) return 'Already approved.';
  if (isOwn(e)) return `You cannot approve your own expense. ${OWN_APPROVER} decides.`;
  if (isDuplicate(e, r)) return 'Possible duplicate. Merge it first.';
  if (needsExplanation(e)) return 'The explanation is missing.';
  return '';
}

// Totals count each real cost once, so the second dinner never adds money.
export function totals(r: Review) {
  const counted = EXPENSES.filter((e) => e.id !== COPY);
  const sum = (...wanted: Status[]) => sumOf(counted.filter((e) => wanted.includes(statusOf(e, r))));
  return { claimed: sumOf(counted), approved: sum('approved'), open: sum('pending', 'flagged'), rejected: sum('rejected') };
}
