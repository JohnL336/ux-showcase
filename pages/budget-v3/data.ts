// All facts, invented details, rules and sums for the shared budget prototype.
//
// Assumptions (the scenario leaves these open):
// - The expense table does NOT yet include James's new $90, so Groceries is $470 and the total $2,200.
// - The $60 restaurant payment is a separate transaction, already counted in the table's Groceries.
// - Invented: shop names, dates, the split of each category into transactions, the $165 winter coat
//   (the only one waiting for confirmation) and the disputed second cinema charge.
// - Counting rule: a waiting transaction is NOT counted until both confirm it.
//   A disputed one that was already counted STAYS counted until it is closed or removed.
// - The person who adds a transaction above $150 has thereby confirmed it.
// - "Edit categories" means renaming them and moving transactions between them.
// - Category budgets must always add up to the joint $2,400.

export type Person = 'Olivia' | 'James';
export type CategoryId = 'rent' | 'groceries' | 'utilities' | 'transport' | 'entertainment' | 'other';
export type Category = { id: CategoryId; name: string; budget: number }; // money is in cents

export type Reason = 'Wrong category' | 'Wrong amount' | 'Charged twice' | 'I do not recognise it';
export const REASONS: Reason[] = ['Wrong category', 'Wrong amount', 'Charged twice', 'I do not recognise it'];

export type Note = { who: Person; text: string };
export type Dispute = { by: Person; reason: Reason; notes: Note[] };

export type Tx = {
  id: string;
  title: string;
  amount: number;
  category: CategoryId;
  date: string;
  addedBy: Person;
  confirmedBy: Person[]; // only matters above the limit
  dispute?: Dispute;
  hint?: string; // why the category may be wrong
};

export type State = { categories: Category[]; txs: Tx[]; log: Note[] };

export const PEOPLE: Person[] = ['Olivia', 'James'];
export const other = (p: Person): Person => (p === 'Olivia' ? 'James' : 'Olivia');
export const LIMIT = 15000;
export const JOINT_BUDGET = 240000;
export const MONTH = 'December 2026';
export const TODAY = '8 Dec';

export function usd(cents: number) {
  const whole = cents % 100 === 0;
  return '$' + (Math.abs(cents) / 100).toLocaleString('en-GB', {
    minimumFractionDigits: whole ? 0 : 2,
    maximumFractionDigits: 2,
  });
}

const tx = (id: string, title: string, dollars: number, category: CategoryId, date: string, addedBy: Person, extra: Partial<Tx> = {}): Tx => ({
  id, title, amount: dollars * 100, category, date, addedBy, confirmedBy: [], ...extra,
});

export const START: State = {
  categories: [
    { id: 'rent', name: 'Rent', budget: 100000 },
    { id: 'groceries', name: 'Groceries', budget: 45000 },
    { id: 'utilities', name: 'Utilities', budget: 25000 },
    { id: 'transport', name: 'Transport', budget: 20000 },
    { id: 'entertainment', name: 'Entertainment', budget: 20000 },
    { id: 'other', name: 'Other', budget: 30000 },
  ],
  txs: [
    tx('new-groceries', 'Fresh Market', 90, 'groceries', '8 Dec', 'James'),
    tx('coat', 'Winter coat', 165, 'other', '7 Dec', 'James', { confirmedBy: ['James'] }),
    tx('trattoria', 'Trattoria Roma (restaurant)', 60, 'groceries', '6 Dec', 'James', { hint: 'This looks like a restaurant meal, but it is in Groceries.' }),
    tx('cinema-2', 'Cinema City (second charge)', 24, 'entertainment', '5 Dec', 'Olivia', {
      dispute: { by: 'James', reason: 'Charged twice', notes: [{ who: 'James', text: 'We went once. I think the cinema charged us twice.' }] },
    }),
    tx('cinema-1', 'Cinema City', 24, 'entertainment', '5 Dec', 'Olivia'),
    tx('concert', 'Concert tickets', 130, 'entertainment', '5 Dec', 'James'),
    tx('game', 'Board game', 32, 'entertainment', '4 Dec', 'James'),
    tx('streaming', 'Streaming services', 30, 'entertainment', '2 Dec', 'Olivia'),
    tx('market', 'Market Hall', 142, 'groceries', '4 Dec', 'Olivia'),
    tx('weekly', 'Weekly shop', 118, 'groceries', '2 Dec', 'James'),
    tx('bakery', 'Bakery and deli', 60, 'groceries', '1 Dec', 'Olivia'),
    tx('electricity', 'Electricity', 130, 'utilities', '3 Dec', 'Olivia'),
    tx('water', 'Water', 45, 'utilities', '3 Dec', 'Olivia'),
    tx('internet', 'Internet', 35, 'utilities', '1 Dec', 'James'),
    tx('metro', 'Metro passes', 80, 'transport', '1 Dec', 'Olivia'),
    tx('fuel', 'Fuel', 55, 'transport', '4 Dec', 'James'),
    tx('taxi', 'Taxi', 25, 'transport', '6 Dec', 'Olivia'),
    tx('rent', 'December rent', 1000, 'rent', '1 Dec', 'Olivia', { confirmedBy: ['Olivia', 'James'] }),
    tx('gift', 'Birthday present', 50, 'other', '5 Dec', 'Olivia'),
    tx('pharmacy', 'Pharmacy', 38, 'other', '3 Dec', 'James'),
    tx('hardware', 'Hardware shop', 32, 'other', '2 Dec', 'James'),
  ],
  log: [{ who: 'James', text: 'added $90 at Fresh Market to Groceries' }],
};

export const isWaiting = (t: Tx) => t.amount > LIMIT && t.confirmedBy.length < 2;
export const notConfirmed = (t: Tx) => PEOPLE.filter((p) => !t.confirmedBy.includes(p));
const sum = (list: Tx[]) => list.reduce((total, t) => total + t.amount, 0);

// Sums for one category, or for the whole month when no category is given.
export function totals(state: State, id?: CategoryId) {
  const list = state.txs.filter((t) => !id || t.category === id);
  const counted = list.filter((t) => !isWaiting(t));
  const budget = state.categories.filter((c) => !id || c.id === id).reduce((total, c) => total + c.budget, 0);
  const spent = sum(counted);
  return {
    budget,
    spent,
    left: budget - spent, // negative means over budget
    waiting: sum(list.filter(isWaiting)),
    disputed: sum(counted.filter((t) => t.dispute)),
  };
}

export const leftText = (left: number) => (left < 0 ? `${usd(left)} over` : `${usd(left)} left`);
export const nameOf = (state: State, id: CategoryId) => state.categories.find((c) => c.id === id)!.name;
