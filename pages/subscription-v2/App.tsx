import { useEffect, useState } from 'react';
import useScreenName from '../_v2/useScreenName';
import Snackbar from '@mui/material/Snackbar';
import ConfirmationPage from './ConfirmationPage';
import DecisionPage from './DecisionPage';
import OverviewPage from './OverviewPage';
import type { Action, Choice } from './data';

// The web address of each frame.
// The site may live in a sub-folder online (GitHub Pages), so addresses start from BASE.
const OVERVIEW = import.meta.env.BASE_URL + 'pages/subscription-v2/';
const DECIDE = OVERVIEW + '?step=decide';
const CONFIRMED = OVERVIEW + '?step=confirmed';

const here = () => window.location.pathname + window.location.search;

// The end of the paid period is preselected: it loses the user nothing.
const START: Choice = { action: 'cancel', timing: 'end', months: 1 };

function App() {
  const [path, setPath] = useState(here);
  // Everything below is forgotten when the page is reloaded.
  const [choice, setChoice] = useState<Choice>(START);
  const [done, setDone] = useState<Choice | null>(null);
  const [downloadRequested, setDownloadRequested] = useState(false);
  const [notice, setNotice] = useState('');

  const step = new URLSearchParams(path.split('?')[1]).get('step');
  const endedNow = done?.action === 'cancel' && done.timing === 'now';
  // "confirmed" with nothing confirmed (for example after a reload) shows the first frame,
  // and so does "decide" once the subscription has already ended.
  const screen = step === 'confirmed' && done ? 'confirmed' : step === 'decide' && !endedNow ? 'decide' : 'overview';
  // Tell keyboard and screen-reader users which screen this is.
  useScreenName({ overview: 'Your subscription', decide: 'Pause or cancel', confirmed: 'Confirmation' }[screen], 'Subscription');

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
  const download = () => setDownloadRequested(true);

  function start(action: Action) {
    setChoice({ ...START, action });
    go(DECIDE);
  }

  function undo() {
    setNotice(done?.action === 'pause' ? 'Pause called off. Professional renews as before.' : 'Cancellation undone. Professional renews as before.');
    setDone(null);
    go(OVERVIEW);
  }

  const shell = { endedNow, onHome: () => go(OVERVIEW), onPrototype: prototype };

  return (
    <>
      {screen === 'overview' && (
        <OverviewPage shell={shell} done={done} downloadRequested={downloadRequested} onDownload={download} onStart={start} onUndo={undo} />
      )}
      {screen === 'decide' && (
        <DecisionPage
          shell={shell}
          choice={choice}
          onChange={setChoice}
          downloadRequested={downloadRequested}
          onDownload={download}
          onConfirm={() => {
            setDone(choice);
            go(CONFIRMED);
          }}
        />
      )}
      {screen === 'confirmed' && done && (
        <ConfirmationPage shell={shell} choice={done} downloadRequested={downloadRequested} onDownload={download} onUndo={undo} />
      )}

      <Snackbar open={notice !== ''} message={notice} autoHideDuration={5000} onClose={(_, reason) => reason !== 'clickaway' && setNotice('')} />
    </>
  );
}

export default App;
