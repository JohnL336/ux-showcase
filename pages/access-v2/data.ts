// All the facts, rules and made-up details of this prototype live in this file.

export const AGENCY = 'Northlight Studio';
export const PROJECT = 'Harbour rebrand';

export type Role = 'Admin' | 'Editor' | 'Viewer';
export const ROLES: Role[] = ['Admin', 'Editor', 'Viewer'];

export const ROLE_HINT: Record<Role, string> = {
  Admin: 'Full control, including people and money',
  Editor: 'Works on tasks, sees budgets, invites people',
  Viewer: 'Reads and comments only',
};

export type PermId =
  | 'view' | 'comment' | 'edit' | 'upload' | 'delete'
  | 'seeMoney' | 'editMoney'
  | 'invite' | 'members' | 'settings';

export type Permission = {
  id: PermId;
  group: 'Tasks and files' | 'Financial information' | 'People and settings';
  label: string;
  description: string;
  roles: Role[];
  // External people can never have this, whatever their role.
  neverExternal?: boolean;
};

export const PERMISSIONS: Permission[] = [
  { id: 'view', group: 'Tasks and files', label: 'View tasks and files', description: 'Open the project and read what is in it.', roles: ['Admin', 'Editor', 'Viewer'] },
  { id: 'comment', group: 'Tasks and files', label: 'Comment', description: 'Reply on tasks and files.', roles: ['Admin', 'Editor', 'Viewer'] },
  { id: 'edit', group: 'Tasks and files', label: 'Create and edit tasks', description: 'Add tasks, change them, mark them done.', roles: ['Admin', 'Editor'] },
  { id: 'upload', group: 'Tasks and files', label: 'Upload files', description: 'Add designs and documents.', roles: ['Admin', 'Editor'] },
  { id: 'delete', group: 'Tasks and files', label: 'Delete tasks and files', description: 'Remove work for everyone.', roles: ['Admin'] },
  { id: 'seeMoney', group: 'Financial information', label: 'View budgets, rates and invoices', description: 'The Budget tab and money fields on tasks.', roles: ['Admin', 'Editor'] },
  { id: 'editMoney', group: 'Financial information', label: 'Change budgets and invoices', description: 'Set rates, approve and send invoices.', roles: ['Admin'], neverExternal: true },
  { id: 'invite', group: 'People and settings', label: 'Invite people', description: 'Bring new people into the project.', roles: ['Admin', 'Editor'], neverExternal: true },
  { id: 'members', group: 'People and settings', label: 'Manage roles and remove people', description: 'Including other admins.', roles: ['Admin'], neverExternal: true },
  { id: 'settings', group: 'People and settings', label: 'Change project settings', description: 'Rename, archive or delete the project.', roles: ['Admin'], neverExternal: true },
];

export type Member = {
  id: string;
  name: string;
  email: string;
  role: Role;
  external?: boolean;
  pending?: boolean; // invited, not accepted yet
  removed?: PermId[]; // switched off for this person only
  expires?: string;
  handover?: string;
};

export const ME = 'chris';

export const START_MEMBERS: Member[] = [
  { id: 'chris', name: 'Chris', email: 'chris@northlight.example', role: 'Admin' },
  { id: 'morgan', name: 'Morgan', email: 'morgan@northlight.example', role: 'Admin' },
  { id: 'alex', name: 'Alex', email: 'alex@northlight.example', role: 'Editor' },
  { id: 'taylor', name: 'Taylor', email: 'taylor@northlight.example', role: 'Editor' },
  { id: 'jamie', name: 'Jamie', email: 'jamie@northlight.example', role: 'Viewer' },
  { id: 'sam', name: 'Sam', email: 'sam@northlight.example', role: 'Viewer' },
];

export const ENDS = [
  { id: '1w', label: '1 week', when: 'Monday 14 December 2026 at 18:00 GMT', reminder: 'Friday 11 December' },
  { id: '2w', label: '2 weeks', when: 'Monday 21 December 2026 at 18:00 GMT', reminder: 'Friday 18 December' },
  { id: '30d', label: '30 days', when: 'Wednesday 6 January 2027 at 18:00 GMT', reminder: 'Monday 4 January' },
] as const;

export const HANDOVER = ['Alex', 'Taylor', 'Chris', 'Nobody (leave unassigned)'];

export const UNKNOWN = {
  email: 'kv.studio.ops@mailbox.example',
  invitedBy: 'Morgan',
  sent: 'Sunday 6 December 2026 at 23:14 GMT',
  linkEnds: 'Sunday 13 December 2026 at 23:14 GMT',
  invitedAs: 'Workspace member with Editor access',
  reach: [
    { name: PROJECT, detail: 'Open to the workspace. Tasks, files and budget.' },
    { name: 'Fern & Co website', detail: 'Open to the workspace. Tasks, files and budget.' },
    { name: 'Lumen campaign', detail: 'Open to the workspace. Tasks, files and budget.' },
    { name: 'People directory', detail: 'Names and email addresses of everyone at the agency.' },
  ],
  noReach: 'Private projects (Payroll and contracts) and workspace billing.',
};

// In narrow cards, a long address should wrap just before the @.
export const wrapAtSign = (text: string) => text.replace('@', '​@');

export type InviteStatus = 'pending' | 'expected' | 'revoked';

export const ASSUMPTIONS = [
  'There are three roles. What each one can do is shown under “What each role can do”.',
  'One person’s access can only be narrowed below their role, never widened. To give more, change the role.',
  'External people can never be admins, invite others, manage people or change money.',
  'An admin can change or remove another admin, after typing their name. The other admin is told, and it is logged.',
  'Nobody can change or remove themselves, so the project always keeps at least one admin.',
  'When access expires, the person’s work and comments stay. Their open tasks move to the person you pick.',
  'This is a demo: no email is sent, and reloading the page starts again.',
];

export const can = (m: { role: Role; external?: boolean; removed?: PermId[] }, p: Permission) =>
  p.roles.includes(m.role) && !(m.external && p.neverExternal) && !m.removed?.includes(p.id);

// A change waiting on the review page.
export type Change =
  | { kind: 'invite'; member: Member }
  | { kind: 'role'; id: string; role: Role }
  | { kind: 'remove'; id: string };

export const GROUPS = [...new Set(PERMISSIONS.map((p) => p.group))];
