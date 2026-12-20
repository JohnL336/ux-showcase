import { useState } from 'react';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Chip from '@mui/material/Chip';
import TopField from '../_v2/TopField';
import Typography from '@mui/material/Typography';
import { ENDS, PERMISSIONS, PROJECT, UNKNOWN, can, wrapAtSign } from './data';
import type { Change, InviteStatus, Member, Permission } from './data';
import TwoColumns from './TwoColumns';

type Props = {
  change: Change;
  members: Member[]; // as they were before this change
  status: InviteStatus;
  done: boolean;
  onConfirm: () => void;
  onBack: () => void;
  onMembers: () => void;
};

// With `allowed` set, each line gets a checkmark or a cross. Without it, a plain bullet.
function Points({ title, items, allowed }: { title: string; items: string[]; allowed?: boolean }) {
  const Mark = allowed ? CheckIcon : CloseIcon;
  const marked = allowed !== undefined;
  return (
    <Box component="section">
      <Typography variant="h6" component="h2" gutterBottom>
        {title}
      </Typography>
      <Box component="ul" sx={marked ? { listStyle: 'none', m: 0, p: 0, display: 'flex', flexDirection: 'column', gap: 1 } : { pl: 2.5, my: 0 }}>
        {items.map((i) =>
          marked ? (
            <Box component="li" key={i} sx={{ display: 'flex', gap: 1 }}>
              <Mark aria-hidden fontSize="small" color={allowed ? 'success' : 'error'} sx={{ mt: '2px' }} />
              <Typography>{i}</Typography>
            </Box>
          ) : (
            <Typography key={i} component="li" variant="body2" sx={{ color: 'text.secondary' }}>
              {i}
            </Typography>
          ),
        )}
      </Box>
    </Box>
  );
}
const labels = (list: Permission[]) => list.map((p) => p.label);
const aRole = (role: string) => (role === 'Viewer' ? `a ${role}` : `an ${role}`);

// Everything the page says about one change.
function describe(change: Change, members: Member[], status: InviteStatus) {
  if (change.kind === 'invite') {
    const m = change.member;
    const end = ENDS.find((e) => e.when === m.expires)!;
    return {
      person: m,
      title: `Invite ${m.name} to ${PROJECT}`,
      doneTitle: `Invitation sent to ${m.name}`,
      button: 'Send invitation',
      lists: [
        { title: `${m.name} can`, allowed: true, items: labels(PERMISSIONS.filter((p) => can(m, p))) },
        { title: `${m.name} cannot`, allowed: false, items: labels(PERMISSIONS.filter((p) => !can(m, p))) },
      ],
      facts: [
        `${m.email}, external, ${m.role} role. This project only.`,
        `Access ends automatically on ${end.when}, even if ${m.name} is signed in then.`,
        `The date counts from today, not from when ${m.name} accepts.`,
        `You get a reminder on ${end.reminder}. Access never renews by itself.`,
        `Work and comments stay. Open tasks go to: ${m.handover}.`,
      ],
      typed: false,
    };
  }

  const m = members.find((x) => x.id === change.id)!;
  const otherAdmins = members.filter((x) => x.id !== m.id && x.role === 'Admin').map((x) => x.name);
  const next = change.kind === 'role' ? { ...m, role: change.role } : null;
  const gains = labels(PERMISSIONS.filter((p) => next && !can(m, p) && can(next, p)));
  const loses = labels(PERMISSIONS.filter((p) => can(m, p) && !(next && can(next, p))));
  const touchesAdmin = m.role === 'Admin' || next?.role === 'Admin';
  const facts: string[] = [];

  if (touchesAdmin) {
    const after = next?.role === 'Admin' ? [...otherAdmins, m.name] : otherAdmins;
    facts.push(`Admins after this change: ${after.join(', ')}.`);
    if (after.length === 1) facts.push('There will be only one admin. Consider naming a second one so the project is covered.');
  }
  // Easy to miss: sensitive things the person can still do after losing admin.
  const keeps = PERMISSIONS.filter((p) => (p.id === 'invite' || p.id === 'seeMoney') && next && can(m, p) && can(next, p));
  if (m.role === 'Admin' && keeps.length) facts.push(`${m.name} keeps: ${labels(keeps).join(' and ').toLowerCase()}.`);
  if (next?.role === 'Admin') facts.push(`${m.name} will be able to invite, change and remove people, including other admins.`);
  if (next && m.removed?.length) facts.push(`Permissions switched off for ${m.name} stay off. A role change never turns them back on.`);
  if (next && m.expires) facts.push(`The end date does not change: ${m.expires}.`);
  if (!next) facts.push(m.pending ? 'The invitation link stops working.' : `${m.name} loses access immediately. Work and comments stay. Open tasks become unassigned.`);
  if (m.name === UNKNOWN.invitedBy && status !== 'revoked')
    facts.push(`This does not cancel the pending invitation ${m.name} sent to ${UNKNOWN.email}. Revoke it separately.`);
  facts.push(`${m.name} is told about the change, and it is recorded in the activity log.`);
  facts.push(
    next
      ? `Applies to ${PROJECT} only, straight away. The role can be changed back.`
      : `Applies to ${PROJECT} only. To undo it you must invite ${m.name} again.`,
  );

  return {
    person: m,
    title: next ? `Change ${m.name} from ${m.role} to ${next.role}` : `Remove ${m.name} from ${PROJECT}`,
    doneTitle: next ? `${m.name} is now ${aRole(next.role)}` : `${m.name} was removed`,
    button: next ? 'Change role' : `Remove ${m.name}`,
    lists: [
      { title: `${m.name} gains`, allowed: true, items: gains },
      { title: `${m.name} loses`, allowed: false, items: loses },
    ],
    facts,
    // Changes to who is in charge ask for the name to be typed.
    typed: touchesAdmin,
  };
}

