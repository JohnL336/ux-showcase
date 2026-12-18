// The made-up facts of the exercise, and the rules that work out calls, schedules and prices.
// Times are counted in minutes after midnight: 600 means 10:00.

export type SpaceId = 'desk' | 'booth' | 'room';
export type PlanId = 'booth' | 'boothDesk' | 'deskRoom' | 'room' | 'desk';
// Something that somebody else booked while Alex was still choosing.
export type Taken = 'desk' | 'booth' | 'roomPm';
type Range = [number, number];

export const DATE = 'Wednesday, 9 December';
export const VENUE = 'Harbour Street Hub, 2nd floor';
export const DAY_START = 8 * 60;
export const DAY_END = 18 * 60;
export const CALL_STARTS = [10 * 60, 14 * 60];
export const CALL_LENGTHS = [30, 60, 90];
export const ARRIVE_EARLY = 15;

export const time = (m: number) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
export const range = ([a, b]: Range) => `${time(a)}–${time(b)}`;
export const lengthLabel = (m: number) => (m < 60 ? `${m} min` : m === 60 ? '1 hour' : '1½ hours');
export const usd = (n: number) => `$${n}`;

export type Space = {
  id: SpaceId;
  name: string;
  price: number;
  unit: string;
  quiet: boolean;
  noise: string;
  monitor: boolean;
  seats: string;
  about: string;
  color: string;
};

export const spaces: Space[] = [
  {
    id: 'desk',
    name: 'Open desk',
    price: 12,
    unit: 'day',
    quiet: false,
    noise: 'Shared area, people talking',
    monitor: true,
    seats: '1 person',
    about: 'A desk in the shared hall with a large screen. Good for focused work, not for talking.',
    color: '#dcbd92', // light oak
  },
  {
    id: 'booth',
    name: 'Private booth',
    price: 20,
    unit: 'day',
    quiet: true,
    noise: 'Quiet, closed door',
    monitor: false,
    seats: '1 person',
    about: 'A small soundproofed cabin for one. Made for calls. You work on your laptop screen only.',
    color: '#8a5a2e', // oak (primary)
  },
  {
    id: 'room',
    name: 'Meeting room',
    price: 35,
    unit: '2-hour slot',
    quiet: true,
    noise: 'Quiet, closed room',
    monitor: false,
    seats: 'Up to 6 people',
    about: 'A closed room for a group. Only free in two 2-hour slots, each paid separately.',
    color: '#43260f', // dark walnut
  },
];

export const space = (id: SpaceId) => spaces.find((s) => s.id === id)!;

// The exercise does not say whether the meeting room has a screen.
export const monitorText = (s: Space) => (s.monitor ? 'External monitor' : s.id === 'room' ? 'No monitor listed' : 'No external monitor');

const ROOM_SLOTS: Range[] = [
  [9 * 60, 11 * 60],
  [13 * 60 + 30, 15 * 60 + 30],
];

// When a space can still be booked.
export function freeTimes(id: SpaceId, taken: Taken[]): Range[] {
  if (id === 'room') return taken.includes('roomPm') ? [ROOM_SLOTS[0]] : ROOM_SLOTS;
  return taken.includes(id) ? [] : [[DAY_START, DAY_END]];
}

export type CallState = 'ok' | 'noisy' | 'outside' | 'taken';
export type CallCheck = { number: number; times: Range; space: SpaceId; state: CallState; noBuffer: boolean };

export function checkCall(id: SpaceId, index: number, length: number, taken: Taken[]): CallCheck {
  const times: Range = [CALL_STARTS[index], CALL_STARTS[index] + length];
  const slot = freeTimes(id, taken).find(([a, b]) => a <= times[0] && times[0] < b);
  let state: CallState = 'ok';
  if (!slot) state = 'taken';
  else if (times[1] > slot[1]) state = 'outside';
  else if (!space(id).quiet) state = 'noisy';
  return { number: index + 1, times, space: id, state, noBuffer: state === 'ok' && slot?.[1] === times[1] };
}

export type Line = { space: SpaceId; label: string; times: Range; hours: string; price: number };
export type Segment = { times: Range; space: SpaceId | null; note: string };
export type Plan = {
  id: PlanId;
  title: string;
  short: string;
  calls: CallCheck[];
  lines: Line[];
  total: number;
  segments: Segment[];
  moves: number;
  works: boolean; // both calls are quiet and inside bookable time
  blocked: boolean; // part of it has been taken by somebody else
  gap: Segment | undefined; // a stretch of the day with no seat
};

const dayPass = (id: SpaceId): Line => ({ space: id, label: `${space(id).name}, day pass`, times: [DAY_START, DAY_END], hours: range([DAY_START, DAY_END]), price: space(id).price });
const roomSlot = (i: number): Line => ({
  space: 'room',
  label: `Meeting room, ${i === 0 ? 'morning' : 'afternoon'} slot`,
  times: ROOM_SLOTS[i],
  hours: range(ROOM_SLOTS[i]),
  price: space('room').price,
});

