// The list shown on the start page. The task wording itself is in the "tasks" folder.
import access from './tasks/access.txt?raw';
import appointments from './tasks/appointments.txt?raw';
import booking from './tasks/booking-brief.txt?raw';
import budget from './tasks/budget.txt?raw';
import agentBuilder from './tasks/agent-builder.txt?raw';
import budgetCoach from './tasks/budget-coach.txt?raw';
import calendar from './tasks/calendar.txt?raw';
import coworking from './tasks/coworking.txt?raw';
import delivery from './tasks/delivery.txt?raw';
import dinner from './tasks/dinner-brief.txt?raw';
import expenses from './tasks/expenses.txt?raw';
import flight from './tasks/flight.txt?raw';
import learning from './tasks/learning.txt?raw';
import library from './tasks/library-brief.txt?raw';
import meeting from './tasks/meeting.txt?raw';
import payment from './tasks/payment.txt?raw';
import returns from './tasks/returns-brief.txt?raw';
import subscription from './tasks/subscription.txt?raw';

export type Link = { label: string; page: string };

export type Part = {
  heading?: string;
  text: string;
};

export type Task = {
  id: string;
  number?: number;
  title: string;
  summary: string;
  parts: Part[];
  solution: Link;
  otherVersions?: Link[];
};

const exercise = (
  number: number,
  id: string,
  title: string,
  summary: string,
  text: string,
): Task => ({
  id,
  number,
  title,
  summary,
  parts: [{ text }],
  solution: { label: 'Open solution', page: id },
});

export const exercises: Task[] = [
  exercise(1, 'meeting', 'Manage an AI meeting assistant', 'Correct a wrong action item and share only what is allowed.', meeting),
  exercise(2, 'coworking', 'Book a coworking space', 'Compare three workspaces for a day with two video calls.', coworking),
  exercise(3, 'subscription', 'Cancel a subscription without losing important data', 'Cancel, pause or downgrade with clear consequences.', subscription),
  exercise(4, 'expenses', 'Organize and resolve team expenses', 'Review expenses and catch a duplicate receipt.', expenses),
  exercise(5, 'access', 'Manage project access and permissions', 'Give a contractor temporary access and handle an unknown invite.', access),
  exercise(6, 'delivery', 'Reschedule a delayed delivery', 'Rearrange an order when one item is late.', delivery),
  exercise(7, 'calendar', 'Resolve conflicting calendar invitations', 'Decide between overlapping meetings.', calendar),
  exercise(8, 'payment', 'Handle a failed payment', 'Recover a subscription payment across different user roles.', payment),
  exercise(9, 'flight', 'Find and replace a flight', 'Change only the return flight and see the total cost.', flight),
  { ...exercise(10, 'learning', 'Create a personalized learning plan', 'Plan three linked courses in four weeks and adjust when life gets in the way.', learning), otherVersions: [{ label: 'First version', page: 'learning-first' }] },
  exercise(11, 'budget', 'Manage a shared household budget', 'See spending together, fix a wrong category and settle approvals and disputes.', budget),
  exercise(12, 'appointments', 'Coordinate appointments across providers', 'Book three linked appointments in order and control who sees the results.', appointments),
  exercise(13, 'budget-coach', 'Teach budgeting and saving', 'Build a first budget and savings goal in two minutes, learning as you go.', budgetCoach),
  exercise(14, 'agent-builder', 'Build an AI agent without code', 'Create, test and share a customer-service agent in two minutes.', agentBuilder),
];

export const earlier: Task[] = [
  {
    id: 'booking',
    title: 'Book a fitness class',
    summary: 'Find a class after work and book it.',
    parts: [{ text: booking }],
    solution: { label: 'Open solution', page: 'booking' },
  },
  {
    id: 'library',
    title: 'City Library reservations',
    summary: 'See which books to collect first and how.',
    parts: [{ text: library }],
    solution: { label: 'Open solution', page: 'library' },
  },
  {
    id: 'dinner',
    title: 'Split a dinner bill',
    summary: 'Work out what each person owes, including the tip.',
    parts: [{ text: dinner }],
    solution: { label: 'Open solution', page: 'dinner' },
  },
  {
    id: 'returns',
    title: 'Return an online order',
    summary: 'Return one item in three steps.',
    parts: [{ text: returns }],
    solution: { label: 'Open solution', page: 'returns' },
  },
];

// Oldest first. Both lists above are written in the order the pieces were added,
// and the earlier practice pieces came before exercise 1.
export const allTasks = [...earlier, ...exercises];