// Check the consequences, then confirm. The same page then shows the result.
function ReviewPage({ change, members, status, done, onConfirm, onBack, onMembers }: Props) {
  const [typedName, setTypedName] = useState('');
  const d = describe(change, members, status);
  // An empty list, such as nothing lost, is left out.
  const lists = d.lists.filter((l) => l.items.length > 0);
  const blocked = d.typed && typedName.trim().toLowerCase() !== d.person.name.toLowerCase();
  const removing = change.kind === 'remove';

  const side = (
    <Box component="section" aria-label="Who this is about">
      <Typography variant="h6" component="h2" gutterBottom>
        {d.person.name}
      </Typography>
      <Typography variant="body2" sx={{ overflowWrap: 'anywhere', mb: 1 }}>
        {wrapAtSign(d.person.email)}
      </Typography>
      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 2 }}>
        <Chip size="small" color="primary" label={d.person.role} />
        {d.person.external && <Chip size="small" color="secondary" label="External" />}
      </Box>
      <Typography variant="body2">Project: {PROJECT}</Typography>
    </Box>
  );

  return (
    <TwoColumns side={side}>
      <Box>
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 1 }}>
          {done && <CheckIcon color="success" fontSize="large" />}
          <Typography variant="h4" component="h1">
            {done ? d.doneTitle : d.title}
          </Typography>
        </Box>
        <Typography>
          {!done
            ? 'Nothing has changed yet.'
            : change.kind === 'invite'
              ? `${d.person.name} shows as “Not accepted yet” until the invitation is opened.`
              : 'Saved and recorded in the activity log.'}
        </Typography>
      </Box>

      <Grid container spacing={{ xs: 2, md: 4 }}>
        {lists.map((l) => (
          <Grid key={l.title} size={{ xs: 12, sm: 12 / lists.length }}>
            <Points {...l} />
          </Grid>
        ))}
      </Grid>

      <Divider />
      <Points title="What this means" items={d.facts} />

      {!done && d.typed && (
        <Box>
          <Typography sx={{ mb: 2 }}>
            This affects who is in charge. Type <b>{d.person.name}</b> to confirm.
          </Typography>
          <TopField label="Name" value={typedName} onChange={(e) => setTypedName(e.target.value)} />
        </Box>
      )}

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {done ? (
          <Button variant="contained" size="large" fullWidth onClick={onMembers}>
            Back to members
          </Button>
        ) : (
          <>
            <Button variant={removing ? 'text' : 'contained'} color={removing ? 'error' : 'primary'} size="large" fullWidth disabled={blocked} onClick={onConfirm}>
              {d.button}
            </Button>
            <Button fullWidth onClick={onBack}>
              {change.kind === 'invite' ? 'Back to edit' : 'Cancel'}
            </Button>
          </>
        )}
      </Box>
    </TwoColumns>
  );
}

export default ReviewPage;
