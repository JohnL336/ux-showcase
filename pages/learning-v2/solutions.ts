// The choices in the warning banner. Each one works out a new calendar, which is only
// shown as a preview until Daniel keeps it. Studied and missed days are never touched.
import {
  COURSES,
  dayLabel,
  hoursOf,
  judge,
  lastDay,
  shortDate,
  weekOf,
  weekSpent,
  type CourseId,
  type Session,
  type State,
} from './data';

export const MAX_PER_DAY = 2;

export type Solution = { id: string; label: string; title: string; detail: string; next: State };

// Adds the hours that have no day yet, on the earliest free days, around the sessions in `keep`.
// No week ever goes over the weekly limit.
// Data Visualization only goes on days after the last Excel or SQL day.
function place(state: State, keep: Session[], hours: number, weeks: number) {
  const history = state.sessions.filter((s) => s.status !== 'planned');
  const sessions = keep.map((s) => ({ ...s }));
  const left = {} as Record<CourseId, number>;
  for (const course of ['excel', 'sql', 'viz'] as const) {
    const kept = keep.filter((s) => s.course === course).reduce((t, s) => t + s.hours, 0);
    left[course] = Math.max(0, COURSES[course].hours - hoursOf(state, course, 'done') - kept);
  }
  const firstViz = Math.min(Infinity, ...keep.filter((s) => s.course === 'viz').map((s) => s.day));
  let lastFoundation = Math.max(-1, ...keep.filter((s) => s.course !== 'viz').map((s) => s.day));
  const order: CourseId[] = state.first === 'sql' ? ['sql', 'excel', 'viz'] : ['excel', 'sql', 'viz'];

  for (let day = state.today; day < weeks * 7; day++) {
    if (history.some((s) => s.day === day)) continue;
    const week = weekOf(day);
    for (const course of order) {
      if (course === 'viz' && (left.excel > 0 || left.sql > 0 || day <= lastFoundation)) continue;
      if (course !== 'viz' && day >= firstViz) continue;
      const onDay = sessions.filter((s) => s.day === day).reduce((t, s) => t + s.hours, 0);
      const regular = sessions
        .filter((s) => weekOf(s.day) === week)
        .reduce((t, s) => t + s.hours, weekSpent(state, week));
      const withinLimit = Math.max(0, hours - regular);
      const amount = Math.min(left[course], MAX_PER_DAY - onDay, withinLimit);
      if (amount <= 0) continue;
      const same = sessions.find((s) => s.day === day && s.course === course);
      if (same) {
        same.hours += amount;
      } else {
        sessions.push({ day, course, hours: amount, status: 'planned' });
      }
      left[course] -= amount;
      if (course !== 'viz') lastFoundation = day;
    }
  }

  const next: State = { ...state, hours, weeks, sessions: [...history, ...sessions] };
  const unplaced = left.excel + left.sql + left.viz;
  const verdict = judge(next);
  const valid = unplaced === 0 && !verdict.early.length && !verdict.over.length;
  return { next, valid };
}

// Tries to leave Daniel's own days alone; moves them only when it has to.
function fit(state: State, hours: number, weeks: number) {
  const planned = state.sessions.filter((s) => s.status === 'planned' && s.day >= state.today && s.day < weeks * 7);
  const attempts = [planned, planned.filter((s) => s.course !== 'viz'), []];
  for (let i = 0; i < attempts.length; i++) {
    const result = place(state, attempts[i], hours, weeks);
    if (result.valid) return { next: result.next, moved: attempts[i].length < planned.length };
  }
  return null;
}

export function solutions(state: State): Solution[] {
  const verdict = judge(state);
  if (verdict.kind === 'finished' || verdict.kind === 'ready') return [];
  const list: Solution[] = [];
  const within = fit(state, state.hours, state.weeks);

  if (within) {
    list.push({
      id: 'spare',
      label: verdict.unplaced > 0 ? 'Use my spare time' : 'Rearrange my days',
      title: verdict.unplaced > 0 ? `Book the missing ${verdict.unplaced} h` : 'Rearrange within your weekly hours',
      detail: `Stays within ${state.hours} h a week.${within.moved ? ' Moves some planned days.' : ''}`,
      next: within.next,
    });
  }

  if (!within) {
    for (let weeks = state.weeks + 1; weeks <= state.weeks + 20; weeks++) {
      const result = fit(state, state.hours, weeks);
      if (!result) continue;
      list.push({
        id: 'date',
        label: 'Move the finish date',
        title: `Move the finish date to ${dayLabel(lastDay(weeks))}`,
        detail: `Stay at ${state.hours} h a week and finish by ${shortDate(lastDay(weeks))}.`,
        next: result.next,
      });
      break;
    }
  }
  return list;
}

// Puts one foundation course ahead of the other. The study days and the hours on each stay
// the same; only which of the two courses is on them changes. Studied and missed days stay.
export function reorder(state: State, first: 'excel' | 'sql'): State {
  const second = first === 'excel' ? 'sql' : 'excel';
  const slots = state.sessions.filter((s) => s.status === 'planned' && s.day >= state.today && s.course !== 'viz');
  let firstLeft = slots.filter((s) => s.course === first).reduce((t, s) => t + s.hours, 0);
  const sessions = state.sessions.filter((s) => !slots.includes(s));
  for (const day of [...new Set(slots.map((s) => s.day))].sort((a, b) => a - b)) {
    const onDay = slots.filter((s) => s.day === day);
    const hours = onDay.reduce((t, s) => t + s.hours, 0);
    const toFirst = Math.min(hours, firstLeft);
    firstLeft -= toFirst;
    for (const [course, amount] of [[first, toFirst], [second, hours - toFirst]] as const) {
      if (!amount) continue;
      sessions.push({ day, course, hours: amount, status: 'planned' });
    }
  }
  return { ...state, first, sessions };
}

// Days whose planned hours differ between two calendars.
export function changedDays(before: State, after: State): number[] {
  const describe = (state: State, day: number) =>
    state.sessions
      .filter((s) => s.day === day && s.status === 'planned')
      .map((s) => `${s.course}${s.hours}`)
      .sort()
      .join();
  const days = new Set([...before.sessions, ...after.sessions].filter((s) => s.status === 'planned').map((s) => s.day));
  return [...days].filter((day) => describe(before, day) !== describe(after, day));
}
