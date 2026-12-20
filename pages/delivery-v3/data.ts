// All the facts, rules and assumptions of the delivery page live in this file.

export const STORE = 'Brightcell Electronics'; // invented store name
export const ORDER = '#BC-48217'; // invented order number
export const HOME_ADDRESS = '14 Linden Row'; // invented street

export type ItemId = 'laptop' | 'mouse' | 'sleeve';
export type Item = { id: ItemId; name: string; price: number; delayed: boolean };

export const ITEMS: Item[] = [
  { id: 'laptop', name: 'Laptop', price: 1299, delayed: true },
  { id: 'mouse', name: 'Wireless mouse', price: 59, delayed: false },
  { id: 'sleeve', name: 'Laptop sleeve', price: 39, delayed: false },
];

export const usd = (n: number) => '$' + n.toLocaleString('en-GB');
export const names = (items: Item[]) => items.map((i) => i.name).join(', ');

// The pickup points are invented examples.
export const POINTS = [
  { id: 'lockers', name: 'Linden Row Parcel Lockers', address: '2 Linden Row' },
  { id: 'kiosk', name: 'Market Square Kiosk', address: '8 Market Square' },
  { id: 'desk', name: 'Station Pickup Desk', address: '1 Station Approach' },
];

// Cities Sophie can send to. The postcodes are examples. "stripes" are the three colours of the flag.
export type City = { name: string; country: string; stripes: [string, string, string]; upright?: boolean; postcodes: string[] };

const FR = { country: 'France', stripes: ['#002395', '#ffffff', '#ed2939'] as City['stripes'], upright: true };
const DE = { country: 'Germany', stripes: ['#000000', '#dd0000', '#ffce00'] as City['stripes'] };
const NL = { country: 'Netherlands', stripes: ['#ae1c28', '#ffffff', '#21468b'] as City['stripes'] };
const IT = { country: 'Italy', stripes: ['#009246', '#ffffff', '#ce2b37'] as City['stripes'], upright: true };
const BE = { country: 'Belgium', stripes: ['#000000', '#fdda24', '#ef3340'] as City['stripes'], upright: true };
const IE = { country: 'Ireland', stripes: ['#169b62', '#ffffff', '#ff883e'] as City['stripes'], upright: true };
const AT = { country: 'Austria', stripes: ['#ed2939', '#ffffff', '#ed2939'] as City['stripes'] };

export const CITIES: City[] = [
  { name: 'Amsterdam', ...NL, postcodes: ['1012 AB', '1017 CE', '1071 DJ'] },
  { name: 'Berlin', ...DE, postcodes: ['10115', '10243', '10999'] },
  { name: 'Brussels', ...BE, postcodes: ['1000', '1050', '1060'] },
  { name: 'Dublin', ...IE, postcodes: ['D01 F5P2', 'D02 X285', 'D08 VF8H'] },
  { name: 'Lyon', ...FR, postcodes: ['69001', '69002', '69007'] },
  { name: 'Milan', ...IT, postcodes: ['20121', '20135', '20144'] },
  { name: 'Munich', ...DE, postcodes: ['80331', '80469', '80799'] },
  { name: 'Paris', ...FR, postcodes: ['75001', '75004', '75011'] },
  { name: 'Rome', ...IT, postcodes: ['00153', '00184', '00192'] },
  { name: 'Vienna', ...AT, postcodes: ['1010', '1040', '1070'] },
];

export type Kind = 'together' | 'split' | 'address';
export type Address = { street: string; postcode: string; city: string };
export type Plan =
  | { kind: 'together' }
  | { kind: 'split'; point: string }
  | { kind: 'address'; address: Address };

// One parcel (or group of parcels) going to one place.
export type Shipment = {
  key: string;
  items: Item[];
  place: 'home' | 'pickup' | 'other';
  where: string;
  when: string;
  // 'bad' = Sophie cannot receive it, 'check' = something is not confirmed, 'ok' = works
  state: 'bad' | 'check' | 'ok';
  note: string;
};

const HOME = `Home, ${HOME_ADDRESS}`;

// Turns a plan into the list of deliveries. A null plan is the store's current plan.
export function shipments(plan: Plan | null, items: Item[]): Shipment[] {
  const laptop = items.filter((i) => i.id === 'laptop');
  const extras = items.filter((i) => i.id !== 'laptop');
  let list: Shipment[];

  if (!plan) {
    list = [
      { key: 'extras', items: extras, place: 'home', where: HOME, when: 'Wed 9 Dec', state: 'bad', note: 'You are away on 9 December.' },
      { key: 'laptop', items: laptop, place: 'home', where: HOME, when: 'Sat 12 Dec', state: 'bad', note: 'Delayed from 9 December. You are away on 12 December too.' },
    ];
  } else if (plan.kind === 'together') {
    list = [{ key: 'all', items, place: 'home', where: HOME, when: 'Mon 14 Dec', state: 'ok', note: 'You are back home.' }];
  } else if (plan.kind === 'split') {
    const point = POINTS.find((p) => p.id === plan.point);
    list = [
      {
        key: 'extras',
        items: extras,
        place: 'pickup',
        where: point ? `${point.name}, ${point.address}` : 'Pickup point (choose one)',
        when: 'From Wed 9 Dec*',
        state: 'check',
        note: 'You are back on 14 December. The store has not said how long the parcel is held.',
      },
      { key: 'laptop', items: laptop, place: 'home', where: HOME, when: 'Mon 14 Dec', state: 'ok', note: 'You are back home.' },
    ];
  } else {
    const { street, postcode, city } = plan.address;
    const typed = [street, postcode, city].map((s) => s.trim()).filter(Boolean).join(', ');
    list = [
      {
        key: 'all',
        items,
        place: 'other',
        where: typed || 'New address (fill it in)',
        when: 'Date not confirmed',
        state: 'check',
        note: 'The store has not said when items reach a new address. Someone must be able to receive them there.',
      },
    ];
  }
  return list.filter((s) => s.items.length > 0);
}

export const ASSUMPTIONS = [
  'Not stated by the store: whether delivering everything together on 14 December costs extra.',
  '* Assumed: accessories sent to a pickup point still arrive on 9 December.',
  'Not stated by the store: how long a pickup point holds parcels.',
  'Not stated by the store: when items arrive at a different address.',
  'Not stated by the store: how and when cancelled items are refunded.',
  'Assumed: a cancelled item can be restored, and delivery can be changed again until items are sent out.',
  'Store, order number, street and pickup point names are invented examples.',
];

// What Sophie has picked but not yet confirmed.
export type Draft = { kind: Kind | ''; point: string; address: Address };
export const EMPTY_DRAFT: Draft = { kind: '', point: '', address: { street: '', postcode: '', city: '' } };
