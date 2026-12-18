import { useEffect, useState } from 'react';
import useScreenName from '../_v2/useScreenName';
import Box from '@mui/material/Box';
import FormControlLabel from '@mui/material/FormControlLabel';
import Snackbar from '@mui/material/Snackbar';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import type { PaletteMode } from '@mui/material/styles';
import AppShell from './AppShell';
import ChangedDialog from './ChangedDialog';
import ConfigurePage from './ConfigurePage';
import ConfirmationPage from './ConfirmationPage';
import SearchPage from './SearchPage';
import { CALL_STARTS, DATE, VENUE, buildPlan, nextTaken, time } from './data';
import type { Plan, PlanId, Taken } from './data';

// The web address of each frame.
// The site may live in a sub-folder online (GitHub Pages), so addresses start from BASE.
const SEARCH = import.meta.env.BASE_URL + 'pages/coworking-v2/';
const CONFIGURE = SEARCH + '?step=configure';
const CONFIRMED = SEARCH + '?step=confirmed';

const here = () => window.location.pathname + window.location.search;

type Props = { mode: PaletteMode; onMode: (mode: PaletteMode) => void };

function App({ mode, onMode }: Props) {
  const [path, setPath] = useState(here);
  // Everything below is forgotten when the page is reloaded.
  const [length, setLength] = useState(60);
  const [planId, setPlanId] = useState<PlanId>('booth');
  const [taken, setTaken] = useState<Taken[]>([]);
  const [simulate, setSimulate] = useState(false);
  const [failed, setFailed] = useState<Plan | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [booked, setBooked] = useState<Plan | null>(null);
  const [notice, setNotice] = useState('');

  const step = new URLSearchParams(path.split('?')[1]).get('step');
  // "confirmed" without a booking (for example after a reload) goes back to the set-up page.
  const screen = step === 'confirmed' && booked ? 2 : step === 'configure' || step === 'confirmed' ? 1 : 0;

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

  function plan(id: PlanId) {
    setPlanId(id);
    go(CONFIGURE);
  }

  // Availability is checked at the moment of confirming.
  function confirm() {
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

  const titles = ['Find a workspace', 'Set up your booking', 'Booking confirmed'];
  // Tell keyboard and screen-reader users which screen this is.
  useScreenName(titles[screen], 'Coworking');

  // The prototype controls sit with the other prototype notes, at the bottom.
  const footer = (
    <Box sx={{ mt: 1, display: 'flex', flexWrap: 'wrap', columnGap: 3 }}>
      <FormControlLabel
        control={<Switch checked={mode === 'dark'} onChange={(e) => onMode(e.target.checked ? 'dark' : 'light')} />}
        label="Prototype control: dark theme"
        slotProps={{ typography: { variant: 'caption' } }}
      />
      {screen === 1 && (
        <FormControlLabel
          control={<Switch checked={simulate} onChange={(e) => setSimulate(e.target.checked)} />}
          label="Prototype control: someone else books first"
          slotProps={{ typography: { variant: 'caption' } }}
        />
      )}
    </Box>
  );

  return (
    <AppShell step={screen} title={titles[screen]} onHome={() => go(SEARCH)} footer={footer}>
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
      ) : (
        <>
          {/* What you are searching for, in one quiet row. */}
          <Box component="section" aria-label="Your search" sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-end', justifyContent: 'space-between', gap: 3, mb: 5 }}>
            <Box>
              <Typography variant="h6" component="p">
                {DATE}
              </Typography>
              <Typography>
                {VENUE} · Video calls at {CALL_STARTS.map(time).join(' and ')}, quiet needed
              </Typography>
            </Box>
          </Box>

          {screen === 0 ? (
            <SearchPage length={length} taken={taken} onLength={setLength} onPlan={plan} />
          ) : (
            <ConfigurePage planId={planId} length={length} taken={taken} onChoose={setPlanId} onBack={() => go(SEARCH)} onConfirm={confirm} />
          )}
        </>
      )}

      <ChangedDialog
        open={dialogOpen}
        previous={failed}
        taken={taken}
        length={length}
        onClose={() => setDialogOpen(false)}
        onChoose={(id) => {
          setPlanId(id);
          setDialogOpen(false);
        }}
      />

      <Snackbar open={notice !== ''} message={notice} autoHideDuration={5000} onClose={(_, reason) => reason !== 'clickaway' && setNotice('')} />
    </AppShell>
  );
}

export default App;
