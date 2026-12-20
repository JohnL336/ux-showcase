import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import LayoutGridSwitch from '../_v2/LayoutGridSwitch';
import useScreenName from '../_v2/useScreenName';
import AppShell from './AppShell';
import { ASSUMPTIONS, ENDS, PROJECT, START_MEMBERS, UNKNOWN } from './data';
import type { Change, InviteStatus, Member, Role } from './data';
import { START_FORM } from './form';
import InvitePage from './InvitePage';
import { gutter } from './layout';
import OverviewPage from './OverviewPage';
import ReviewPage from './ReviewPage';
import RolesPage from './RolesPage';

// The site may live in a sub-folder online (GitHub Pages), so addresses start from BASE.
const HOME = import.meta.env.BASE_URL + 'pages/access-v3/';
const here = () => window.location.search;

// key makes each new review start with an empty name box.
type Pending = { key: number; change: Change; before: Member[]; done: boolean };

const FIRST_LOG = [`${UNKNOWN.invitedBy} invited ${UNKNOWN.email} to the workspace · 6 December, 23:14`];
const TITLES = { overview: 'Members and access', invite: 'Invite contractor', roles: 'Role permissions', review: 'Review changes' };

function App() {
  const [address, setAddress] = useState(here);
  // Everything below is forgotten when the page is reloaded.
  const [members, setMembers] = useState(START_MEMBERS);
  const [status, setStatus] = useState<InviteStatus>('pending');
  const [asked, setAsked] = useState(false);
  const [search, setSearchText] = useState('');
  const [form, setForm] = useState(START_FORM);
  const [pending, setPending] = useState<Pending | null>(null);
  const [log, setLog] = useState(FIRST_LOG);

  const step = new URLSearchParams(address).get('step');
  // The review page needs a change to show; without one, show the members.
  const screen = step === 'invite' ? 'invite' : step === 'roles' ? 'roles' : step === 'review' && pending ? 'review' : 'overview';
  const current = screen === 'invite' || (screen === 'review' && pending?.change.kind === 'invite') ? 1 : screen === 'roles' ? 2 : 0;
  useScreenName(screen === 'review' && pending?.done ? 'Confirmation' : TITLES[screen], PROJECT);

  // Follow the browser's Back and Forward buttons.
  useEffect(() => {
    const follow = () => setAddress(here());
    window.addEventListener('popstate', follow);
    return () => window.removeEventListener('popstate', follow);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen, pending?.done]);

  function go(query: string) {
    window.history.pushState(null, '', HOME + query);
    setAddress(query);
  }

  const record = (line: string) => setLog((old) => [`${line} · today`, ...old]);

  function review(change: Change) {
    setPending({ key: (pending?.key ?? 0) + 1, change, before: members, done: false });
    go('?step=review');
  }

  function confirm() {
    if (!pending || pending.done) return;
    const { change } = pending;
    if (change.kind === 'invite') {
      setMembers([...members, change.member]);
      record(`Chris invited ${change.member.name} to this project until ${change.member.expires}`);
      setForm({ ...START_FORM, name: '', email: '' });
    } else {
      const name = members.find((m) => m.id === change.id)!.name;
      if (change.kind === 'role') {
        setMembers(members.map((m) => (m.id === change.id ? { ...m, role: change.role } : m)));
        record(`Chris changed ${name}’s role to ${change.role}`);
      } else {
        setMembers(members.filter((m) => m.id !== change.id));
        record(`Chris removed ${name} from this project`);
      }
    }
    setPending({ ...pending, done: true });
  }

  function reviewInvite() {
    const email = form.email.trim().toLowerCase();
    review({
      kind: 'invite',
      member: {
        id: email,
        name: form.name.trim(),
        email,
        role: form.role,
        removed: form.removed,
        external: true,
        pending: true,
        expires: ENDS.find((e) => e.id === form.ends)!.when,
        handover: form.handover,
      },
    });
  }

  function startOver() {
    setMembers(START_MEMBERS);
    setStatus('pending');
    setAsked(false);
    setSearchText('');
    setForm(START_FORM);
    setPending(null);
    setLog(FIRST_LOG);
    go('');
  }

  return (
    <Box sx={{ minHeight: 'calc(100vh - 36px)', display: 'flex', flexDirection: 'column' }}>
      <AppShell current={current} onSelect={(i) => go(['', '?step=invite', '?step=roles'][i])} onHome={() => go('')}>
        {screen === 'overview' && (
          <OverviewPage
            members={members}
            search={search}
            onSearch={setSearchText}
            status={status}
            asked={asked}
            log={log}
            onStatus={(next) => {
              setStatus(next);
              record(next === 'revoked' ? `Chris revoked the invitation to ${UNKNOWN.email}` : `Chris marked the invitation to ${UNKNOWN.email} as accepted`);
            }}
            onAsk={() => {
              setAsked(true);
              record(`Chris asked Morgan about the invitation to ${UNKNOWN.email}`);
            }}
            onInvite={() => go('?step=invite')}
            onRole={(id: string, role: Role) => {
              if (members.find((m) => m.id === id)!.role !== role) review({ kind: 'role', id, role });
            }}
            onRemove={(id) => review({ kind: 'remove', id })}
          />
        )}
        {screen === 'invite' && <InvitePage form={form} taken={members.map((m) => m.email)} onForm={setForm} onReview={reviewInvite} />}
        {screen === 'roles' && <RolesPage />}
        {screen === 'review' && pending && (
          <ReviewPage
            key={pending.key}
            change={pending.change}
            members={pending.before}
            status={status}
            done={pending.done}
            onConfirm={confirm}
            onBack={() => go(pending.change.kind === 'invite' ? '?step=invite' : '')}
            onMembers={() => go('')}
          />
        )}
      </AppShell>

      {/* The prototype controls and notes are together, at the bottom. */}
      <Box component="footer" sx={{ ...gutter, pb: 4 }}>
        <Divider sx={{ mb: 2 }} />
        <LayoutGridSwitch />
        <Typography variant="subtitle2" component="h2" gutterBottom>
          Prototype controls and notes
        </Typography>
        <Button variant="outlined" onClick={startOver} sx={{ mb: 1, minHeight: 40 }}>
          Start over
        </Button>
        <Box component="ul" sx={{ pl: 2.5, my: 0.5 }}>
          {ASSUMPTIONS.map((a) => (
            <Typography key={a} component="li" variant="caption">
              {a}
            </Typography>
          ))}
        </Box>
      </Box>
    </Box>
  );
}

export default App;
