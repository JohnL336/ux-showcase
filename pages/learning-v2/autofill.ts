// Automatic planning: fills the calendar from today on, following the rules Daniel switches on.
// Studied and missed days are never touched. Planned days are replaced.
// Whatever is on, it keeps the weekly limit, and Data Visualization only starts after Excel and SQL end.
// With nothing on, hours go on the earliest days, up to 2 h a day.
import { COURSES, hoursOf, weekOf, weekSpent, type CourseId, type Session, type State } from './data';

export const RULES = [
  { id: 'even', label: 'Spread evenly' },
  { id: 'weekdays', label: 'No weekends' },
  { id: 'one', label: 'Max 1 h a day' },
  { id: 'weekends', label: 'Weekends only' },
  { id: 'odddays', label: 'Odd weekdays only' },
  { id: 'evendays', label: 'Even weekdays only' },
  { id: 'alternate', label: 'Every other day' },
];

// Rules that cannot be on together: turning one on turns these off.
const CLASHES: Record<string, string[]> = {
  weekdays: ['weekends'],
  weekends: ['weekdays', 'odddays', 'evendays', 'alternate'],
  odddays: ['evendays', 'weekends', 'alternate'],
  evendays: ['odddays', 'weekends', 'alternate'],
  alternate: ['odddays', 'evendays', 'weekends'],
};

export function toggleRule(rules: string[], id: string, on: boolean) {
  const others = rules.filter((r) => r !== id && !(on && CLASHES[id]?.includes(r)));
  return on ? [...others, id] : others;
}

// Returns the new calendar, and how many hours could not be fitted in before the end of term.
export function autofill(state: State, rules: string[]) {
  const on = (id: string) => rules.includes(id);
  // With only two study days a week, each one has to hold more.
  const maxPerDay = on('one') ? 1 : on('weekends') ? 3 : 2;
  const history = state.sessions.filter((s) => s.status !== 'planned');
  const left = {} as Record<CourseId, number>;
  for (const course of ['excel', 'sql', 'viz'] as const) {
    left[course] = Math.max(0, COURSES[course].hours - hoursOf(state, course, 'done'));
  }
  const remaining = () => left.excel + left.sql + left.viz;
  const order: CourseId[] = state.first === 'sql' ? ['sql', 'excel', 'viz'] : ['excel', 'sql', 'viz'];
  const sessions: Session[] = [];
  let lastFoundation = -1;

  for (let week = weekOf(state.today); week < state.weeks; week++) {
    const days = Array.from({ length: 7 }, (_, i) => week * 7 + i).filter(
      (day) =>
        day >= state.today &&
        !history.some((s) => s.day === day) &&
        // Day 0 is a Monday, so 5 and 6 are the weekend.
        (!on('weekdays') || day % 7 < 5) &&
        (!on('weekends') || day % 7 >= 5) &&
        // Counting Monday as day 1: odd is Mon, Wed, Fri, Sun and even is Tue, Thu, Sat.
        (!on('odddays') || (day % 7) % 2 === 0) &&
        (!on('evendays') || (day % 7) % 2 === 1) &&
        // Today, then every second day after it.
        (!on('alternate') || (day - state.today) % 2 === 0),
    );
    let free = Math.max(0, state.hours - weekSpent(state, week));

    // "Spread evenly" decides in advance how many hours each day gets: this week's share,
    // one hour at a time on days that are as far apart as possible.
    const share = new Map<number, number>();
    if (on('even')) {
      const hours = Math.min(free, Math.ceil(remaining() / (state.weeks - week)), days.length * maxPerDay);
      const spaced = Math.min(hours, days.length);
      for (let i = 0; i < spaced; i++) share.set(days[Math.floor((i * days.length) / spaced)], 1);
      // More hours than days: go round the days again.
      for (let i = 0; i < hours - spaced; i++) share.set(days[i % days.length], (share.get(days[i % days.length]) ?? 0) + 1);
    }

    for (const day of days) {
      let room = Math.min(free, on('even') ? (share.get(day) ?? 0) : maxPerDay);
      for (const course of order) {
        if (course === 'viz' && (left.excel > 0 || left.sql > 0 || day <= lastFoundation)) continue;
        const hours = Math.min(room, left[course]);
        if (hours <= 0) continue;
        sessions.push({ day, course, hours, status: 'planned' });
        left[course] -= hours;
        room -= hours;
        free -= hours;
        if (course !== 'viz') lastFoundation = day;
      }
    }
  }

  const next: State = { ...state, rules, sessions: [...history, ...sessions] };
  return { next, unplaced: remaining() };
}
