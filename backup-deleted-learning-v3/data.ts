// Facts from the task, invented details, and the planning rules.
// Nothing moves by itself: Daniel places hours, or confirms a previewed choice from solutions.ts.

export type CourseId = 'excel' | 'sql' | 'viz';

export const COURSE_IDS: CourseId[] = ['excel', 'sql', 'viz'];
export const COURSES: Record<CourseId, { name: string; short: string; hours: number }> = {
  excel: { name: 'Excel Fundamentals', short: 'Excel', hours: 4 },
  sql: { name: 'SQL for Beginners', short: 'SQL', hours: 8 },
  viz: { name: 'Data Visualization', short: 'Viz', hours: 6 },
};
export const TOTAL_HOURS = 18;
export const MAX_WEEKLY = 15;
export const REMINDER_TIMES = ['The morning of a study day', 'The evening before'];

// Hours of one course on one day.
// extra: how many of these hours are one-off extra time, on top of the weekly limit.
export type Session = { day: number; course: CourseId; hours: number; status: 'planned' | 'done' | 'missed'; extra?: number };
export type State = {
  // Which foundation course Daniel wants first. Excel until they switch.
  first?: 'excel' | 'sql';
  today: number;
  hours: number; // weekly limit
  weeks: number; // length of the term
  sessions: Session[];
};

// Days are counted from Monday 30 November 2026, the first day of the term.
const date = (day: number) => new Date(2026, 10, 30 + day);
const WEEKDAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];

export const shortDate = (day: number) => `${date(day).getDate()} ${MONTHS[date(day).getMonth()]}`;
export const dayLabel = (day: number) => `${WEEKDAYS[date(day).getDay()]} ${shortDate(day)}`;
export const weekOf = (day: number) => Math.floor(day / 7);
export const lastDay = (weeks: number) => weeks * 7 - 1;

const plan = (day: number, course: CourseId, hours: number, status: Session['status'] = 'planned'): Session =>
  ({ day, course, hours, status });

export const initialState = (): State => ({
  today: 8, // Tuesday 8 December 2026
  hours: 5,
  weeks: 4,
  sessions: [
    plan(0, 'excel', 2, 'done'),
    plan(3, 'sql', 2, 'done'),
    plan(5, 'excel', 1, 'done'),
    plan(7, 'sql', 2, 'missed'),
    plan(9, 'excel', 1),
    plan(9, 'sql', 1),
    plan(11, 'sql', 1),
    plan(15, 'sql', 2),
    plan(17, 'viz', 2),
    plan(20, 'viz', 1),
    plan(21, 'viz', 2),
    plan(23, 'viz', 1),
  ],
});

export const sum = (list: Session[]) => list.reduce((total, s) => total + s.hours, 0);

export const hoursOf = (state: State, course: CourseId, status: Session['status']) =>
  sum(state.sessions.filter((s) => s.course === course && s.status === status));

// Hours of a course that have no day yet.
export const toPlace = (state: State, course: CourseId) =>
  Math.max(0, COURSES[course].hours - hoursOf(state, course, 'done') - hoursOf(state, course, 'planned'));

export const weekSum = (state: State, week: number, status: Session['status']) =>
  sum(state.sessions.filter((s) => weekOf(s.day) === week && s.status === status));

// Studied plus planned: what counts against the weekly limit.
export const weekUsed = (state: State, week: number) => weekSum(state, week, 'done') + weekSum(state, week, 'planned');

export const weekExtra = (state: State, week: number, status?: Session['status']) =>
  state.sessions
    .filter((s) => weekOf(s.day) === week && (status ? s.status === status : s.status !== 'missed'))
    .reduce((total, s) => total + (s.extra ?? 0), 0);

// What counts against the weekly limit: studied plus planned, without extra time.
export const weekRegular = (state: State, week: number) => weekUsed(state, week) - weekExtra(state, week);

export const hoursOn = (state: State, day: number, course: CourseId) =>
  sum(state.sessions.filter((s) => s.day === day && s.course === course && s.status === 'planned'));

// The last planned day of the two prerequisite courses.
const prerequisitesEnd = (state: State) =>
  Math.max(-1, ...state.sessions.filter((s) => s.status === 'planned' && s.course !== 'viz').map((s) => s.day));

const prerequisitesCovered = (state: State) => toPlace(state, 'excel') === 0 && toPlace(state, 'sql') === 0;

// Why one more hour cannot be added, or null when it can.
export function whyNot(state: State, day: number, course: CourseId): string | null {
  if (day < state.today) return 'This day has passed.';
  if (toPlace(state, course) === 0) {
    return hoursOf(state, course, 'done') === COURSES[course].hours
      ? 'Course finished.'
      : `All hours are on the calendar. To move one, remove it from its day first.`;
  }
  if (weekRegular(state, weekOf(day)) >= state.hours) return `This week is full (${state.hours} h).`;
  if (course === 'viz') {
    if (!prerequisitesCovered(state)) return 'Locked: put all Excel and SQL hours on the calendar first.';
    const end = prerequisitesEnd(state);
    if (day <= end) return `Locked until after ${dayLabel(end)}, when Excel and SQL end.`;
  }
  return null;
}

