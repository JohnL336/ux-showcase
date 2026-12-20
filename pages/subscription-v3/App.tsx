import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Snackbar from '@mui/material/Snackbar';
import Typography from '@mui/material/Typography';
import LayoutGridSwitch from '../_v2/LayoutGridSwitch';
import useScreenName from '../_v2/useScreenName';
import AppShell from './AppShell';
import ConfirmationPage from './ConfirmationPage';
import DecisionPage from './DecisionPage';
import OverviewPage from './OverviewPage';
import TwoColumns from './TwoColumns';
import { RENEWAL, assumptions } from './data';
import type { Choice } from './data';
import { gutter } from './layout';

// The web address of each frame.
// The site may live in a sub-folder online (GitHub Pages), so addresses start from BASE.
const HOME = import.meta.env.BASE_URL + 'pages/subscription-v3/';
const here = () => window.location.search;

// The end of the paid period is preselected: it loses the user nothing.
const START: Choice = { action: 'cancel', timing: 'end', months: 1 };

function App() {
  const [search, setSearch] = useState(here);
  // Everything below is forgotten when the page is reloaded.
  const [choice, setChoice] = useState<Choice>(START);
  const [done, setDone] = useState<Choice | null>(null);
  const [downloadRequested, setDownloadRequested] = useState(false);
  const [notice, setNotice] = useState('');

  const step = new URLSearchParams(search).get('step');
  const ended = done?.action === 'cancel' && done.timing === 'now';
  const view = step === 'decide' ? 'decide' : step === 'confirmed' ? 'confirmed' : 'overview';
  const current = { overview: 0, decide: 1, confirmed: 2 }[view];
  // Tell keyboard and screen-reader users which screen this is.
  useScreenName({ overview: 'My plan', decide: 'Pause or cancel', confirmed: 'Next steps' }[view], 'Subscription');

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
    setNotice('');
  }

  const home = () => go('');
  const prototype = (what: string) => setNotice(`${what}: not part of this prototype.`);
  const download = () => setDownloadRequested(true);

  function start() {
    setChoice(START);
    go('?step=decide');
  }

  function undo() {
    const said = done?.action === 'pause' ? 'Pause called off.' : 'Cancellation undone.';
    setDone(null);
    go('');
    setNotice(`${said} Professional renews on ${RENEWAL} as before.`);
  }

  // What a menu item shows when there is nothing for it yet.
  const empty = (title: string, text: string, button: string, action: () => void) => (
    <TwoColumns side={<Typography variant="body2">Nothing is changed or charged by opening this page.</Typography>}>
      <Box>
        <Typography variant="h4" component="h1" gutterBottom>
          {title}
        </Typography>
        <Typography>{text}</Typography>
      </Box>
      <Button variant="contained" size="large" fullWidth onClick={action}>
        {button}
      </Button>
    </TwoColumns>
  );

  return (
    <Box sx={{ minHeight: 'calc(100vh - 36px)', display: 'flex', flexDirection: 'column' }}>
      <AppShell current={current} onSelect={(i) => go(['', '?step=decide', '?step=confirmed'][i])} onHome={home}>
        {view === 'overview' && (
          <OverviewPage done={done} downloadRequested={downloadRequested} onDownload={download} onStart={start} onUndo={undo} onPrototype={prototype} />
        )}
        {view === 'decide' &&
          (ended ? (
            empty('Already cancelled', 'Professional has ended, so there is nothing to pause or cancel.', 'Back to my plan', home)
          ) : (
            <DecisionPage
              choice={choice}
              onChange={setChoice}
              downloadRequested={downloadRequested}
              onDownload={download}
              onBack={home}
              onConfirm={() => {
                setDone(choice);
                go('?step=confirmed');
              }}
            />
          ))}
        {view === 'confirmed' &&
          (done ? (
            <ConfirmationPage choice={done} downloadRequested={downloadRequested} onDownload={download} onUndo={undo} onHome={home} onPrototype={prototype} />
          ) : (
            empty('Nothing has changed yet', 'Your next steps appear here after you pause or cancel.', 'Pause or cancel', start)
          ))}
      </AppShell>

      {/* The prototype controls and notes are together, at the bottom. */}
      <Box component="footer" sx={{ ...gutter, pb: 4 }}>
        <Divider sx={{ mb: 2 }} />
        <LayoutGridSwitch />
        <Typography variant="subtitle2" component="h2" gutterBottom>
          Prototype controls and notes
        </Typography>
        <Box sx={{ mb: 2 }}>
          <Button
            variant="outlined"
            onClick={() => {
              setDone(null);
              setChoice(START);
              setDownloadRequested(false);
              go('');
            }}
          >
            Start over
          </Button>
        </Box>
        <Typography variant="caption" component="p">
          Invented sample data. Nothing here is charged, cancelled or downloaded.
        </Typography>
        <Box component="ul" sx={{ m: 0, pl: 2.5 }}>
          {assumptions(done ?? choice).map((line) => (
            <Typography key={line} component="li" variant="caption">
              {line}
            </Typography>
          ))}
        </Box>
      </Box>

      <Snackbar open={notice !== ''} message={notice} autoHideDuration={5000} onClose={(_, reason) => reason !== 'clickaway' && setNotice('')} />
    </Box>
  );
}

export default App;
