// Invented practice data.
import type { CoverColor } from './BookCover';

export interface Library {
  name: string;
  address: string;
  hours: string;
}

export interface ReadyBook {
  title: string;
  author: string;
  reservation: string;
  status: 'due' | 'ready';
  cover: CoverColor;
  library: Library;
  deadline: string;
  // The day of the month of the deadline, to mark it in the week strip.
  deadlineDay: number;
}

export const today = 'Thursday 10 December 2026';
export const cardNumber = 'Card ending 4821';

// Seven days starting today.
export const week = [
  { name: 'Thu', day: 10 },
  { name: 'Fri', day: 11 },
  { name: 'Sat', day: 12 },
  { name: 'Sun', day: 13 },
  { name: 'Mon', day: 14 },
  { name: 'Tue', day: 15 },
  { name: 'Wed', day: 16 },
];

export const readyBooks: ReadyBook[] = [
  {
    title: 'The Hobbit',
    author: 'J. R. R. Tolkien',
    reservation: 'R-20418',
    status: 'due',
    cover: 'coverHobbit',
    library: { name: 'Central Library', address: '1 Market Square', hours: 'Friday 9 a.m. to 6 p.m.' },
    deadline: 'Tomorrow, Friday 11 December, 6 p.m.',
    deadlineDay: 11,
  },
  {
    title: 'The Secret Garden',
    author: 'Frances Hodgson Burnett',
    reservation: 'R-20433',
    status: 'ready',
    cover: 'coverGarden',
    library: { name: 'West Branch', address: '48 West Road', hours: 'Monday 10 a.m. to 5 p.m.' },
    deadline: 'Monday 14 December, 5 p.m.',
    deadlineDay: 14,
  },
];

export const waitingBook = {
  title: 'A Wrinkle in Time',
  author: 'Madeleine L’Engle',
  reservation: 'R-20517',
  reserved: '1 December',
  queue: 'You are number 2 in the queue',
  cover: 'coverWrinkle' as CoverColor,
};
