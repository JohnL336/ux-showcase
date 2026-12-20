// Facts from the task, invented names, and the rules about order and timing.
//
// Assumptions:
// - Year 2027. "Today" is Monday 5 April, 08:00.
// - Providers, doctors, booking systems and past records are invented.
// - An appointment counts as completed once its start time has passed.
// - "Normally 48 hours" is counted from the appointment time. It is an estimate, never a promise.
// - Weekend appointments (10 and 11 April) are real openings, as listed in the task.

export type Kind = 'blood' | 'ultrasound' | 'specialist';
export type SlotId = 'b8' | 'b10' | 'u9' | 'u12' | 's11' | 's15';
export type Plan = Record<Kind, SlotId>;
export type Picks = Partial<Plan>;
export type Stage = 'before' | 'late' | 'arrived';

export type Ask = { slot: SlotId; state: 'requesting' | 'failed' | 'held' };
export type Appt = { booked?: SlotId; ask?: Ask };
export type Appts = Record<Kind, Appt>;

export const KINDS: Kind[] = ['blood', 'ultrasound', 'specialist'];

export const INFO: Record<Kind, { name: string; short: string; provider: string; system: string; result: string }> = {
  blood: {
    name: 'Blood test',
    short: 'blood test',
    provider: 'Northgate Lab',
    system: 'Northgate’s own booking system',
    result: 'Results normally take 48 hours',
  },
  ultrasound: {
    name: 'Ultrasound',
    short: 'ultrasound',
    provider: 'Riverside Imaging Centre',
    system: 'Riverside’s request desk',
    result: 'Results are available immediately',
  },
  specialist: {
    name: 'Specialist consultation',
    short: 'specialist consultation',
    provider: 'Dr. Elin Marsh, Hartwell Clinic',
    system: 'Hartwell Clinic’s calendar',
    result: 'Needs both examination results',
  },
};

// Hours counted from 1 April 2027, 00:00.
const at = (day: number, hour: number) => (day - 1) * 24 + hour;
const DAYS = ['Thu', 'Fri', 'Sat', 'Sun', 'Mon', 'Tue', 'Wed']; // 1 April 2027 is a Thursday.

