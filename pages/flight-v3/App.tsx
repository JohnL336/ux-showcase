import LayoutGridSwitch from '../_v2/LayoutGridSwitch';
import { useEffect, useState } from 'react';
import useScreenName from '../_v2/useScreenName';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import AppShell from './AppShell';
import BookingPage from './BookingPage';
import ChoosePage from './ChoosePage';
import { AIRLINE, CURRENT_RETURN, OPTIONS, totalFor, usd, type OptionId } from './data';
import { gutter } from './layout';
import ReviewPage from './ReviewPage';

// The web address of each frame.
// The site may live in a sub-folder online (GitHub Pages), so addresses start from BASE.
const HOME = import.meta.env.BASE_URL + 'pages/flight-v3/';
const here = () => window.location.search;

function App() {
  const [search, setSearch] = useState(here);
  // Everything below is forgotten when the page is reloaded.
  const [changedId, setChangedId] = useState<OptionId | null>(null);
  const [unavailable, setUnavailable] = useState<OptionId[]>([]);
  const [soldOut, setSoldOut] = useState<OptionId | null>(null); // opens the "no longer available" message
  const [simulate, setSimulate] = useState(false);
  // A step in the top bar opens only once its button has been pressed.
  const [started, setStarted] = useState(() => new URLSearchParams(here()).has('step'));
  const [reviewing, setReviewing] = useState<OptionId | null>(() => (new URLSearchParams(here()).get('flight') as OptionId | null));

  const params = new URLSearchParams(search);
  const step = params.get('step');
  const picked = OPTIONS.find((o) => o.id === params.get('flight'));
  const changedTo = OPTIONS.find((o) => o.id === changedId) ?? null;

  // Only one change can be made, and a sold-out flight cannot be reviewed again.
  // (The review screen stays behind the message while the message is open.)
  const canReview = picked && (!unavailable.includes(picked.id) || soldOut === picked.id);
  const view = changedTo
    ? step === 'review' && picked?.id === changedTo.id ? 'review' : 'booking'
    : step === 'review' && canReview ? 'review'
      : step === 'choose' || step === 'review' ? 'choose'
        : 'booking';
  // Tell keyboard and screen-reader users which screen this is.
  useScreenName(view === 'review' ? (changedTo ? 'Flight changed' : 'Review change') : view === 'choose' ? 'Choose a flight' : 'Your booking', AIRLINE);

  // Follow the browser's Back and Forward buttons.
  useEffect(() => {
    const follow = () => {
      setSearch(here());
      setSoldOut(null);
    };
    window.addEventListener('popstate', follow);
    return () => window.removeEventListener('popstate', follow);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view, changedId]);

  function go(query: string) {
    window.history.pushState(null, '', HOME + query);
    setSearch(query);
    setSoldOut(null);
  }

  function review(id: OptionId) {
    setReviewing(id);
    go(`?step=review&flight=${id}`);
  }

  function confirm(id: OptionId) {
    if (simulate) {
      // The booking is left exactly as it was: nothing is saved or charged.
      setUnavailable([...unavailable, id]);
      setSoldOut(id);
      setSimulate(false);
    } else {
      // Same screen, now showing the confirmed state.
      setChangedId(id);
    }
  }

  function startOver() {
    setChangedId(null);
    setUnavailable([]);
    setSimulate(false);
    setStarted(false);
    setReviewing(null);
    go('');
  }

  const lost = OPTIONS.find((o) => o.id === soldOut);
  const remaining = OPTIONS.find((o) => !unavailable.includes(o.id));
  const current = { booking: 0, choose: 1, review: 2 }[view];
  const canGoBack = changedId ?? (reviewing && !unavailable.includes(reviewing) ? reviewing : null);

  return (
    <Box sx={{ minHeight: 'calc(100vh - 36px)', display: 'flex', flexDirection: 'column' }}>
      <AppShell
        activeStep={changedTo && view === 'review' ? 3 : current}
        current={current}
        reachable={[true, started && !changedTo, canGoBack !== null]}
        onStep={(i) => go(['', '?step=choose', `?step=review&flight=${canGoBack}`][i])}
        onHome={() => go('')}
      >
        {view === 'booking' && (
          <BookingPage
            changedTo={changedTo}
            onChange={() => {
              setStarted(true);
              go('?step=choose');
            }}
          />
        )}
        {view === 'choose' && <ChoosePage key={unavailable.length} unavailable={unavailable} onPick={review} onBack={() => go('')} />}
        {view === 'review' && picked && (
          <ReviewPage key={picked.id} option={picked} done={!!changedTo} onBooking={() => go('')} onConfirm={() => confirm(picked.id)} onCancel={() => go('')} />
        )}
      </AppShell>

      {/* The prototype controls and notes are together, at the bottom. */}
      <Box component="footer" sx={{ ...gutter, pb: 4 }}>
        <Divider sx={{ mb: 2 }} />
        <LayoutGridSwitch />
        <Typography variant="subtitle2" component="h2" gutterBottom>
          Prototype controls and notes
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', columnGap: 3, rowGap: 2, mb: 2 }}>
          <FormControlLabel control={<Switch checked={simulate} onChange={(e) => setSimulate(e.target.checked)} />} label="Fare sells out when I press Confirm" />
          <Button variant="outlined" onClick={startOver}>
            Start over
          </Button>
        </Box>
        <Typography variant="caption" component="p">
          Flight numbers, arrival times, booking reference and payment card are invented. Times are local. No real booking or payment is made. Reloading the page starts over.
        </Typography>
      </Box>

      {/* The message is removed the moment it is answered, so it never lingers over the next flight. */}
      {lost && (
        <Dialog open onClose={() => go('?step=choose')} aria-labelledby="sold-out-title" fullWidth maxWidth="xs">
          <DialogTitle id="sold-out-title">{remaining ? `The ${lost.departs} fare is no longer available` : 'No 17 March flight is available now'}</DialogTitle>
          <DialogContent>
            <Typography sx={{ mb: 2 }}>
              You weren’t charged and still fly back on 18 March at {CURRENT_RETURN.departs}.
            </Typography>
            <Typography variant="body2">
              {remaining ? `Still available: 17 March at ${remaining.departs}, ${usd(totalFor(remaining))} in total.` : 'Both new options are gone. You do not need to do anything to keep your current flight.'}
            </Typography>
          </DialogContent>
          <DialogActions disableSpacing sx={{ flexDirection: 'column', alignItems: 'stretch', px: 3, pb: 3, gap: 1 }}>
            {remaining && (
              <Button variant="contained" size="large" onClick={() => review(remaining.id)}>
                Review {remaining.departs} flight
              </Button>
            )}
            <Button variant={remaining ? 'text' : 'contained'} size="large" onClick={() => go('')}>
              Keep my current flight
            </Button>
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
}

export default App;
