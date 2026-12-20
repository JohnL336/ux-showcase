import { useEffect, useState } from 'react';
import useScreenName from '../_v2/useScreenName';
import Box from '@mui/material/Box';
import FormControlLabel from '@mui/material/FormControlLabel';
import Snackbar from '@mui/material/Snackbar';
import Switch from '@mui/material/Switch';
import AppShell from './AppShell';
import ChangedDialog from './ChangedDialog';
import ConfigurePage from './ConfigurePage';
import ConfirmationPage from './ConfirmationPage';
import SearchPage from './SearchPage';
import { buildPlan, nextTaken, planOf, planSpaces } from './data';
import type { Plan, PlanId, SpaceId, Taken } from './data';

// The web address of each frame.
// The site may live in a sub-folder online (GitHub Pages), so addresses start from BASE.
const SEARCH = import.meta.env.BASE_URL + 'pages/coworking-v3/';
const CONFIGURE = SEARCH + '?step=configure';
const CONFIRMED = SEARCH + '?step=confirmed';

const here = () => window.location.pathname + window.location.search;
const stepOf = (path: string) => new URLSearchParams(path.split('?')[1]).get('step');

function App() {
  const [path, setPath] = useState(here);
  // Everything below is forgotten when the page is reloaded.
  const [length, setLength] = useState(60);
  // Opening a later frame by its address starts with the private booth chosen, so the frame has something to show.
  const [picked, setPicked] = useState<SpaceId[]>(() => (stepOf(here()) ? ['booth'] : []));
  const [taken, setTaken] = useState<Taken[]>([]);
  const [simulate, setSimulate] = useState(false);
  const [failed, setFailed] = useState<Plan | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [booked, setBooked] = useState<Plan | null>(null);
  const [notice, setNotice] = useState('');
  // Step 2 opens only once "Continue" has been pressed.
  const [started, setStarted] = useState(() => stepOf(here()) !== null);

  const step = stepOf(path);
  const planId = planOf(picked);
  // "confirmed" without a booking (for example after a reload) goes back to the set-up page.
  const screen = step === 'confirmed' && booked ? 2 : (step === 'configure' || step === 'confirmed') && planId ? 1 : 0;

  // Follow the browser's Back and Forward buttons.
  useEffect(() => {
    const follow = () => setPath(here());
    window.addEventListener('popstate', follow);
    return () => window.removeEventListener('popstate', follow);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [screen]);

  function go(next: string) {
    window.history.pushState(null, '', next);
    setPath(next);
  }

  const prototype = (what: string) => setNotice(`${what}: not part of this prototype.`);

  const toggle = (id: SpaceId) => setPicked((now) => (now.includes(id) ? now.filter((x) => x !== id) : [...now, id]));
  const choose = (id: PlanId) => setPicked(planSpaces[id]);

  // Availability is checked at the moment of confirming.
  function confirm() {
    if (!planId) return;
    const choice = buildPlan(planId, length, taken);
    if (simulate) {
      setTaken([...taken, nextTaken(choice)]);
      setFailed(choice);
      setDialogOpen(true);
      setSimulate(false);
      return;
    }
    setBooked(choice);
    go(CONFIRMED);
  }

  const titles = ['Find a workspace', 'Review your booking', 'Booking confirmed'];
  // Tell keyboard and screen-reader users which screen this is.
  useScreenName(titles[screen], 'Coworking');

  // The prototype controls sit with the other prototype notes, at the bottom.
  const footer = screen === 1 && (
    <Box sx={{ mt: 1 }}>
      <FormControlLabel
        control={<Switch checked={simulate} onChange={(e) => setSimulate(e.target.checked)} />}
        label="Prototype control: someone else books first"
        slotProps={{ typography: { variant: 'caption' } }}
      />
    </Box>
  );

  return (
    <AppShell
      step={screen}
      title={titles[screen]}
      onHome={() => go(SEARCH)}
      footer={footer}
      reachable={[true, started && planId !== null, booked !== null]}
      onStep={(i) => go([SEARCH, CONFIGURE, CONFIRMED][i])}
    >
      {screen === 2 && booked ? (
        <ConfirmationPage
          plan={booked}
          onCalendar={() => prototype('Adding to your calendar')}
          onHome={() => go(SEARCH)}
          onCancel={() => {
            setBooked(null);
            setNotice('Booking cancelled (prototype only).');
            go(SEARCH);
          }}
        />
      ) : screen === 1 && planId ? (
        <ConfigurePage planId={planId} length={length} taken={taken} onChoose={choose} onBack={() => go(SEARCH)} onConfirm={confirm} />
      ) : (
        <SearchPage length={length} taken={taken} picked={picked} onLength={setLength} onToggle={toggle} onUse={choose} onContinue={() => { setStarted(true); go(CONFIGURE); }} />
      )}

      <ChangedDialog
        open={dialogOpen}
        previous={failed}
        taken={taken}
        length={length}
        onClose={() => setDialogOpen(false)}
        onChoose={(id) => {
          choose(id);
          setDialogOpen(false);
        }}
      />

      <Snackbar open={notice !== ''} message={notice} autoHideDuration={5000} onClose={(_, reason) => reason !== 'clickaway' && setNotice('')} />
    </AppShell>
  );
}

export default App;
