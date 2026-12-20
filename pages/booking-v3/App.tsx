import { useEffect, useState } from 'react';
import FitnessCenterIcon from '@mui/icons-material/FitnessCenter';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import ButtonBase from '@mui/material/ButtonBase';
import Divider from '@mui/material/Divider';
import Snackbar from '@mui/material/Snackbar';
import Step from '@mui/material/Step';
import StepButton from '@mui/material/StepButton';
import Stepper from '@mui/material/Stepper';
import Typography from '@mui/material/Typography';
import LayoutGridSwitch from '../_v2/LayoutGridSwitch';
import useScreenName from '../_v2/useScreenName';
import { dividerOnPage } from './bookingTheme';
import { member, studio } from './classData';
import ConfirmationScreen from './ConfirmationScreen';
import ReviewScreen from './ReviewScreen';
import ScheduleScreen from './ScheduleScreen';
import WaitlistDialog from './WaitlistDialog';

// The web address of each frame.
const BASE = import.meta.env.BASE_URL + 'pages/booking-v3/';
const REVIEW = BASE + '?step=review';
const CONFIRMED = BASE + '?step=confirmed';

const here = () => window.location.pathname + window.location.search;
const stepOf = (path: string) => new URLSearchParams(path.split('?')[1]).get('step');

const steps = ['Choose a class', 'Review', 'Confirmed'];
const titles = ['Classes', 'Review your booking', 'Booking confirmed'];

function App() {
  const [path, setPath] = useState(here);
  const [onWaitlist, setOnWaitlist] = useState(false);
  const [waitlistOpen, setWaitlistOpen] = useState(false);
  const [booked, setBooked] = useState(false);
  // Step 2 opens only once "Book" has been pressed.
  const [started, setStarted] = useState(() => stepOf(here()) === 'review');
  const [notice, setNotice] = useState('');

  const step = stepOf(path);
  // Opening a later frame by its address works too, so each frame can be shown on its own.
  const screen = step === 'confirmed' ? 2 : step === 'review' ? 1 : 0;
  useScreenName(titles[screen], studio.name);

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

  // The second step opens once a class has been picked; the third once it is booked.
  const reachable = [true, started, booked];
  const targets = [BASE, REVIEW, CONFIRMED];
  const gutter = { maxWidth: 1200, mx: 'auto', width: '100%', px: { xs: 2, md: 6 } };

  return (
    <Box sx={{ minHeight: 'calc(100vh - 36px)', display: 'flex', flexDirection: 'column' }}>
      <Box component="header" sx={{ bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider' }}>
        <Box sx={{ ...gutter, display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: { xs: 'wrap', sm: 'nowrap' }, columnGap: 3, rowGap: 1.5, py: 1.5 }}>
          <ButtonBase onClick={() => go(BASE)} sx={{ gap: 1, color: 'primary.main', borderRadius: 1, '&.Mui-focusVisible': { outline: '2px solid' } }}>
            <FitnessCenterIcon />
            <Typography variant="h6" component="span">
              {studio.name}
            </Typography>
          </ButtonBase>
          <Stepper activeStep={screen === 2 ? 3 : screen} aria-label="Booking steps" sx={(theme) => ({
              flex: { xs: '1 1 100%', sm: 1 },
              order: { xs: 3, sm: 0 },
              maxWidth: { sm: 460 },
              pb: { xs: 0.5, sm: 0 },
              // On a phone the labels sit under their circles, lined up on the left.
              [theme.breakpoints.down('sm')]: {
                alignItems: 'flex-start',
                '& .MuiStepLabel-root': { flexDirection: 'column', alignItems: 'flex-start', gap: 0.5 },
                '& .MuiStepLabel-iconContainer': { pr: 0 },
                '& .MuiStepLabel-labelContainer': { textAlign: 'left' },
                // Keeps the joining line level with the middle of the 24px circles.
                '& .MuiStepConnector-root': { alignSelf: 'flex-start', mt: '12px' },
              },
            })}>
            {steps.map((label, i) => (
              <Step key={label} disabled={!reachable[i]}>
                <StepButton disabled={!reachable[i]} onClick={() => go(targets[i])} aria-current={i === screen ? 'step' : undefined}>
                  {label}
                </StepButton>
              </Step>
            ))}
          </Stepper>
          <Avatar alt={`Signed in as ${member.name}`} sx={{ bgcolor: 'primary.main' }}>
            {member.name.charAt(0)}
          </Avatar>
        </Box>
      </Box>

      <Box component="main" data-grid-sm="3" sx={{ ...gutter, flex: 1, py: { xs: 4, md: 6 } }}>
        {screen === 2 ? (
          <ConfirmationScreen onBack={() => go(BASE)} onNotice={setNotice} />
        ) : screen === 1 ? (
          <ReviewScreen
            onBack={() => go(BASE)}
            onConfirm={() => {
              setBooked(true);
              go(CONFIRMED);
            }}
          />
        ) : (
          <ScheduleScreen
            onWaitlist={onWaitlist}
            yogaBooked={booked}
            onJoinWaitlist={() => setWaitlistOpen(true)}
            onLeaveWaitlist={() => setOnWaitlist(false)}
            onBookYoga={() => { setStarted(true); go(REVIEW); }}
          />
        )}
      </Box>

      {/* Prototype notes always sit at the very bottom. */}
      <Box component="footer" sx={{ ...gutter, pb: 4 }}>
        <Divider sx={{ mb: 2, borderColor: dividerOnPage }} />
        <LayoutGridSwitch />
        <Typography variant="caption" component="p">
          Prototype with invented sample data. Email, calendar, directions and cancelling do not work. Signed in as {member.name} · {member.status}.
        </Typography>
      </Box>

      <WaitlistDialog
        open={waitlistOpen}
        onClose={() => setWaitlistOpen(false)}
        onJoin={() => {
          setOnWaitlist(true);
          setWaitlistOpen(false);
        }}
      />
      <Snackbar open={notice !== ''} message={notice} autoHideDuration={4000} onClose={(_, reason) => reason !== 'clickaway' && setNotice('')} />
    </Box>
  );
}

export default App;
