// Facts, assumptions and overlap rules. Times are minutes after midnight.

export type InviteId = 'planning' | 'feedback' | 'budget';
export type Kind = 'accept' | 'tentative' | 'propose' | 'delegate' | 'decline';
export type Choice = { kind: Kind; start?: number; colleague?: string; note?: string };
export type Choices = Partial<Record<InviteId, Choice>>;

type Slot = { start: number; end: number };
export type Meeting = Slot & { id: string; title: string };
export type Invite = Meeting & {
  id: InviteId;
  letter: string;
  required: boolean;
  attendees?: number;
  organiser: string; // invented
  suggestion: string;
  reason: string;
};

const at = (h: number, m = 0) => h * 60 + m;
export const clock = (t: number) => `${String(Math.floor(t / 60)).padStart(2, '0')}:${String(t % 60).padStart(2, '0')}`;
export const range = (start: number, end: number) => `${clock(start)}–${clock(end)}`;

export const FIXED: Meeting[] = [
  { id: 'review', title: 'Design review', start: at(9), end: at(10) },
  { id: 'client', title: 'Client presentation', start: at(11), end: at(12) },
  { id: 'lunch', title: 'Lunch', start: at(12), end: at(13) },
];

export const INVITES: Invite[] = [
  {
    id: 'planning', letter: 'A', title: 'Product planning', start: at(10), end: at(11), required: true, attendees: 8,
    organiser: 'Amara Okafor',
    suggestion: 'Accept',
    reason: 'You are required and 10:00–11:00 is free in your calendar.',
  },
  {
    id: 'feedback', letter: 'B', title: 'Design feedback', start: at(10, 30), end: at(11, 30), required: false,
    organiser: 'Jonas Weber',
    suggestion: 'Decline or propose a new time',
    reason: 'You are optional, and it runs into your Client presentation.',
  },
  {
    id: 'budget', letter: 'C', title: 'Budget review', start: at(11), end: at(12), required: true, attendees: 3,
    organiser: 'Helen Park',
    suggestion: 'Propose a new time',
    reason: 'You are required, but Client presentation takes the whole hour. Moving a 3-person meeting may be easier.',
  },
];

export const KIND_LABEL: Record<Kind, string> = {
  accept: 'Accept',
  tentative: 'Accept tentatively',
  propose: 'Propose a new time',
  delegate: 'Suggest someone in my place',
  decline: 'Decline',
};

// Assumed: start times Daniel can propose today, each lasting one hour.
export const PROPOSAL_STARTS = [at(10), at(13), at(14), at(15), at(16)];

// Assumed: who else is free at each proposed time.
export function othersFree(invite: Invite, start: number) {
  if (invite.attendees === undefined) return `${invite.organiser} is free`;
  const others = invite.attendees - 1;
  const busy = invite.id === 'planning' ? (start === at(13) ? 2 : start === at(16) ? 1 : 0) : start === at(15) ? 1 : 0;
  return busy ? `${others - busy} of ${others} others free` : `all ${others} others free`;
}

// Assumed colleagues and their availability.
export const COLLEAGUES: { name: string; role: string; busy: InviteId[] }[] = [
  { name: 'Maya Chen', role: 'Product lead', busy: ['feedback'] },
  { name: 'Tom Rivera', role: 'Finance coordinator', busy: ['planning'] },
  { name: 'Sara Lindqvist', role: 'Senior designer', busy: ['budget'] },
];

export const minutes = (a: Slot, b: Slot) => Math.max(0, Math.min(a.end, b.end) - Math.max(a.start, b.start));

export type Overlap = { title: string; start: number; end: number; note: string };

const overlap = (a: Slot, b: Slot, title: string, note: string): Overlap[] =>
  minutes(a, b) ? [{ title, note, start: Math.max(a.start, b.start), end: Math.min(a.end, b.end) }] : [];

// Everything an invitation overlaps as it arrived: calendar events and other invitations.
export const allOverlaps = (invite: Invite) => [
  ...FIXED.flatMap((e) => overlap(invite, e, e.title, 'in your calendar')),
  ...INVITES.filter((o) => o.id !== invite.id).flatMap((o) => overlap(invite, o, o.title, 'invitation')),
];

// What would really double-book Daniel if he held this time, given his other choices.
export function clashes(id: InviteId, slot: Slot, choices: Choices): Overlap[] {
  const held = INVITES.filter((o) => o.id !== id).flatMap((o) => {
    const c = choices[o.id];
    if (c?.kind === 'accept') return overlap(slot, o, o.title, 'you chose Accept');
    if (c?.kind === 'tentative') return overlap(slot, o, o.title, 'you chose Accept tentatively');
    if (c?.kind === 'propose' && c.start !== undefined)
      return overlap(slot, { start: c.start, end: c.start + 60 }, o.title, 'time you are proposing');
    return [];
  });
  return [...FIXED.flatMap((e) => overlap(slot, e, e.title, 'in your calendar')), ...held];
}

export const complete = (c?: Choice) =>
  !!c && (c.kind !== 'propose' || c.start !== undefined) && (c.kind !== 'delegate' || !!c.colleague);

// The slot Daniel would be holding with this choice, if any.
export function heldSlot(invite: Invite, c: Choice): Slot | null {
  if (c.kind === 'accept' || c.kind === 'tentative') return { start: invite.start, end: invite.end };
  if (c.kind === 'propose' && c.start !== undefined) return { start: c.start, end: c.start + 60 };
  return null;
}

// One plain sentence about what will happen.
export function outcome(invite: Invite, c: Choice) {
  const who = invite.organiser;
  const then = range(invite.start, invite.end);
  switch (c.kind) {
    case 'accept': return `${who} is told you will attend ${then}.`;
    case 'tentative': return `${who} is told you might attend ${then}.`;
    case 'propose': return `Asks ${who} to move it to ${range(c.start!, c.start! + 60)}. It stays at ${then} unless they agree. You have not accepted it.`;
    case 'delegate': return `Asks ${who} and ${c.colleague} whether ${c.colleague} can attend instead. You stay invited until both agree.`;
    case 'decline': return `${who} is told you will not attend.`;
  }
}

// Sent responses are kept in this browser tab, so reloading the third frame does not lose them.
const KEY = 'calendar-sent';

export function saveSent(sent: Choices | null) {
  try {
    if (sent) sessionStorage.setItem(KEY, JSON.stringify(sent));
    else sessionStorage.removeItem(KEY);
  } catch {
    // Storage can be blocked. The page still works, it just forgets on reload.
  }
}

export function loadSent(): Choices | null {
  try {
    const saved = JSON.parse(sessionStorage.getItem(KEY) ?? 'null') as Choices | null;
    return saved && INVITES.every((i) => complete(saved[i.id])) ? saved : null;
  } catch {
    return null;
  }
}

export const attendeesText = (invite: Invite) =>
  invite.attendees === undefined ? 'Attendee count not given' : `${invite.attendees} attendees`;
