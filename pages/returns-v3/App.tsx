import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Step from '@mui/material/Step';
import StepButton from '@mui/material/StepButton';
import Stepper from '@mui/material/Stepper';
import Typography from '@mui/material/Typography';
import LayoutGridSwitch from '../_v2/LayoutGridSwitch';
import useScreenName from '../_v2/useScreenName';
import DropOffPage from './DropOffPage';
import OrderPage from './OrderPage';
import SetupPage from './SetupPage';

// The web address of each page. The site may live in a sub-folder online, so addresses start from BASE.
const ORDER = import.meta.env.BASE_URL + 'pages/returns-v3/';
const SETUP = ORDER + '?step=return';
const CONFIRMATION = ORDER + '?step=confirmation';

const steps = ['Your order', 'Set up return', 'Drop off'];
const titles = ['Your order', 'Set up your return', 'Return created'];

const INVENTED_NOTE = 'All items, prices and the order are invented.';
const JACKET_NOTE = 'Only the jacket can be returned in this prototype.';
const CONFIRMATION_NOTES = ['The email is simulated: nothing is really sent.', 'The QR code is a sample and cannot be scanned.'];

function App() {
  const [path, setPath] = useState(window.location.pathname + window.location.search);
  // The reason of the return that was created, or null if none was. It is forgotten when the page is reloaded.
  const [createdReason, setCreatedReason] = useState<string | null>(null);

  // Step 2 opens only once "Return items" has been pressed.
  const [started, setStarted] = useState(path === SETUP);

  // The confirmation is only shown after a return was created. Anything else unknown shows the order.
  let screen = 0;
  if (path === SETUP) screen = 1;
  if (path === CONFIRMATION && createdReason !== null) screen = 2;
  useScreenName(titles[screen], 'Everyday Store');

  const notes = [INVENTED_NOTE, ...(screen === 1 ? [JACKET_NOTE] : []), ...(screen === 2 ? CONFIRMATION_NOTES : [])];

  useEffect(() => {
    const follow = () => setPath(window.location.pathname + window.location.search);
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

  const targets = [ORDER, SETUP, CONFIRMATION];
  const reachable = [true, started, createdReason !== null];
  const gutter = { maxWidth: 1200, mx: 'auto', width: '100%', px: { xs: 2, md: 6 } };

  return (
    <Box sx={{ minHeight: 'calc(100vh - 36px)', display: 'flex', flexDirection: 'column' }}>
      <Box component="header">
        <Box sx={{ bgcolor: 'primary.main', color: 'primary.contrastText' }}>
          <Box sx={{ ...gutter, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 1, py: 2 }}>
            <Typography variant="h6" component="p">
              Everyday Store
            </Typography>
            <Typography>Signed in as Taylor</Typography>
          </Box>
        </Box>
        {/* A clickable stepper: steps already done can be opened again. */}
        <Box sx={{ bgcolor: 'background.paper', borderBottom: 1, borderColor: 'divider' }}>
          <Box sx={{ ...gutter, py: 1.5 }}>
            <Stepper
              activeStep={screen}
              aria-label="Return steps"
              sx={(theme) => ({
                maxWidth: 560,
                '& .MuiStepIcon-root': { color: 'text.disabled' },
                '& .MuiStepIcon-root.Mui-active, & .MuiStepIcon-root.Mui-completed': { color: 'secondary.main' },
                '& .MuiStepIcon-text': { fill: '#ffffff' },
                // On a phone the labels sit under their circles, lined up on the left.
                [theme.breakpoints.down('sm')]: {
                  alignItems: 'flex-start',
                  '& .MuiStepLabel-root': { flexDirection: 'column', alignItems: 'flex-start', gap: 0.5 },
                  '& .MuiStepLabel-iconContainer': { pr: 0 },
                  '& .MuiStepLabel-labelContainer': { textAlign: 'left' },
                  // Keeps the joining line level with the middle of the 24px circles.
                  '& .MuiStepConnector-root': { alignSelf: 'flex-start', mt: '12px' },
                },
              })}
            >
              {steps.map((label, i) => (
                <Step key={label} disabled={!reachable[i]} completed={i < screen || (i === 2 && createdReason !== null && screen === 2)}>
                  <StepButton disabled={!reachable[i]} onClick={() => go(targets[i])} aria-current={i === screen ? 'step' : undefined}>
                    {label}
                  </StepButton>
                </Step>
              ))}
            </Stepper>
          </Box>
        </Box>
      </Box>

      <Box component="main" data-grid-sm="3" sx={{ ...gutter, flex: 1, py: { xs: 4, md: 6 } }}>
        {screen === 0 && <OrderPage onReturn={() => { setStarted(true); go(SETUP); }} />}
        {screen === 1 && (
          <SetupPage
            onBack={() => go(ORDER)}
            onCreate={(reason) => {
              setCreatedReason(reason);
              go(CONFIRMATION);
            }}
          />
        )}
        {screen === 2 && createdReason !== null && <DropOffPage reason={createdReason} onBack={() => go(ORDER)} />}
      </Box>

      <Box component="footer" sx={{ ...gutter, pb: 4 }}>
        <Divider sx={{ mb: 2 }} />
        <LayoutGridSwitch />
        <Typography variant="subtitle2" component="h2">
          Prototype notes
        </Typography>
        <Box component="ul" sx={{ pl: 2.5, my: 0.5 }}>
          {notes.map((n) => (
            <Typography key={n} component="li" variant="caption">
              {n}
            </Typography>
          ))}
        </Box>
      </Box>
    </Box>
  );
}

export default App;
