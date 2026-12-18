// The facts and assumptions of the exercise. Everything here is invented sample data.

export type Role = 'admin' | 'finance' | 'employee' | 'owner';
export type Moment = 'grace' | 'after';
export type TestCardId = 'declined' | 'works';

export const PEOPLE: Record<Role, { name: string; first: string; title: string }> = {
  admin: { name: 'Marcus Weber', first: 'Marcus', title: 'Administrator' },
  finance: { name: 'Priya Nair', first: 'Priya', title: 'Finance manager' },
  employee: { name: 'Tom Becker', first: 'Tom', title: 'Designer' },
  owner: { name: 'Elena Rossi', first: 'Elena', title: 'Account owner' },
};

export const COMPANY = 'Northlight Studio';
export const PRICE = '$120.00';
export const SEATS = 10;

export const DEADLINE = 'Friday 11 December 2026 at 09:00 CET';
export const DEADLINE_SHORT = 'Fri 11 Dec, 09:00 CET';
export const NEXT_BILLING = '4 January 2027';
export const OWNER_BACK = '18 December';

// The two points in time the prototype can show.
export const MOMENTS: Record<Moment, { label: string; now: string; paidAt: string }> = {
  grace: { label: 'Mon 7 Dec, 10:00 (grace period)', now: 'Monday 7 December, 10:00', paidAt: '7 December 2026, 10:04 CET' },
  after: { label: 'Fri 11 Dec, 09:30 (after deadline)', now: 'Friday 11 December, 09:30', paidAt: '11 December 2026, 09:34 CET' },
};

export const TIME_LEFT = '3 days 23 hours';

// Made-up cards. The fields are filled in and locked, so no real card can be typed.
export const TEST_CARDS: Record<TestCardId, { label: string; number: string; ending: string; expiry: string; code: string }> = {
  declined: { label: 'Test card that gets declined', number: 'TEST 0000 0000 0002', ending: '0002', expiry: '12/99', code: '000' },
  works: { label: 'Test card that works', number: 'TEST 0000 0000 0001', ending: '0001', expiry: '12/99', code: '000' },
};
