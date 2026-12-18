import LayoutGridSwitch from '../_v2/LayoutGridSwitch';
import { useEffect, useState } from 'react';
import useScreenName from '../_v2/useScreenName';
import FlightTakeoffIcon from '@mui/icons-material/FlightTakeoff';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import Grid from '@mui/material/Grid';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Stepper from '@mui/material/Stepper';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import BookingPage from './BookingPage';
import ChoosePage from './ChoosePage';
import { AIRLINE, CURRENT_RETURN, usd, OPTIONS, PASSENGER, totalFor, type OptionId } from './data';
import ReviewPage from './ReviewPage';
import SidePanel from './SidePanel';

// The web address of each frame.
// The site may live in a sub-folder online (GitHub Pages), so addresses start from BASE.
const HOME = import.meta.env.BASE_URL + 'pages/flight-v2/';
const here = () => window.location.search;

const STEPS = ['Your booking', 'Compare flights', 'Review and confirm'];

function App() {
  const [search, setSearch] = useState(here);
  // Everything below is forgotten when the page is reloaded.
  const [changedId, setChangedId] = useState<OptionId | null>(null);
  const [unavailable, setUnavailable] = useState<OptionId[]>([]);
  const [soldOut, setSoldOut] = useState<OptionId | null>(null); // opens the "no longer available" message
  const [simulate, setSimulate] = useState(false);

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
    go('');
  }

  const lost = OPTIONS.find((o) => o.id === soldOut);
  const remaining = OPTIONS.find((o) => !unavailable.includes(o.id));
  const activeStep = changedTo ? 3 : { booking: 0, choose: 1, review: 2 }[view];
  const gutter = { maxWidth: 1200, mx: 'auto', width: '100%', px: { xs: 2, md: 6 } };

  return (
    <Box sx={{ minHeight: 'calc(100vh - 36px)', display: 'flex', flexDirection: 'column' }}>
      <Box component="header" sx={{ bgcolor: 'primary.main', color: 'primary.contrastText' }}>
        <Box sx={{ ...gutter, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, py: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <FlightTakeoffIcon />
            <Typography variant="h6" component="p">
              {AIRLINE}
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Typography>{PASSENGER}</Typography>
            <Avatar sx={{ bgcolor: 'background.default', color: 'primary.dark' }}>{PASSENGER[0]}</Avatar>
          </Box>
        </Box>
      </Box>

      <Box component="main" sx={{ ...gutter, flex: 1, py: { xs: 4, md: 6 } }}>
        <Stepper activeStep={activeStep} alternativeLabel sx={{ mb: 5 }}>
          {STEPS.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {/* Above both columns, so the white card and the side column start at the same height. */}
        {view === 'choose' && (
          <Button color="secondary" startIcon={<ArrowBackIcon />} onClick={() => go('')} sx={{ mb: 2 }}>
            Back to booking
          </Button>
        )}
        {view === 'review' && picked && !changedTo && (
          <Button color="secondary" startIcon={<ArrowBackIcon />} onClick={() => go('?step=choose')} sx={{ mb: 2 }}>
            Other options
          </Button>
        )}

        <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, md: 4 }}>
          <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }}>
            {view === 'booking' && <BookingPage changedTo={changedTo} onChange={() => go('?step=choose')} />}
            {view === 'choose' && <ChoosePage key={unavailable.length} unavailable={unavailable} onPick={(id) => go(`?step=review&flight=${id}`)} onBack={() => go('')} />}
            {view === 'review' && picked && (
              <ReviewPage key={picked.id} option={picked} done={!!changedTo} onBooking={() => go('')} onConfirm={() => confirm(picked.id)} onCancel={() => go('')} />
            )}
          </Grid>
          <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
            <SidePanel changedTo={changedTo} unavailable={unavailable} showTotals={view !== 'booking'} />
          </Grid>
        </Grid>
      </Box>

      {/* The prototype controls and notes are together, at the bottom. */}
      <Box component="footer" sx={{ ...gutter, pb: 4 }}>
        <Divider sx={{ mb: 2 }} />
        <LayoutGridSwitch />
        <Typography variant="subtitle2" component="h2" gutterBottom>
          Prototype controls and notes
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, mb: 1 }}>
          <FormControlLabel control={<Switch checked={simulate} onChange={(e) => setSimulate(e.target.checked)} />} label="Fare sells out when I press Confirm" />
          <Button color="secondary" variant="outlined" onClick={startOver}>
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
            {!remaining && <Typography sx={{ mb: 2 }}>The {lost.departs} fare has now sold out too, so both new options are gone.</Typography>}
            <Typography sx={{ mb: 2 }}>
              You weren’t charged and still fly back {CURRENT_RETURN.date.replace(/ \d{4}$/, '')} at {CURRENT_RETURN.departs}.
            </Typography>
            {remaining ? (
              <Typography variant="caption" component="p">
                Still available: {remaining.date} at {remaining.departs}, {usd(totalFor(remaining))} in total. You can review it before deciding.
              </Typography>
            ) : (
              <Typography>There is nothing else to choose for 17 March. You do not need to do anything to keep your current flight.</Typography>
            )}
          </DialogContent>
          <DialogActions disableSpacing sx={{ justifyContent: 'flex-start', flexWrap: 'wrap', px: 3, pb: 3, gap: 1 }}>
            {remaining ? (
              <>
                <Button variant="contained" size="large" onClick={() => go(`?step=review&flight=${remaining.id}`)}>
                  Review {remaining.departs} flight
                </Button>
                <Button color="secondary" size="large" onClick={() => go('')}>
                  Keep my current flight
                </Button>
              </>
            ) : (
              <Button variant="contained" size="large" onClick={() => go('')}>
                Keep my 18 March flight
              </Button>
            )}
          </DialogActions>
        </Dialog>
      )}
    </Box>
  );
}

export default App;
