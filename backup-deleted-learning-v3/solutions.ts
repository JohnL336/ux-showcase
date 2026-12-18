// The choices in the warning banner. Each one works out a new calendar, which is only
// shown as a preview until Daniel keeps it. Studied and missed days are never touched.
import {
  COURSES,
  dayLabel,
  hoursOf,
  judge,
  lastDay,
  MAX_WEEKLY,
  shortDate,
  weekOf,
  weekSum,
  type CourseId,
  type Session,
  type State,
} from './data';

export const MAX_PER_DAY = 2;

export type Solution = { id: string; label: string; title: string; detail: string; next: State };

// Adds the hours that have no day yet, on the earliest free days, around the sessions in `keep`.
// `allowance` is how many hours may go over the weekly limit (one-off extra time).
// Data Visualization only goes on days after the last Excel or SQL day.
function place(state: State, keep: Session[], hours: number, weeks: number, allowance = 0) {
  const history = state.sessions.filter((s) => s.status !== 'planned');
  const sessions = keep.map((s) => ({ ...s }));
  const left = {} as Record<CourseId, number>;
  for (const course of ['excel', 'sql', 'viz'] as const) {
    const kept = keep.filter((s) => s.course === course).reduce((t, s) => t + s.hours, 0);
    left[course] = Math.max(0, COURSES[course].hours - hoursOf(state, course, 'done') - kept);
  }
  const firstViz = Math.min(Infinity, ...keep.filter((s) => s.course === 'viz').map((s) => s.day));
  let lastFoundation = Math.max(-1, ...keep.filter((s) => s.course !== 'viz').map((s) => s.day));
  let spare = allowance;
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
        .reduce((t, s) => t + s.hours - (s.extra ?? 0), weekSum(state, week, 'done'));
      const withinLimit = Math.max(0, hours - regular);
      const amount = Math.min(left[course], MAX_PER_DAY - onDay, withinLimit + spare);
      if (amount <= 0) continue;
      const extra = Math.max(0, amount - withinLimit);
      spare -= extra;
      const same = sessions.find((s) => s.day === day && s.course === course);
      if (same) {
        same.hours += amount;
        same.extra = (same.extra ?? 0) + extra;
      } else {
        sessions.push({ day, course, hours: amount, extra, status: 'planned' });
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
function fit(state: State, hours: number, weeks: number, allowance = 0) {
  const planned = state.sessions.filter((s) => s.status === 'planned' && s.day >= state.today && s.day < weeks * 7);
  const attempts = [planned, planned.filter((s) => s.course !== 'viz'), []];
  for (let i = 0; i < attempts.length; i++) {
    const result = place(state, attempts[i], hours, weeks, allowance);
    if (result.valid) return { next: result.next, moved: attempts[i].length < planned.length };
  }
  return null;
}

// Daniel's goal: all three courses within four weeks.
export const GOAL_WEEKS = 4;

// The plan if Daniel can study `hours` a week from now on: it keeps the four weeks when
// the hours fit, and otherwise finds the nearest later finish.
export function replan(state: State, hours: number) {
  for (let weeks = Math.max(GOAL_WEEKS, weekOf(state.today) + 1); weeks <= GOAL_WEEKS + 30; weeks++) {
    const result = fit(state, hours, weeks);
    if (!result) continue;
    const finish = Math.max(...result.next.sessions.filter((s) => s.status !== 'missed').map((s) => s.day));
    return { next: result.next, weeks, finish, moved: changedDays(state, result.next).length };
  }
  return null;
}

// "Wed 9 Dec (2 h)" for every day that got one-off extra time.
function extraDays(state: State, next: State) {
  const extra = new Map<number, number>();
  for (const s of next.sessions) {
    if (s.status === 'planned' && s.extra) extra.set(s.day, (extra.get(s.day) ?? 0) + s.extra);
  }
  for (const s of state.sessions) {
    if (s.status === 'planned' && s.extra && extra.has(s.day)) extra.set(s.day, extra.get(s.day)! - s.extra);
  }
  const list = [...extra].filter(([, h]) => h > 0).sort((a, b) => a[0] - b[0]);
  return { text: list.map(([day, h]) => `${dayLabel(day)} (${h} h)`).join(', '), days: list.length };
}

export function solutions(state: State): Solution[] {
  const verdict = judge(state);
  if (verdict.kind === 'finished' || verdict.kind === 'ready') return [];
  const list: Solution[] = [];
  const goal = shortDate(lastDay(state.weeks));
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

  // One-off extra time: as little as possible when the hours do not fit, otherwise the missing hours.
  const sizes = within
    ? verdict.unplaced > 0 ? [verdict.unplaced] : []
    : Array.from({ length: verdict.needed }, (_, i) => i + 1);
  for (const size of sizes) {
    const result = fit(state, state.hours, state.weeks, size);
    if (!result) continue;
    const added = extraDays(state, result.next);
    if (!added.days) continue;
    list.push({
      id: 'extra',
      label: added.days === 1 ? 'Add an extra session' : 'Add extra sessions',
      title: 'Add one-off extra time',
      detail: `One-off extra time: ${added.text}.${result.moved ? ' Moves some planned days.' : ''}`,
      next: result.next,
    });
    break;
  }

  if (!within) {
    for (let hours = state.hours + 1; hours <= MAX_WEEKLY; hours++) {
      const result = fit(state, hours, state.weeks);
      if (!result) continue;
      list.push({
        id: 'hours',
        label: `Study ${hours} h a week`,
        title: `Raise to ${hours} h a week`,
        detail: `Up from ${state.hours} h. Keeps ${goal}.`,
        next: result.next,
      });
      break;
    }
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
    let extra = onDay.reduce((t, s) => t + (s.extra ?? 0), 0);
    const toFirst = Math.min(hours, firstLeft);
    firstLeft -= toFirst;
    for (const [course, amount] of [[first, toFirst], [second, hours - toFirst]] as const) {
      if (!amount) continue;
      const part = Math.min(extra, amount);
      extra -= part;
      sessions.push({ day, course, hours: amount, extra: part, status: 'planned' });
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
