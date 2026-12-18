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
import { autofill } from './autofill';
import { initialState, passDay, REMINDER_TIMES, skipWeek, type State } from './data';
import OverviewPage from './OverviewPage';
import PlannerPage from './PlannerPage';
import ProgressPage, { type Reminders } from './ProgressPage';

// The web address of each frame.
// The site may live in a sub-folder online (GitHub Pages), so addresses start from BASE.
const HOME = import.meta.env.BASE_URL + 'pages/learning-v2/';
const here = () => new URLSearchParams(window.location.search).get('step');

const DEFAULT_REMINDERS: Reminders = { on: true, when: REMINDER_TIMES[0] };

const FRAMES = [
  { step: 'path', label: 'Overview' },
  { step: 'week', label: 'Planner' },
  { step: 'progress', label: 'Progress' },
];

function App() {
  const [step, setStep] = useState(here);
  // Everything below is forgotten when the page is reloaded.
  // Earlier versions are kept so that a change can be undone.
  // The first time the Planner opens, the calendar is already filled automatically.
  // It happens once, so "Undo" can still bring back the earlier plan.
  const [filled, setFilled] = useState(() => here() === 'week');
  const [history, setHistory] = useState<State[]>(() =>
    here() === 'week' ? [initialState(), autofill(initialState(), []).next] : [initialState()],
  );
  const [day, setDay] = useState(() => initialState().today + 1);
  const [reminders, setReminders] = useState<Reminders>(DEFAULT_REMINDERS);
  const [choice, setChoice] = useState<string | null>(null);

  const state = history[history.length - 1];
  const view = step === 'week' || step === 'progress' ? step : 'path';
  // Tell keyboard and screen-reader users which screen this is.
  useScreenName(view === 'week' ? 'Planner' : view === 'progress' ? 'Progress' : 'Learning path', 'Studyline');
  const update = (next: State) => setHistory([...history, next]);
  const undo = history.length > 1 ? () => setHistory(history.slice(0, -1)) : undefined;

  // Every setting back to how it started, and the calendar filled afresh. Studied and missed
  // days are a record, not a setting, so they stay. "Undo" brings the calendar back.
  function resetSettings() {
    const { hours, weeks } = initialState();
    update(autofill({ ...state, hours, weeks, first: undefined }, []).next);
    setReminders(DEFAULT_REMINDERS);
    setChoice(null);
  }

  // Follow the browser's Back and Forward buttons.
  useEffect(() => {
    const follow = () => setStep(here());
    window.addEventListener('popstate', follow);
    return () => window.removeEventListener('popstate', follow);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  function go(next: string, fill = true) {
    if (next === 'week' && fill && !filled) {
      setFilled(true);
      setHistory([...history, autofill(state, []).next]);
    }
    window.history.pushState(null, '', next === 'path' ? HOME : `${HOME}?step=${next}`);
    setStep(next);
  }

  function passTime(next: State) {
    setChoice(null);
    // Time cannot be undone, so the history starts again here.
    setHistory([next]);
    setDay(next.today);
  }

  const gutter = { maxWidth: 1200, mx: 'auto', width: '100%', px: { xs: 2, md: 6 } };

  // Buttons that let a reviewer move time forward. They sit in the top bar.
  const controls = (
    // On a phone they take a line of their own under the name.
    <Box role="group" aria-label="Prototype controls" sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, ml: { md: 'auto' }, order: { xs: 1, md: 0 }, width: { xs: '100%', md: 'auto' } }}>
      <Button size="small" color="inherit" onClick={() => passTime(passDay(state, 'done'))}>
        Study next day
      </Button>
      <Button size="small" color="inherit" onClick={() => passTime(passDay(state, 'missed'))}>
        Miss next day
      </Button>
      <Button size="small" color="inherit" onClick={() => passTime(skipWeek(state))}>
        Skip rest of week
      </Button>
      <Button
        size="small"
        color="inherit"
        onClick={() => {
          passTime(initialState());
          setFilled(false);
          setDay(initialState().today + 1);
          go('path');
        }}
      >
        Start over
      </Button>
    </Box>
  );

  return (
    <Box sx={{ minHeight: 'calc(100vh - 36px)', display: 'flex', flexDirection: 'column' }}>
      <Box component="header" sx={{ bgcolor: 'primary.main', color: 'primary.contrastText' }}>
        <Box sx={{ ...gutter, display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2, pt: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <AutoStoriesOutlinedIcon />
            <Typography variant="h6" component="p">
              Studyline
            </Typography>
          </Box>
          {controls}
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
        {view === 'path' && <OverviewPage state={state} onPlan={() => go('week')} />}
        {view === 'week' && (
          <PlannerPage state={state} update={update} undo={undo} onReset={resetSettings} choice={choice} onChoose={setChoice} selected={day} onSelect={setDay} />
        )}
        {view === 'progress' && <ProgressPage state={state} reminders={reminders} setReminders={setReminders} />}
      </Box>

      {/* The notes about the prototype are at the bottom. Its buttons are in the top bar. */}
      <Box component="footer" sx={{ ...gutter, pb: 4 }}>
        <Divider sx={{ mb: 2 }} />
        <LayoutGridSwitch />
        <Typography variant="subtitle2" component="h2" gutterBottom>
          Prototype notes
        </Typography>
        <Typography variant="caption" component="p">
          The app name, start date, planned days and progress so far are invented. The automatic choices add at most 2 h to a day. Holidays are not taken into account. No reminders are really sent. Reloading the page starts over.
        </Typography>
      </Box>
    </Box>
  );
}

export default App;
