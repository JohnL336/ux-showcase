// What the timeline shows.
import { FIXED, INVITES, allOverlaps, clock, range } from './data';

// calendar = already booked, solid = a meeting you attend, optional = dashed outline,
// tentative = striped, waiting = outline only.
export type Look = 'calendar' | 'solid' | 'optional' | 'tentative' | 'waiting';
export type Bar = { key: string; start: number; end: number; text: string; short?: string; look: Look };
export type GanttRow = {
  key: string;
  letter: string;
  title: string;
  bars: Bar[];
  marks?: { start: number; end: number }[];
};

// "Your calendar" as the first row.
export const calendarRow: GanttRow = {
  key: 'mine',
  letter: 'D',
  title: 'Your calendar',
  bars: FIXED.map((e) => ({ key: e.id, start: e.start, end: e.end, look: 'calendar', text: e.title, short: e.id === 'review' ? 'Review' : e.id === 'client' ? 'Client' : 'Lunch' })),
};

// The day as it arrived. A red line marks the minutes that overlap.
export const arrivalRows: GanttRow[] = [
  calendarRow,
  ...INVITES.map((i) => {
    const overlaps = allOverlaps(i);
    return {
      key: i.id,
      letter: i.letter,
      title: i.title,
      bars: [{ key: i.id, start: i.start, end: i.end, look: i.required ? ('solid' as const) : ('optional' as const), text: range(i.start, i.end), short: clock(i.start) }],
      marks: overlaps,
    };
  }),
];
