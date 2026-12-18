import LayoutGridSwitch from '../_v2/LayoutGridSwitch';
import { useEffect, useState } from 'react';
import useScreenName from '../_v2/useScreenName';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import TopField from '../_v2/TopField';
import BillingPage, { type Payment } from './BillingPage';
import { COMPANY, MOMENTS, PEOPLE, type Moment, type Role } from './data';
import DonePage from './DonePage';
import PayPage from './PayPage';
import ProjectPage from './ProjectPage';

// The web address of each frame.
// The site may live in a sub-folder online (GitHub Pages), so addresses start from BASE.
const HOME = import.meta.env.BASE_URL + 'pages/payment-v2/';
const here = () => window.location.search;

function App() {
  const [search, setSearch] = useState(here);
  // Everything below is forgotten when the page is reloaded.
  const [role, setRole] = useState<Role>('admin');
  const [moment, setMoment] = useState<Moment>('grace');
  const [payment, setPayment] = useState<Payment | null>(null);
  const [notified, setNotified] = useState(false);
  const [run, setRun] = useState(0);

  const step = new URLSearchParams(search).get('step');
  const employee = role === 'employee';
  // An employee never reaches the billing screens, whatever the web address says.
  const view = employee ? 'project' : step === 'pay' && !payment ? 'pay' : step === 'done' && payment ? 'done' : 'billing';
  const person = PEOPLE[role];
  // Tell keyboard and screen-reader users which screen this is.
  useScreenName({ billing: 'Billing', pay: 'Pay now', done: 'Payment complete', project: 'Project' }[view], COMPANY);

  // Follow the browser's Back and Forward buttons.
  useEffect(() => {
    const follow = () => setSearch(here());
    window.addEventListener('popstate', follow);
    return () => window.removeEventListener('popstate', follow);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  function go(query: string) {
    window.history.pushState(null, '', HOME + query);
    setSearch(query);
  }

  function switchRole(next: Role) {
    setRole(next);
    go('');
  }

  function startOver() {
    setRole('admin');
    setMoment('grace');
    setPayment(null);
    setNotified(false);
    setRun(run + 1);
    go('');
  }

  const gutter = { maxWidth: 1200, mx: 'auto', width: '100%', px: { xs: 2, md: 6 } };

  return (
    <Box sx={{ minHeight: 'calc(100vh - 36px)', display: 'flex', flexDirection: 'column' }}>
      <Box component="header" sx={{ bgcolor: 'primary.main', color: 'primary.contrastText' }}>
        <Box sx={{ ...gutter, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, py: 2 }}>
          <Box>
            <Typography variant="h5" component="p">
              Hello, {person.first}
            </Typography>
            <Typography variant="h6">
              {person.title} · {COMPANY}
            </Typography>
          </Box>
          <Avatar sx={{ bgcolor: 'secondary.main' }}>{person.first[0]}</Avatar>
        </Box>
      </Box>

      <Box component="main" sx={{ ...gutter, flex: 1, py: { xs: 4, md: 6 } }}>
        {/* "key" clears a screen's own memory when you press Start over or switch role. */}
        {view === 'project' ? (
          <ProjectPage key={`${run}-${moment}`} moment={moment} paid={!!payment} notified={notified} onNotify={() => setNotified(true)} />
        ) : view === 'pay' ? (
          <PayPage
            key={`${run}-${role}-${moment}`}
            moment={moment}
            onPaid={() => {
              setPayment({ by: role, at: moment });
              go('?step=done');
            }}
            onBack={() => go('')}
          />
        ) : view === 'done' && payment ? (
          <DonePage payment={payment} onBilling={() => go('')} onEmployee={() => switchRole('employee')} />
        ) : (
          <BillingPage key={`${run}-${role}`} role={role} moment={moment} payment={payment} onPay={() => go('?step=pay')} />
        )}
      </Box>

      {/* The prototype controls and notes are together, at the bottom. */}
      <Box component="footer" sx={{ ...gutter, pb: 4 }}>
        <Divider sx={{ mb: 2 }} />
        <LayoutGridSwitch />
        <Typography variant="subtitle1" component="h2" gutterBottom>
          Prototype controls and notes
        </Typography>
        <Grid container columns={12} spacing={2} sx={{ mb: 2 }}>
          <Grid size={{ xs: 12, sm: 5, md: 4 }}>
            <TopField size="small" select label="View as" value={role} onChange={(e) => switchRole(e.target.value as Role)}>
              {(Object.keys(PEOPLE) as Role[]).map((r) => (
                <MenuItem key={r} value={r}>
                  {PEOPLE[r].title === 'Designer' ? 'Employee' : PEOPLE[r].title} · {PEOPLE[r].first}
                </MenuItem>
              ))}
            </TopField>
          </Grid>
          <Grid size={{ xs: 12, sm: 5, md: 4 }}>
            <TopField size="small" select label="Date and time" value={moment} onChange={(e) => setMoment(e.target.value as Moment)}>
              {(Object.keys(MOMENTS) as Moment[]).map((m) => (
                <MenuItem key={m} value={m}>
                  {MOMENTS[m].label}
                </MenuItem>
              ))}
            </TopField>
          </Grid>
          <Grid size={{ xs: 12, sm: 2 }} sx={{ display: 'flex', alignItems: 'flex-end' }}>
            <Button color="secondary" variant="outlined" onClick={startOver}>
              Start over
            </Button>
          </Grid>
        </Grid>
        <Typography variant="body2" component="p">
          Names and dates are invented. The payment failed on 4 December at 09:00 CET, there is no automatic retry, and the monthly billing date stays on the 4th. Nothing is really charged, sent, stored or downloaded. Reloading the page starts over.
        </Typography>
      </Box>
    </Box>
  );
}

export default App;
