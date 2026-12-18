import LayoutGridSwitch from '../_v2/LayoutGridSwitch';
import { useEffect, useState } from 'react';
import useScreenName from '../_v2/useScreenName';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import CalendarPage from './CalendarPage';
import { loadSent, saveSent } from './data';
import type { Choices } from './data';
import DonePage from './DonePage';
import ResolvePage from './ResolvePage';

// The web address of each frame.
// The site may live in a sub-folder online (GitHub Pages), so addresses start from BASE.
const HOME = import.meta.env.BASE_URL + 'pages/calendar-v2/';
const here = () => window.location.search;

// The plain address always starts the demo again. The other frames pick up what was sent.
function restore() {
  if (here()) return loadSent();
  saveSent(null);
  return null;
}

const TITLES = { calendar: 'Calendar invitations', resolve: 'Resolve conflicts', done: 'Your updated day' };

const notes = [
  'The organisers, colleagues, everyone’s availability and a free afternoon are invented.',
  'Attendee numbers are taken to include Daniel; none was given for Design feedback.',
  'Nothing is really sent. Opening the page without “?step=…” starts over.',
];

function App() {
  const [search, setSearch] = useState(here);
  const [sent, setSent] = useState<Choices | null>(restore);
  const [choices, setChoices] = useState<Choices>(() => sent ?? {});

  const step = new URLSearchParams(search).get('step');
  const view = step === 'resolve' ? 'resolve' : step === 'done' || sent ? 'done' : 'calendar';
  // Tell keyboard and screen-reader users which screen this is.
  const title = view === 'done' && !sent ? 'Your responses' : TITLES[view];
  useScreenName(title, 'Dayplan');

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
  }

  const nav = [
    // Once replies are sent, the calendar is the updated one.
    { id: 'calendar', label: 'Calendar', to: sent ? '?step=done' : '' },
    { id: 'resolve', label: 'Resolve', to: '?step=resolve' },
    { id: 'done', label: 'Responses', to: '?step=done' },
  ];
  const gutter = { maxWidth: 1200, mx: 'auto', width: '100%', px: { xs: 2, md: 6 } };

  return (
    <Box sx={{ minHeight: 'calc(100vh - 36px)', display: 'flex', flexDirection: 'column' }}>
      <Box component="header" sx={{ bgcolor: 'primary.main', color: 'primary.contrastText' }}>
        <Box sx={{ ...gutter, pt: 2 }}>
          <Typography variant="h6" component="p">
            Dayplan · Daniel, project manager
          </Typography>
          <Tabs component="nav" aria-label="Pages" value={view} textColor="inherit" slotProps={{ indicator: { sx: { bgcolor: 'primary.contrastText' } } }} sx={{ ml: -2 }}>
            {nav.map((item) => (
              <Tab key={item.id} value={item.id} label={item.label} onClick={() => go(item.to)} />
            ))}
          </Tabs>
        </Box>
      </Box>

      <Box component="main" sx={{ ...gutter, flex: 1, py: { xs: 4, md: 6 } }}>
        <Typography variant="h4" component="h1" sx={{ mb: 5 }}>
          {title}
        </Typography>

        {view === 'resolve' ? (
          <ResolvePage
            choices={choices}
            sentBefore={!!sent}
            onChoices={setChoices}
            onSend={() => {
              setSent(choices);
              saveSent(choices);
              go('?step=done');
            }}
            onBack={() => go('')}
          />
        ) : view === 'done' ? (
          <DonePage
            sent={sent}
            drafts={choices}
            onChange={() => go('?step=resolve')}
            onRestart={() => {
              setSent(null);
              setChoices({});
              saveSent(null);
              go('');
            }}
          />
        ) : (
          <CalendarPage onResolve={() => go('?step=resolve')} />
        )}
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
