import LayoutGridSwitch from '../_v2/LayoutGridSwitch';
import { useEffect, useState } from 'react';
import useScreenName from '../_v2/useScreenName';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import AppShell from './AppShell';
import { gutter } from './layout';
import BillingPage, { type Payment } from './BillingPage';
import { COMPANY, PEOPLE, type Moment, type Role, type TestCardId } from './data';
import DonePage from './DonePage';
import PayPage from './PayPage';
import ProjectPage from './ProjectPage';

// The web address of each frame.
// The site may live in a sub-folder online (GitHub Pages), so addresses start from BASE.
const HOME = import.meta.env.BASE_URL + 'pages/payment-v3/';
const here = () => window.location.search;

const ROLE_NAMES: Record<Role, string> = { admin: 'Admin', finance: 'Finance', owner: 'Owner', employee: 'Employee' };

function App() {
  const [search, setSearch] = useState(here);
  // Everything below is forgotten when the page is reloaded.
  const [role, setRole] = useState<Role>('admin');
  const [moment, setMoment] = useState<Moment>('grace');
  const [payment, setPayment] = useState<Payment | null>(null);
  const [notified, setNotified] = useState(false);
  const [run, setRun] = useState(0);
  const [card, setCard] = useState<TestCardId>('declined');
  // Step 2 opens only once "Update payment method" has been pressed.
  const [started, setStarted] = useState(() => new URLSearchParams(here()).get('step') === 'pay');

  const step = new URLSearchParams(search).get('step');
  const employee = role === 'employee';
  // An employee never reaches the billing screens, whatever the web address says.
  const view = employee ? 'project' : step === 'pay' && !payment ? 'pay' : step === 'done' && payment ? 'done' : 'billing';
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
    setStarted(false);
    go('');
  }

  function startOver() {
    setRole('admin');
    setMoment('grace');
    setPayment(null);
    setStarted(false);
    setNotified(false);
    setRun(run + 1);
    setCard('declined');
    go('');
  }

  return (
    <Box sx={{ minHeight: 'calc(100vh - 36px)', display: 'flex', flexDirection: 'column' }}>
      <AppShell
        step={view === 'project' ? undefined : { billing: 0, pay: 1, done: 2 }[view]}
        reachable={[true, started && !payment, !!payment]}
        onStep={(i) => go(['', '?step=pay', '?step=done'][i])}
        onHome={() => go('')}
        person={PEOPLE[role]}
      >
        {/* "key" clears a screen's own memory when you press Start over or switch role. */}
        {view === 'project' ? (
          <ProjectPage key={`${run}-${moment}`} moment={moment} paid={!!payment} notified={notified} onNotify={() => setNotified(true)} />
        ) : view === 'pay' ? (
          <PayPage
            key={`${run}-${role}-${moment}`}
            moment={moment}
            card={card}
            onCard={setCard}
            onPaid={() => {
              setPayment({ by: role, at: moment });
              go('?step=done');
            }}
            onBack={() => go('')}
          />
        ) : view === 'done' && payment ? (
          <DonePage payment={payment} onBilling={() => go('')} onEmployee={() => switchRole('employee')} />
        ) : (
          <BillingPage key={`${run}-${role}`} role={role} moment={moment} payment={payment} onPay={() => { setStarted(true); go('?step=pay'); }} />
        )}
      </AppShell>

      {/* The prototype controls and notes are together, at the bottom. */}
      <Box component="footer" sx={{ ...gutter, pb: 4 }}>
        <Divider sx={{ mb: 2 }} />
        <LayoutGridSwitch />
        <Typography variant="subtitle1" component="h2" gutterBottom>
          Prototype controls and notes
        </Typography>
        {/* The switches and the button share the height of the role buttons and sit on the same line. */}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', columnGap: 3, rowGap: 2, mb: 2, '& .MuiToggleButtonGroup-root, & > .MuiFormControlLabel-root, & > .MuiButton-root': { height: 40 } }}>
          <Box sx={{ width: { xs: '100%', sm: 'auto' } }}>
            <Typography variant="body2" id="view-as" sx={{ mb: 0.5 }}>
              View as
            </Typography>
            <ToggleButtonGroup exclusive size="small" color="secondary" aria-labelledby="view-as" value={role} onChange={(_, next: Role | null) => next && switchRole(next)} sx={{ display: 'flex', '& .MuiToggleButton-root': { flex: { xs: 1, sm: 'none' }, px: { xs: 0.5, sm: 2 }, textTransform: 'none', color: 'text.primary', borderColor: 'secondary.main' }, '& .MuiToggleButton-root:not(:first-of-type)': { borderLeftColor: 'transparent' }, '& .MuiToggleButton-root.Mui-selected, & .MuiToggleButton-root.Mui-selected:hover': { bgcolor: 'secondary.main', color: 'secondary.contrastText' } }}>
              {(Object.keys(PEOPLE) as Role[]).map((r) => (
                <ToggleButton key={r} value={r}>
                  {ROLE_NAMES[r]}
                </ToggleButton>
              ))}
            </ToggleButtonGroup>
          </Box>
          <FormControlLabel control={<Switch checked={moment === 'after'} onChange={(e) => setMoment(e.target.checked ? 'after' : 'grace')} />} label="After the deadline (Fri 11 Dec)" />
          {view === 'pay' && <FormControlLabel control={<Switch checked={card === 'works'} onChange={(e) => setCard(e.target.checked ? 'works' : 'declined')} />} label="Use the test card that works" />}
          <Button color="secondary" variant="outlined" onClick={startOver}>
            Start over
          </Button>
        </Box>
        <Typography variant="body2" component="p">
          Names and dates are invented. The payment failed on 4 December at 09:00 CET, there is no automatic retry, and the monthly billing date stays on the 4th. Nothing is really charged, sent, stored or downloaded. Reloading the page starts over.
        </Typography>
      </Box>
    </Box>
  );
}

export default App;
