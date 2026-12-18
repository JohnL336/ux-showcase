// How each task is shown in the portfolio: its topic and its picture.
import { allTasks } from './taskList';
import type { Task } from './taskList';

export const BASE = import.meta.env.BASE_URL;

export const TOPICS = ['Work', 'Money', 'Everyday & travel', 'Health & learning'];

const topicOf: Record<string, string> = {
  meeting: 'Work',
  coworking: 'Work',
  access: 'Work',
  calendar: 'Work',
  'agent-builder': 'Work',
  subscription: 'Money',
  expenses: 'Money',
  payment: 'Money',
  budget: 'Money',
  'budget-coach': 'Money',
  dinner: 'Money',
  delivery: 'Everyday & travel',
  flight: 'Everyday & travel',
  library: 'Everyday & travel',
  returns: 'Everyday & travel',
  learning: 'Health & learning',
  appointments: 'Health & learning',
  booking: 'Health & learning',
};

// A new task without a topic still appears under "All work".
export const topic = (task: Task) => topicOf[task.id] ?? 'Other';

// The pieces that already have a third version (V3). All the others are greyed out on the start page
// and their prototype links do not open yet. Add an id here when its V3 is done.
const readyIds = new Set(['coworking', 'library', 'dinner', 'returns', 'booking']);
export const isReady = (task: Task) => readyIds.has(task.id);

// The list shown on the site: only the finished pieces, in order.
export const readyTasks = allTasks.filter(isReady);
// Finished pieces open their third version (V3).
export const v3Url = (task: Task) => `${import.meta.env.BASE_URL}pages/${task.solution.page}-v3/`;

// Every piece is numbered by its place in the list, oldest first.
export const label = (task: Task) => `No. ${String(allTasks.indexOf(task) + 1).padStart(2, '0')}`;

export const briefUrl = (task: Task) => `${BASE}?task=${task.id}`;
// Links open the second version (V2). Every page with a topic above has one, except those listed here;
// others open as they are.
const singleVersion = new Set(['budget-coach', 'agent-builder']);
export const prototypeUrl = (page: string) =>
  `${BASE}pages/${page in topicOf && !singleVersion.has(page) ? `${page}-v2` : page}/`;
// Pictures are made with scripts/update-previews.ps1.
export const previewUrl = (task: Task) => `${BASE}previews/${task.solution.page}.jpg`;
