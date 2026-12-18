// All the data for this booking prototype lives in this file.
// EVERYTHING HERE IS INVENTED FOR PRACTICE.

export const studio = {
  name: 'Northside Studio',
  location: 'Riverside',
  address: '12 Mill Lane',
};

export const member = {
  name: 'Jamie',
  status: 'Member',
  email: 'jamie@example.com',
};

export const schedule = {
  date: 'Thursday 10 December',
  year: '2026',
  timeFilter: 'After work: from 5 p.m.',
  membershipNote: 'Both classes are included in your membership.',
};

export const pilates = {
  name: 'Pilates',
  startTime: '6:00 p.m.',
  endTime: '6:50 p.m.',
  timeRange: '6:00 – 6:50 p.m.', // the no-break spaces stop a line break at the dash
  duration: '50 min',
  level: 'All levels',
  instructor: 'Priya',
  room: 'Studio 1',
  peopleOnWaitlist: 3,
};

export const yoga = {
  name: 'Yoga',
  startTime: '6:30 p.m.',
  endTime: '7:30 p.m.',
  timeRange: '6:30 – 7:30 p.m.', // the no-break spaces stop a line break at the dash
  duration: '60 min',
  level: 'All levels',
  instructor: 'Sam',
  room: 'Studio 2',
  spotsLeft: 2,
  cost: '$0, included in your membership',
  cancelling: 'Free until 4:30 p.m. on Thursday. After that, the class counts as used.',
  cancelShort: 'Free cancellation until 4:30 p.m. on Thursday.',
  bring: 'Water. Mats are provided.',
  about: 'A calm flow with stretching and breathing. Suitable for beginners.',
  arrive: 'By 6:20 p.m., 10 minutes before class.',
  bookingNumber: 'NS-3917',
};

// Details shown both in the booking panel and on the confirmation screen.
export const yogaWhen = `${schedule.date}, ${yoga.timeRange}`;
export const yogaWhereRest = `, ${studio.location}, ${studio.address}`; // follows the room name
export const yogaInstructor = `${yoga.instructor} · ${yoga.level}`;