// Adds or removes one hour of one course on one day. Nothing else moves.
export function changeHour(state: State, day: number, course: CourseId, delta: 1 | -1): State {
  const hours = hoursOn(state, day, course) + delta;
  if (hours < 0) return state;
  const before = state.sessions.find((s) => s.day === day && s.course === course && s.status === 'planned');
  // Removing takes the extra time away first.
  const extra = Math.max(0, (before?.extra ?? 0) + Math.min(0, delta));
  const others = state.sessions.filter((s) => !(s.day === day && s.course === course && s.status === 'planned'));
  const sessions = hours ? [...others, { ...plan(day, course, hours), extra }] : others;
  return { ...state, sessions };
}

// Hours still free under the weekly limit, from today up to (not including) `end`.
function freeBefore(state: State, end: number) {
  let total = 0;
  for (let week = weekOf(state.today); week * 7 < end; week++) {
    const days = Math.min(end, week * 7 + 7) - Math.max(state.today, week * 7);
    total += Math.max(0, Math.min(state.hours - weekRegular(state, week), days * 2));
  }
  return total;
}

// Data Visualization days that clash with the rule: they come before an Excel or SQL day,
// or Excel and SQL hours without a day can no longer be fitted in ahead of them.
export function tooEarly(state: State): number[] {
  const end = prerequisitesEnd(state);
  const viz = state.sessions.filter((s) => s.status === 'planned' && s.course === 'viz').map((s) => s.day);
  const missing = toPlace(state, 'excel') + toPlace(state, 'sql');
  const stuck = missing > 0 && freeBefore(state, Math.min(...viz)) < missing;
  return viz.filter((day) => day <= end || stuck);
}

// Hours Daniel can still fit before the end of term at this weekly limit.
function capacity(state: State, hours: number, weeks = state.weeks) {
  let total = 0;
  for (let week = weekOf(state.today); week < weeks; week++) {
    const studiedRegular = weekSum(state, week, 'done') - weekExtra(state, week, 'done');
    total += Math.max(0, hours - studiedRegular) + weekExtra(state, week, 'planned');
  }
  return total;
}

export function judge(state: State) {
  const done = sum(state.sessions.filter((s) => s.status === 'done'));
  const needed = TOTAL_HOURS - done;
  const goal = lastDay(state.weeks);
  const inTerm = state.sessions.filter((s) => s.status === 'planned' && s.day <= goal);
  const placed = Math.min(needed, sum(inTerm));
  const unplaced = needed - placed;
  const room = capacity(state, state.hours);
  const early = tooEarly(state);
  const over: number[] = [];
  for (let week = weekOf(state.today); week < state.weeks; week++) {
    if (weekRegular(state, week) > state.hours) over.push(week);
  }
  const kind =
    needed <= 0 ? 'finished' as const
      : needed > room ? 'short' as const
        : early.length || over.length ? 'fix' as const
          : unplaced > 0 ? 'place' as const : 'ready' as const;
  const finish = Math.max(0, ...inTerm.map((s) => s.day));
  return { kind, done, needed, placed, unplaced, room, early, over, finish, goal };
}

export function headline(state: State) {
  const v = judge(state);
  const goal = shortDate(v.goal);
  switch (v.kind) {
    case 'finished':
      return { severity: 'success' as const, title: 'Path complete', text: 'All 18 hours are studied.' };
    case 'short':
      return {
        severity: 'error' as const,
        title: `Not possible by ${goal}`,
        text: `${v.needed} h left, but only ${v.room} h fit at ${state.hours} h a week.`,
      };
    case 'fix':
      return {
        severity: 'warning' as const,
        title: 'Your calendar needs a fix',
        text: [
          v.over.length ? `Week ${v.over.map((w) => w + 1).join(' and ')} has more than ${state.hours} h.` : '',
          v.early.length ? `Data Visualization on ${v.early.map(shortDate).join(', ')} comes before Excel and SQL are covered.` : '',
        ].join(' ').trim(),
      };
    case 'place':
      return {
        severity: 'warning' as const,
        title: `${v.unplaced} h still need a day`,
        text: `Still possible by ${goal}. Spare time after placing them: ${v.room - v.needed} h.`,
      };
    default:
      return {
        severity: 'success' as const,
        title: `On track to finish ${dayLabel(v.finish)}`,
        text: `Spare time before ${goal}: ${v.room - v.needed} h.`,
      };
  }
}

// Data Visualization can only be studied once both of these are completed.
export const foundationsDone = (state: State) =>
  (['excel', 'sql'] as const).every((course) => hoursOf(state, course, 'done') >= COURSES[course].hours);

// Prototype only: pretend time has passed.
export function passDay(state: State, status: 'done' | 'missed'): State {
  const days = state.sessions.filter((s) => s.status === 'planned' && s.day >= state.today).map((s) => s.day);
  if (!days.length) return state;
  const next = Math.min(...days);
  // A Data Visualization day cannot be studied while Excel or SQL is unfinished, so it counts as missed.
  const sessions = state.sessions.map((s) =>
    s.day === next && s.status === 'planned' ? { ...s, status: s.course === 'viz' && !foundationsDone(state) ? ('missed' as const) : status } : s,
  );
  return { ...state, today: next + 1, sessions };
}

export function skipWeek(state: State): State {
  const week = weekOf(state.today);
  const sessions = state.sessions.map((s) =>
    weekOf(s.day) === week && s.status === 'planned' ? { ...s, status: 'missed' as const } : s,
  );
  return { ...state, today: (week + 1) * 7, sessions };
}
