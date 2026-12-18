import { meeting, personName } from './meetingData';
import type { ActionItem, Question, Status, SummaryPoint } from './meetingData';

export type ShareSettings = {
  name: string;
  email: string;
  includeActions: boolean;
  includeQuestions: boolean;
  includeUnchecked: boolean;
  expiryDays: number;
};

// Everything the consultant receives, and nothing else. The preview and the sent copy are both drawn from this.
// It has no place for a recording, transcript, source quote or edit history, so they cannot slip in.
export type SharedCopy = {
  title: string;
  date: string;
  summary: string[];
  actions: { id: number; task: string; owner: string; due: string; checked: boolean }[] | null;
  questions: { id: number; text: string; checked: boolean }[] | null;
};

export function buildSharedCopy(settings: ShareSettings, summary: SummaryPoint[], items: ActionItem[], questions: Question[]): SharedCopy {
  const allowed = (status: Status) => settings.includeUnchecked || status !== 'ai';
  return {
    title: meeting.title,
    date: meeting.date,
    summary: summary.map((p) => p.text),
    actions: settings.includeActions
      ? items
          .filter((i) => allowed(i.status))
          .map((i) => ({ id: i.id, task: i.task, owner: personName(i.owner), due: i.due, checked: i.status !== 'ai' }))
      : null,
    questions: settings.includeQuestions
      ? questions.filter((q) => allowed(q.status)).map((q) => ({ id: q.id, text: q.text, checked: q.status !== 'ai' }))
      : null,
  };
}
