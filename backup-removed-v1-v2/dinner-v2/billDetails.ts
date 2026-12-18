// The facts that tell one saved bill from another.
export interface BillDetails {
  name: string;
  date: string; // as the date field gives it: "2026-12-04"
  paidBy: string;
}

// For example "Dinner at Olive Corner, 4 December 2026".
export function billLine({ name, date }: BillDetails): string {
  const day = date
    ? new Date(`${date}T00:00:00`).toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' })
    : 'no date';
  return `${name.trim() || 'Unnamed bill'}, ${day}`;
}
