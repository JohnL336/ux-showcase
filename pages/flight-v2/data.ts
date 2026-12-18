// The facts of the exercise, and the details that had to be invented.

// Given by the scenario.
export const AIRLINE = 'EuroFly';
export const TICKET = 'Standard';
export const BAG = '1 checked bag';
export const CHANGE_FEE = 35;

// Invented for the prototype.
export const PASSENGER = 'Emma';
export const REFERENCE = 'EF7K2M';
export const CARD = 'Visa ending 4821';

export type Flight = {
  number: string; // invented
  date: string;
  from: string;
  fromCode: string;
  to: string;
  toCode: string;
  departs: string; // given by the scenario (local time)
  arrives: string; // invented (local time)
  duration: string; // invented
};

const outboundRoute = { from: 'Lisbon', fromCode: 'LIS', to: 'Berlin', toCode: 'BER' };
const returnRoute = { from: 'Berlin', fromCode: 'BER', to: 'Lisbon', toCode: 'LIS' };

export const OUTBOUND: Flight = {
  ...outboundRoute, number: 'EF 1204', date: 'Fri, 12 March 2027', departs: '09:30', arrives: '14:00', duration: '3h 30m',
};

export const CURRENT_RETURN: Flight = {
  ...returnRoute, number: 'EF 1209', date: 'Thu, 18 March 2027', departs: '18:45', arrives: '21:20', duration: '3h 35m',
};

export type OptionId = 'morning' | 'evening';

// "difference" is the new fare minus the old one, in dollars.
export type Option = Flight & { id: OptionId; name: string; difference: number };

const newDay = { ...returnRoute, date: 'Wed, 17 March 2027', duration: '3h 35m' };

export const OPTIONS: Option[] = [
  { ...newDay, id: 'morning', name: 'Morning flight', difference: 25, number: 'EF 1203', departs: '11:20', arrives: '13:55' },
  { ...newDay, id: 'evening', name: 'Evening flight', difference: -10, number: 'EF 1211', departs: '20:10', arrives: '22:45' },
];

export const totalFor = (option: Option) => CHANGE_FEE + option.difference;

export const usd = (amount: number) => `$${amount}`;
export const signedUsd = (amount: number) => `${amount < 0 ? '−' : '+'}$${Math.abs(amount)}`;
