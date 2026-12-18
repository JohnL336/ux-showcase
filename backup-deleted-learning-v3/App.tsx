import LayoutGridSwitch from '../_v2/LayoutGridSwitch';
import { useEffect, useState } from 'react';
import useScreenName from '../_v2/useScreenName';
import AutoStoriesOutlinedIcon from '@mui/icons-material/AutoStoriesOutlined';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import { initialState, passDay, REMINDER_TIMES, skipWeek, type State } from './data';
import OverviewPage from './OverviewPage';
import PlannerPage, { type Reminders } from './PlannerPage';
import ProgressPage from './ProgressPage';

// The web address of each frame.
// The site may live in a sub-folder online (GitHub Pages), so addresses start from BASE.
const HOME = import.meta.env.BASE_URL + 'pages/learning-v3/';
const here = () => new URLSearchParams(window.location.search).get('step');

const FRAMES = [
  { step: 'path', label: 'Overview' },
  { step: 'week', label: 'Weekly planner' },
  { step: 'progress', label: 'Progress & adjust' },
];

function App() {
  const [step, setStep] = useState(here);
  // Everything below is forgotten when the page is reloaded.
  // Earlier versions are kept so that a change can be undone.
  const [history, setHistory] = useState<State[]>(() => [initialState()]);
  const [day, setDay] = useState(() => initialState().today + 1);
  const [reminders, setReminders] = useState<Reminders>({ on: true, when: REMINDER_TIMES[0] });
  const [choice, setChoice] = useState<string | null>(null);

  const state = history[history.length - 1];
  const view = step === 'week' || step === 'progress' ? step : 'path';
  // Tell keyboard and screen-reader users which screen this is.
  useScreenName(view === 'week' ? 'Weekly planner' : view === 'progress' ? 'Progress and adjustments' : 'Learning path', 'Studyline');
  const update = (next: State) => setHistory([...history, next]);
  const undo = history.length > 1 ? () => setHistory(history.slice(0, -1)) : undefined;

  // Follow the browser's Back and Forward buttons.
  useEffect(() => {
    const follow = () => setStep(here());
    window.addEventListener('popstate', follow);
    return () => window.removeEventListener('popstate', follow);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  function go(next: string) {
    window.history.pushState(null, '', next === 'path' ? HOME : `${HOME}?step=${next}`);
    setStep(next);
  }

  // A choice made on any screen is previewed on the Planner.
  function preview(id: string) {
    setChoice(id);
    if (view !== 'week') go('week');
    else window.scrollTo(0, 0);
  }

  function passTime(next: State) {
    setChoice(null);
    // Time cannot be undone, so the history starts again here.
    setHistory([next]);
    setDay(next.today);
  }

  const gutter = { maxWidth: 1200, mx: 'auto', width: '100%', px: { xs: 2, md: 6 } };

  return (
    <Box sx={{ minHeight: 'calc(100vh - 36px)', display: 'flex', flexDirection: 'column' }}>
      <Box component="header" sx={{ bgcolor: 'primary.main', color: 'primary.contrastText' }}>
        <Box sx={{ ...gutter, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, pt: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <AutoStoriesOutlinedIcon />
            <Typography variant="h6" component="p">
              Studyline
            </Typography>
          </Box>
          <Avatar aria-label="Daniel" role="img" sx={{ bgcolor: 'primary.light', color: 'primary.dark' }}>
            D
          </Avatar>
        </Box>
        <Box sx={gutter}>
          <Tabs
            value={FRAMES.some((f) => f.step === view) ? view : 'path'}
            onChange={(_, next) => go(next)}
            textColor="inherit"
            variant="scrollable"
            scrollButtons={false}
            aria-label="Planner sections"
            slotProps={{ indicator: { sx: { bgcolor: 'primary.contrastText' } } }}
          >
            {FRAMES.map((f) => (
              <Tab key={f.step} value={f.step} label={f.label} />
            ))}
          </Tabs>
        </Box>
      </Box>

      <Box component="main" sx={{ ...gutter, flex: 1, py: { xs: 4, md: 6 } }}>
        {view === 'path' && <OverviewPage state={state} update={update} undo={undo} onPlan={() => go('week')} />}
        {view === 'week' && (
          <PlannerPage state={state} update={update} undo={undo} choice={choice} onChoose={setChoice} selected={day} onSelect={setDay} reminders={reminders} setReminders={setReminders} />
        )}
        {view === 'progress' && <ProgressPage state={state} update={update} undo={undo} onChoose={preview} />}
      </Box>

      {/* The prototype controls and notes are together, at the bottom. */}
      <Box component="footer" sx={{ ...gutter, pb: 4 }}>
        <Divider sx={{ mb: 2 }} />
        <LayoutGridSwitch />
        <Typography variant="subtitle2" component="h2" gutterBottom>
          Prototype controls and notes
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mb: 1 }}>
          <Button color="secondary" variant="outlined" onClick={() => passTime(passDay(state, 'done'))}>
            Study next day
          </Button>
          <Button color="secondary" variant="outlined" onClick={() => passTime(passDay(state, 'missed'))}>
            Miss next day
          </Button>
          <Button color="secondary" variant="outlined" onClick={() => passTime(skipWeek(state))}>
            Skip rest of week
          </Button>
          <Button color="secondary"
            variant="outlined"
            onClick={() => {
              passTime(initialState());
              setDay(initialState().today + 1);
              go('path');
            }}
          >
            Start over
          </Button>
        </Box>
        <Typography variant="caption" component="p">
          The app name, start date, planned days and progress so far are invented. The automatic choices add at most 2 h to a day. Holidays are not taken into account. No reminders are really sent. Reloading the page starts over.
        </Typography>
      </Box>
    </Box>
  );
}

export default App;
