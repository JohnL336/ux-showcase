import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Card from '@mui/material/Card';
import Snackbar from '@mui/material/Snackbar';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import AppShell from './AppShell';
import ChangedDialog from './ChangedDialog';
import ConfigurePage from './ConfigurePage';
import ConfirmationPage from './ConfirmationPage';
import SearchPage from './SearchPage';
import { CALL_LENGTHS, CALL_STARTS, DATE, VENUE, buildPlan, lengthLabel, nextTaken, time } from './data';
import type { Plan, PlanId, Taken } from './data';

// The web address of each frame.
// The site may live in a sub-folder online (GitHub Pages), so addresses start from BASE.
const SEARCH = import.meta.env.BASE_URL + 'pages/coworking/';
const CONFIGURE = SEARCH + '?step=configure';
const CONFIRMED = SEARCH + '?step=confirmed';

const here = () => window.location.pathname + window.location.search;

function App() {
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

  return (
    <AppShell step={screen} title={titles[screen]} onHome={() => go(SEARCH)} onPrototype={prototype}>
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
          <Card component="section" aria-label="Your search" sx={{ mb: 3, display: 'flex', flexDirection: { xs: 'column', md: 'row' } }}>
            <Box sx={{ bgcolor: 'primary.main', color: 'primary.contrastText', p: 2.5, display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 4, rowGap: 1 }}>
              {CALL_STARTS.map((start, i) => (
                <Box key={start} sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                  <Typography component="span" sx={{ fontSize: 30, fontWeight: 700, lineHeight: 1.2 }}>
                    {time(start)}
                  </Typography>
                  <Typography component="span" variant="caption" sx={{ lineHeight: 1.3 }}>
                    Video call {i + 1}
                    <br />
                    Quiet needed
                  </Typography>
                </Box>
              ))}
            </Box>
            <Box sx={{ flex: 1, p: 2.5, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
              <Box>
                <Typography variant="h3" component="p">
                  {DATE}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                  {VENUE}
                </Typography>
              </Box>
              <Box sx={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: 1 }}>
                <Typography variant="body2" id="length-label">
                  Each call lasts (assumed)
                </Typography>
                <ToggleButtonGroup size="small" exclusive aria-labelledby="length-label" value={length} onChange={(_, value: number | null) => value && setLength(value)}>
                  {CALL_LENGTHS.map((m) => (
                    <ToggleButton key={m} value={m}>
                      {lengthLabel(m)}
                    </ToggleButton>
                  ))}
                </ToggleButtonGroup>
              </Box>
            </Box>
          </Card>

          {screen === 0 ? (
            <SearchPage length={length} taken={taken} onPlan={plan} />
          ) : (
            <ConfigurePage
              planId={planId}
              length={length}
              taken={taken}
              simulate={simulate}
              onSimulate={setSimulate}
              onChoose={setPlanId}
              onBack={() => go(SEARCH)}
              onConfirm={confirm}
            />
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