const definitions: Record<PlanId, { title: string; short: string; callSpace: SpaceId; lines: Line[] }> = {
  booth: { title: 'Private booth all day', short: 'One seat all day. Quiet for both calls, no external monitor.', callSpace: 'booth', lines: [dayPass('booth')] },
  boothDesk: {
    title: 'Booth for calls + open desk',
    short: 'Monitor for your other work, booth for the calls. You move between them.',
    callSpace: 'booth',
    lines: [dayPass('booth'), dayPass('desk')],
  },
  deskRoom: {
    title: 'Open desk + meeting room twice',
    short: 'Monitor at the desk, two paid room slots for the calls.',
    callSpace: 'room',
    lines: [dayPass('desk'), roomSlot(0), roomSlot(1)],
  },
  room: { title: 'Meeting room slots only', short: 'Quiet calls, but no seat between the two slots.', callSpace: 'room', lines: [roomSlot(0), roomSlot(1)] },
  desk: { title: 'Open desk only', short: 'Cheapest, with a monitor, but you would take calls in the shared area.', callSpace: 'desk', lines: [dayPass('desk')] },
};

export const planIds: PlanId[] = ['booth', 'boothDesk', 'deskRoom', 'room', 'desk'];

// Which spaces each arrangement is made of. The comparison page lets Alex add spaces one by one.
export const planSpaces: Record<PlanId, SpaceId[]> = {
  booth: ['booth'],
  desk: ['desk'],
  room: ['room'],
  boothDesk: ['booth', 'desk'],
  deskRoom: ['desk', 'room'],
};

// The arrangement made by a set of spaces, or null when there is no such arrangement (nothing chosen, or two quiet spaces).
export function planOf(picked: SpaceId[]): PlanId | null {
  const key = [...picked].sort().join('+');
  return planIds.find((id) => [...planSpaces[id]].sort().join('+') === key) ?? null;
}

// Adding a space is only offered when it makes an arrangement that exists. Taking one away is always allowed.
export const canAdd = (picked: SpaceId[], id: SpaceId) => picked.includes(id) || planOf([...picked, id]) !== null;

function segmentsFor(id: PlanId, calls: CallCheck[]): Segment[] {
  if (id === 'booth') return [{ times: [DAY_START, DAY_END], space: 'booth', note: 'Your base all day' }];
  if (id === 'desk') return [{ times: [DAY_START, DAY_END], space: 'desk', note: 'Your base all day' }];

  const callSpace = definitions[id].callSpace;
  // When Alex sits in the quiet space: shortly before each call until it ends (or the slot closes).
  const away: Range[] = calls.map((c) => {
    const slotEnd = callSpace === 'room' ? ROOM_SLOTS[c.number - 1][1] : DAY_END;
    return [c.times[0] - ARRIVE_EARLY, Math.min(c.times[1], slotEnd)];
  });

  if (id === 'room') {
    return [
      { times: ROOM_SLOTS[0], space: 'room', note: 'Booked slot' },
      { times: [ROOM_SLOTS[0][1], ROOM_SLOTS[1][0]], space: null, note: 'No seat booked' },
      { times: ROOM_SLOTS[1], space: 'room', note: 'Booked slot' },
    ];
  }

  const quiet = (times: Range): Segment => ({ times, space: callSpace, note: 'Move here 15 minutes before the call' });
  const desk = (times: Range): Segment => ({ times, space: 'desk', note: 'Monitor work' });
  return [
    desk([DAY_START, away[0][0]]),
    quiet(away[0]),
    desk([away[0][1], away[1][0]]),
    quiet(away[1]),
    desk([away[1][1], DAY_END]),
  ];
}

export function buildPlan(id: PlanId, length: number, taken: Taken[]): Plan {
  const { title, short, callSpace, lines } = definitions[id];
  const calls = CALL_STARTS.map((_, i) => checkCall(callSpace, i, length, taken));
  const segments = segmentsFor(id, calls);
  const blocked = lines.some((line) =>
    line.space === 'room' ? taken.includes('roomPm') && line.hours === range(ROOM_SLOTS[1]) : taken.includes(line.space),
  );
  return {
    id,
    title,
    short,
    calls,
    lines,
    total: lines.reduce((sum, line) => sum + line.price, 0),
    segments,
    moves: segments.filter((s, i) => i > 0 && s.space !== null).length,
    works: !blocked && calls.every((c) => c.state === 'ok'),
    blocked,
    gap: segments.find((s) => s.space === null),
  };
}

// The cheapest arrangement that really works, if there is one. Keeping a seat all day comes first.
export function recommended(length: number, taken: Taken[]): Plan | undefined {
  return planIds
    .map((id) => buildPlan(id, length, taken))
    .filter((p) => p.works)
    .sort((a, b) => Number(!!a.gap) - Number(!!b.gap) || a.total - b.total)[0];
}

// What somebody else grabs first in the "availability changes" demonstration.
export const nextTaken = (plan: Plan): Taken =>
  plan.lines.some((l) => l.space === 'booth') ? 'booth' : plan.lines.some((l) => l.space === 'room') ? 'roomPm' : 'desk';

export const takenText: Record<Taken, string> = {
  booth: 'The private booth was just booked by someone else.',
  roomPm: 'The meeting room slot 13:30–15:30 was just booked by someone else.',
  desk: 'The last open desk was just booked by someone else.',
};

export function callProblem(call: CallCheck): string {
  const name = `Call ${call.number} (${range(call.times)})`;
  if (call.state === 'noisy') return `${name} would be in the shared area, not a quiet place.`;
  if (call.state === 'outside') return `${name} runs past the end of the meeting room slot.`;
  if (call.state === 'taken') return `${name} has no free space here.`;
  return '';
}
