import { useEffect, useState } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import LayoutGridSwitch from '../_v2/LayoutGridSwitch';
import useScreenName from '../_v2/useScreenName';
import AppShell from './AppShell';
import CalendarPage from './CalendarPage';
import { INVITES, complete, loadSent, saveSent } from './data';
import type { Choices } from './data';
import DonePage from './DonePage';
import EmptyReplies from './EmptyReplies';
import { gutter } from './layout';
import ResolvePage from './ResolvePage';
import ReviewPage from './ReviewPage';

// The site may live in a sub-folder online (GitHub Pages), so addresses start from BASE.
const HOME = import.meta.env.BASE_URL + 'pages/calendar-v3/';
const here = () => new URLSearchParams(window.location.search).get('step');

// The plain address always starts the demo again. The other screens pick up what was sent.
function restore() {
  if (here()) return loadSent();
  saveSent(null);
  return null;
}

const notes = [
  'The organisers, colleagues, everyone’s availability and a free afternoon are invented.',
  'Attendee numbers are taken to include Daniel; none was given for Design feedback.',
  'Nothing is really sent. Opening the page without “?step=…” starts over.',
];

const TITLES = { calendar: 'Calendar invitations', resolve: 'Resolve conflicts', review: 'Review replies', done: 'Replies sent' };

function App() {
  const [step, setStep] = useState(here);
  const [sent, setSent] = useState<Choices | null>(restore);
  const [choices, setChoices] = useState<Choices>(() => sent ?? {});
  const [reviewed, setReviewed] = useState(false);

  const ready = INVITES.every((i) => complete(choices[i.id]));
  const canReview = reviewed && ready;
  const view = step === 'resolve' ? 'resolve' : step === 'review' && canReview ? 'review' : step === 'review' || step === 'done' ? (sent ? 'done' : 'empty') : sent ? 'done' : 'calendar';
  const current = view === 'calendar' ? 0 : view === 'resolve' ? 1 : 2;
  useScreenName(view === 'empty' ? 'Replies' : TITLES[view], 'Dayplan');

  // Follow the browser's Back and Forward buttons.
  useEffect(() => {
    const follow = () => setStep(here());
    window.addEventListener('popstate', follow);
    return () => window.removeEventListener('popstate', follow);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  function go(to: '' | 'resolve' | 'review' | 'done') {
    window.history.pushState(null, '', to ? `${HOME}?step=${to}` : HOME);
    setStep(to || null);
  }

  const resolve = () => go('resolve');

  function startOver() {
    setSent(null);
    setChoices({});
    saveSent(null);
    setReviewed(false);
    go('');
  }

  return (
    <Box sx={{ minHeight: 'calc(100vh - 36px)', display: 'flex', flexDirection: 'column' }}>
      <AppShell
        current={current}
        onSelect={(i) => go(i === 0 ? '' : i === 1 ? 'resolve' : canReview ? 'review' : 'done')}
        onHome={() => go('')}
      >
        {view === 'calendar' && <CalendarPage onResolve={resolve} />}
        {view === 'resolve' && (
          <ResolvePage
            choices={choices}
            sentBefore={!!sent}
            onChoices={(c) => {
              setReviewed(false);
              setChoices(c);
            }}
            onReview={() => {
              setReviewed(true);
              go('review');
            }}
            onBack={() => go('')}
          />
        )}
        {view === 'review' && (
          <ReviewPage
            choices={choices}
            onSend={() => {
              setSent(choices);
              saveSent(choices);
              setReviewed(false);
              go('done');
            }}
            onBack={() => go('resolve')}
          />
        )}
        {view === 'empty' && <EmptyReplies onResolve={resolve} />}
        {view === 'done' && sent && <DonePage sent={sent} onChange={resolve} onRestart={startOver} />}
      </AppShell>

      {/* The prototype controls and notes are together, at the bottom. */}
      <Box component="footer" sx={{ ...gutter, pb: 4 }}>
        <Divider sx={{ mb: 2 }} />
        <LayoutGridSwitch />
        <Typography variant="subtitle2" component="h2" gutterBottom>
          Prototype controls and notes
        </Typography>
        <Button variant="outlined" onClick={startOver} sx={{ mb: 1, minHeight: 40 }}>
          Start over
        </Button>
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
