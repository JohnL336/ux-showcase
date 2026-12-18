// Invented practice data.
export type ItemId = 'jacket' | 'sneakers';

export const items: { id: ItemId; name: string; color: string; size: string; price: string }[] = [
  { id: 'jacket', name: 'Jacket', color: 'Navy', size: 'L', price: '$80.00' },
  { id: 'sneakers', name: 'Sneakers', color: 'White', size: '9', price: '$65.00' },
];

// The photos are in the folder public/returns-photos.
export function itemPhoto(id: ItemId) {
  return `${import.meta.env.BASE_URL}returns-photos/${id}.jpg`;
}

export const order = {
  ordered: '28 November 2026',
  delivered: '2 December 2026',
  total: '$145.00',
  returnBy: 'Friday 1 January 2027',
};

export const refund = {
  amount: '$80.00',
  to: 'Card ending 4821',
  when: 'Within 5 working days after we receive the jacket',
};

export const returnNumber = 'RT-1042-01';

export const dropOffPoint = 'Parcel Point, 22 High Street. Monday to Saturday, 8 a.m. to 8 p.m.';

export const reasons = ['Too large', 'Too small', 'Not as described', 'Damaged', 'Changed my mind'];

// For example "Jacket, size L".
export function itemLabel(item: (typeof items)[number]) {
  return `${item.name}, size ${item.size}`;
}
