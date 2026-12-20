import { formatDate, personName } from './meetingData';
import type { ActionItem, SummaryPoint } from './meetingData';

// A summary point is out of date when its action item now has another owner, wording or date.
export function stalePoint(points: SummaryPoint[], items: ActionItem[]) {
  return points.find((p) => {
    const item = items.find((i) => i.id === p.itemId);
    return item !== undefined && (item.owner !== p.owner || item.task !== p.task || item.due !== p.due);
  });
}

export function suggestedText(point: SummaryPoint, items: ActionItem[]) {
  const item = items.find((i) => i.id === point.itemId)!;
  const by = item.due ? ` by ${formatDate(item.due)}` : '';
  // Reworded tasks are quoted, because any wording has to read correctly in the sentence.
  if (item.task !== item.original.task) {
    return `${item.owner ? personName(item.owner) : 'Nobody yet'} is responsible for “${item.task}”${by}.`;
  }
  const who = item.owner ? `${personName(item.owner)} will` : 'Someone still needs to';
  const task = item.task.charAt(0).toLowerCase() + item.task.slice(1);
  return `${who} ${task}${by}.`;
}
