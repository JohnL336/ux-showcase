// The money maths. Everything is counted in whole cents so no rounding errors creep in.

export const people = ['Sam', 'Maya', 'Leo', 'Nina'] as const;

export type TipPayer = (typeof people)[number] | 'Split equally';

export const tipOptions: TipPayer[] = [...people, 'Split equally'];

export interface Split {
  rows: { name: string; bill: number; tip: number; owes: number }[];
  bill: number;
  tip: number;
  total: number;
}

// Turns typed text such as "80.5" into cents (8050). Returns null if it is not a valid amount.
function toCents(text: string): number | null {
  const match = /^(?=\.?\d)(\d*)(?:\.(\d{0,2}))?$/.exec(text.trim());
  if (!match) return null;
  const cents = Number(match[1] || '0') * 100 + Number((match[2] ?? '').padEnd(2, '0'));
  // Absurdly large numbers cannot be counted exactly, so they are rejected.
  return cents <= Number.MAX_SAFE_INTEGER / 10 ? cents : null;
}

// Equal shares; any spare cents go one each in the order Sam, Maya, Leo, Nina.
function shareEqually(cents: number): number[] {
  const base = Math.floor(cents / people.length);
  const spare = cents % people.length;
  return people.map((_, index) => base + (index < spare ? 1 : 0));
}

// What is wrong with each typed amount, in words. An empty text means the amount is fine.
export function amountProblems(billText: string, tipText: string) {
  const bill = toCents(billText);
  const tip = toCents(tipText);
  return {
    bill: billText.trim() === '' ? 'Enter the bill.' : bill === null ? 'Use numbers only, for example 80 or 80.50.' : bill <= 0 ? 'The bill must be more than $0.' : '',
    tip: tipText.trim() === '' ? 'Enter the tip. Use 0 for no tip.' : tip === null ? 'Use numbers only, for example 16 or 16.50.' : '',
  };
}

// Returns null when the bill or tip is not valid.
export function calculateSplit(billText: string, tipText: string, payer: TipPayer): Split | null {
  const bill = toCents(billText);
  const tip = toCents(tipText);
  if (bill === null || tip === null || bill <= 0) return null;

  const billShares = shareEqually(bill);
  const tipShares = payer === 'Split equally' ? shareEqually(tip) : people.map((name) => (name === payer ? tip : 0));

  return {
    rows: people.map((name, index) => ({
      name,
      bill: billShares[index],
      tip: tipShares[index],
      owes: billShares[index] + tipShares[index],
    })),
    bill,
    tip,
    total: bill + tip,
  };
}

// "Sam", "Sam and Maya", "Sam, Maya and Leo".
const names = (count: number) => (count === 1 ? people[0] : `${people.slice(0, count - 1).join(', ')} and ${people[count - 1]}`);

// A sentence about spare cents when something does not divide into whole cents, or an empty text when it does.
export function spareCentsNote(split: Split | null, payer: TipPayer): string {
  if (!split) return '';
  const parts: string[] = [];
  const add = (label: string, cents: number) => {
    const spare = cents % people.length;
    if (spare > 0) parts.push(`${label} does not divide into whole cents. The spare ${spare === 1 ? 'cent goes' : `${spare} cents go`} to ${names(spare)}, one each.`);
  };
  add('The bill', split.bill);
  if (payer === 'Split equally') add('The tip', split.tip);
  return parts.join(' ');
}

// Everyone except the person who paid the restaurant sends them their share.
export function paybacksOf(split: Split | null, paidBy: string) {
  return split?.rows.filter((row) => row.name !== paidBy && row.owes > 0) ?? [];
}

// Shows cents as $0.00, or a dash when there is nothing valid to show.
export function money(cents: number | undefined): string {
  if (cents === undefined) return '—';
  return `$${Math.floor(cents / 100)}.${String(cents % 100).padStart(2, '0')}`;
}