export function when(time: number) {
  const day = Math.floor(time / 24) + 1;
  const hour = Math.floor(time % 24);
  const minute = Math.round((time % 1) * 60);
  return `${DAYS[(day - 1) % 7]} ${day} Apr, ${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
}

export const SLOTS: Record<SlotId, { kind: Kind; time: number }> = {
  b8: { kind: 'blood', time: at(8, 9) },
  b10: { kind: 'blood', time: at(10, 11) },
  u9: { kind: 'ultrasound', time: at(9, 14) },
  u12: { kind: 'ultrasound', time: at(12, 10) },
  s11: { kind: 'specialist', time: at(11, 15) },
  s15: { kind: 'specialist', time: at(15, 9.5) },
};

export const SLOT_IDS = Object.keys(SLOTS) as SlotId[];
export const slotsOf = (kind: Kind) => SLOT_IDS.filter((id) => SLOTS[id].kind === kind);
export const timeOf = (id: SlotId) => when(SLOTS[id].time);
export const isMorning = (id: SlotId) => SLOTS[id].time % 24 < 12;
export const resultsDue = (blood: SlotId) => SLOTS[blood].time + 48;

export const FASTEST: Plan = { blood: 'b8', ultrasound: 'u9', specialist: 's11' };
export const MORNINGS: Plan = { blood: 'b8', ultrasound: 'u12', specialist: 's15' };

// Why this time cannot be used together with the earlier choices. Empty = it can.
export function blocked(id: SlotId, picks: Picks): string {
  const { kind, time } = SLOTS[id];
  const { blood, ultrasound } = picks;
  if (kind === 'ultrasound' && blood && time <= SLOTS[blood].time) {
    return `It is before your blood test (${timeOf(blood)}). The blood test must come first.`;
  }
  if (kind === 'specialist') {
    if (!blood || !ultrasound) return 'Choose the blood test and ultrasound first.';
    const why: string[] = [];
    if (time <= SLOTS[ultrasound].time) why.push(`it is before your ultrasound (${timeOf(ultrasound)})`);
    if (time < resultsDue(blood)) why.push(`blood results are only expected from about ${when(resultsDue(blood))}`);
    if (why.length) return `Not possible: ${why.join(', and ')}.`;
  }
  return '';
}

const inOrder = (p: Plan) => !blocked(p.ultrasound, p) && !blocked(p.specialist, p);

export const ALL_PLANS: Plan[] = slotsOf('blood')
  .flatMap((blood) => slotsOf('ultrasound').flatMap((ultrasound) => slotsOf('specialist').map((specialist) => ({ blood, ultrasound, specialist }))))
  .filter(inOrder);

// The clock, which the prototype controls move forward.
export function now(stage: Stage, appts: Appts) {
  const blood = appts.blood.booked;
  const ultrasound = appts.ultrasound.booked;
  if (stage === 'before' || !blood || !ultrasound) return at(5, 8);
  if (stage === 'late') return resultsDue(blood) + 3;
  return Math.max(resultsDue(blood), SLOTS[ultrasound].time + 1);
}

export function isDone(kind: Kind, appts: Appts, stage: Stage) {
  const booked = appts[kind].booked;
  return !!booked && SLOTS[booked].time < now(stage, appts);
}

export const hasResult = (kind: 'blood' | 'ultrasound', appts: Appts, stage: Stage) =>
  kind === 'blood' ? stage === 'arrived' : isDone('ultrasound', appts, stage);

// What would happen if one appointment moved to a new time.
// Keeps as many other bookings as possible, then picks the earliest finish.
export function planFor(id: SlotId, appts: Appts, taken: SlotId[], stage: Stage): { plan?: Plan; why: string } {
  const kind = SLOTS[id].kind;
  const clock = now(stage, appts);
  const mine = appts[kind].booked;
  if (isDone(kind, appts, stage)) return { why: 'Already completed.' };
  if (mine === id) return { why: 'Your current booking.' };
  if (taken.includes(id)) return { why: 'Taken. The provider no longer offers it.' };
  if (SLOTS[id].time < clock) return { why: 'This time has passed.' };
  if (kind === 'specialist' && stage === 'late' && (!mine || SLOTS[id].time < SLOTS[mine].time)) {
    return { why: 'The blood result is late and has no new date, so an earlier or new booking is not offered.' };
  }
  const fits = ALL_PLANS.filter((p) => p[kind] === id && KINDS.every((k) => {
    const booked = appts[k].booked;
    if (isDone(k, appts, stage)) return p[k] === booked;
    return p[k] === booked || (!taken.includes(p[k]) && SLOTS[p[k]].time >= clock);
  }));
  const cost = (p: Plan) => KINDS.reduce((sum, k) => {
    const { booked, ask } = appts[k];
    if (booked) return sum + (p[k] === booked ? 0 : 100);
    return sum + (ask && p[k] !== ask.slot ? 1 : 0);
  }, 0);
  fits.sort((a, b) => cost(a) - cost(b) || SLOTS[a.specialist].time - SLOTS[b.specialist].time || SLOTS[a.blood].time - SLOTS[b.blood].time);
  if (fits[0]) return { plan: fits[0], why: '' };
  const order: Picks = { blood: appts.blood.booked, ultrasound: appts.ultrasound.booked, [kind]: id };
  return { why: blocked(id, order) || 'No order of the remaining times works with this one.' };
}

// The order in which changes are sent, so the three are never left out of sequence:
// bookings moving later go first (specialist before ultrasound before blood test).
export function stepsFor(plan: Plan, appts: Appts): { kind: Kind; slot: SlotId }[] {
  const changing = KINDS.filter((k) => appts[k].booked !== plan[k]);
  const later = changing.filter((k) => appts[k].booked && SLOTS[plan[k]].time > SLOTS[appts[k].booked!].time).reverse();
  return [...later, ...changing.filter((k) => !later.includes(k))].map((kind) => ({ kind, slot: plan[kind] }));
}

export type Provider = Kind;
export type HealthRecord = { id: string; name: string; from: string; kind?: 'blood' | 'ultrasound'; uploaded?: boolean };

export const RECORDS: HealthRecord[] = [
  { id: 'referral', name: 'Referral letter', from: 'Dr. Tom Reyes, your GP' },
  { id: 'blood', name: 'Blood test result', from: 'Northgate Lab', kind: 'blood' },
  { id: 'ultrasound', name: 'Ultrasound report', from: 'Riverside Imaging Centre', kind: 'ultrasound' },
  { id: 'allergies', name: 'Allergy list', from: 'Your GP record' },
  { id: 'notes', name: 'Visit notes, 2025 and 2026', from: 'Your GP record' },
];

export const shareKey = (provider: Provider, record: string) => `${provider}:${record}`;
