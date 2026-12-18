import { UNKNOWN } from './data';
import type { PermId, Role } from './data';

// What Chris has filled in on the invite page.
export type Form = { name: string; email: string; role: Role; removed: PermId[]; ends: string; handover: string };

// Robin's details are filled in already, with money switched off and two weeks of access.
export const START_FORM: Form = { name: 'Robin', email: 'robin@contractor.example', role: 'Editor', removed: ['seeMoney'], ends: '2w', handover: 'Alex' };

export function emailProblem(email: string, taken: string[]) {
  const value = email.trim().toLowerCase();
  if (!/^\S+@\S+\.\S+$/.test(value)) return 'Enter an email address.';
  if (taken.includes(value)) return 'This person is already on the project.';
  if (value === UNKNOWN.email) return 'This address has an unrecognised invitation. Check that first.';
  return '';
}
