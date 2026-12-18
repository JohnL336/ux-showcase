// The facts of the exercise, plus the choices built from them.
// Anything the exercise does not say is listed by assumptions() and shown on screen.

export const SERVICE = 'Keepwell Cloud';
export const USER = { name: 'Taylor', email: 'taylor@example.com' };
export const PRICE = '$18';
export const TODAY = '7 December';
export const RENEWAL = '15 December';
export const USED = 180;
export const PRO_LIMIT = 500;
export const FREE_LIMIT = 100;
export const OVER = USED - FREE_LIMIT;

export type Action = 'cancel' | 'pause';
export type Timing = 'end' | 'now';
export type Months = 1 | 2 | 3;
export type Choice = { action: Action; timing: Timing; months: Months };

const RESUME: Record<Months, string> = { 1: '15 January 2027', 2: '15 February 2027', 3: '15 March 2027' };
export const resumeDate = (months: Months) => RESUME[months];
export const monthsLabel = (months: Months) => (months === 1 ? '1 month' : `${months} months`);

export const effectiveDate = (c: Choice) => (c.action === 'cancel' && c.timing === 'now' ? TODAY : RENEWAL);

export const confirmLabel = (c: Choice) =>
  c.action === 'pause' ? `Pause from ${RENEWAL}` : c.timing === 'now' ? 'Cancel now' : `Cancel on ${RENEWAL}`;

// Rows of the "now compared with afterwards" table.
export function changes(c: Choice) {
  const pause = c.action === 'pause';
  return [
    { what: 'Price', now: `${PRICE} a month`, after: pause ? `$0, then ${PRICE} again` : '$0 (Free plan)', worse: false },
    { what: 'Storage limit', now: `${PRO_LIMIT} GB`, after: `${FREE_LIMIT} GB`, worse: true },
    { what: 'Uploading and syncing', now: 'On', after: 'Suspended', worse: true },
    { what: 'Premium features', now: 'On', after: 'Off', worse: true },
    { what: `Your ${USED} GB of files`, now: 'Stored', after: 'Not deleted right away', worse: false },
  ];
}

export function assumptions(c: Choice) {
  const files = 'The exercise says files over the limit are not deleted immediately. It does not say how long they are kept.';
  if (c.action === 'pause')
    return [
      'A pause starts at the end of the period you have paid for and costs nothing.',
      'While paused, the account has the Free plan’s limits.',
      `When the pause ends, billing restarts at ${PRICE} a month. You can call off the pause before ${RENEWAL}.`,
      files,
    ];
  return [
    'Cancelling moves you to the Free plan. Your account is not closed.',
    c.timing === 'now' ? 'Cancelling now gives no refund for the days left.' : `You can undo the cancellation until ${RENEWAL}.`,
    files,
  ];
}
