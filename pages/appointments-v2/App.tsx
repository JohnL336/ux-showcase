import LayoutGridSwitch from '../_v2/LayoutGridSwitch';
import { useEffect, useState } from 'react';
import useScreenName from '../_v2/useScreenName';
import LocalHospitalIcon from '@mui/icons-material/LocalHospital';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import MenuItem from '@mui/material/MenuItem';
import Snackbar from '@mui/material/Snackbar';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import TopField from '../_v2/TopField';
import {
  blocked, INFO, KINDS, RECORDS, SLOTS, stepsFor, timeOf,
  type Appts, type HealthRecord, type Kind, type Picks, type Plan, type Provider, type SlotId, type Stage,
} from './data';
import { ChangeDialog, UploadDialog } from './dialogs';
import OverviewPage from './OverviewPage';
import SchedulePage from './SchedulePage';
import SharingPage from './SharingPage';
import TimelinePage from './TimelinePage';

// The site may live in a sub-folder online (GitHub Pages), so addresses start from BASE.
const HOME = import.meta.env.BASE_URL + 'pages/appointments-v2/';
const PAGES = [
  { value: 'overview', label: 'Plan', query: '' },
  { value: 'schedule', label: 'Choose times', query: '?step=schedule' },
  { value: 'sharing', label: 'Record sharing', query: '?step=sharing' },
  { value: 'timeline', label: 'Timeline', query: '?step=timeline' },
];

// "mode" says what happens after a time is taken: a first booking carries on with the others,
// a change stops there.
type Queue = { mode: 'book' | 'change'; steps: { kind: Kind; slot: SlotId }[] };
type State = {
  picks: Picks;
  cleared: string;
  appts: Appts;
  queue: Queue | null;
  taken: SlotId[];
  fail: Kind | 'none';
  stage: Stage;
  shared: string[];
  uploads: HealthRecord[];
  reminders: Record<Kind, boolean>;
  askedLab: boolean;
  keptTime: boolean;
};

const START: State = {
  picks: {},
  cleared: '',
  appts: { blood: {}, ultrasound: {}, specialist: {} },
  queue: null,
  taken: [],
  fail: 'none',
  stage: 'before',
  shared: [],
  uploads: [],
  reminders: { blood: true, ultrasound: true, specialist: true },
  askedLab: false,
  keptTime: false,
};

// One provider answers.
function answer(state: State): State {
  const { queue } = state;
  if (!queue) return state;
  const [step, ...rest] = queue.steps;
  const appts = { ...state.appts };
  let { taken, fail } = state;
  let remaining = rest;
  if (fail === step.kind) {
    appts[step.kind] = { ...appts[step.kind], ask: { slot: step.slot, state: 'failed' } };
    taken = [...taken, step.slot];
    fail = 'none';
    if (queue.mode === 'change') {
      rest.forEach((s) => (appts[s.kind] = { ...appts[s.kind], ask: { slot: s.slot, state: 'held' } }));
      remaining = [];
    }
  } else {
    appts[step.kind] = { booked: step.slot };
  }
  // The specialist is only asked once both examinations are confirmed.
  const next = remaining[0];
  if (next?.kind === 'specialist' && !appts.specialist.booked && !(appts.blood.booked && appts.ultrasound.booked)) {
    appts.specialist = { ask: { slot: next.slot, state: 'held' } };
    remaining = remaining.slice(1);
  } else if (next) {
    appts[next.kind] = { ...appts[next.kind], ask: { slot: next.slot, state: 'requesting' } };
  }
  return { ...state, appts, taken, fail, queue: remaining.length ? { ...queue, steps: remaining } : null };
}

function send(state: State, plan: Plan, mode: Queue['mode']): State {
  const steps = stepsFor(plan, state.appts);
  const appts = { ...state.appts };
  KINDS.forEach((kind) => {
    const index = steps.findIndex((s) => s.kind === kind);
    // Anything not being changed forgets older, unsuccessful requests.
    appts[kind] = {
      booked: appts[kind].booked,
      ask: index < 0 ? undefined : { slot: steps[index].slot, state: index === 0 ? 'requesting' : 'held' },
    };
  });
  return { ...state, appts, queue: steps.length ? { mode, steps } : null, keptTime: false };
}

const STAGES: { value: Stage; label: string }[] = [
  { value: 'before', label: 'Before' },
  { value: 'late', label: 'Result late' },
  { value: 'arrived', label: 'Results in' },
];

function App() {
  const [search, setSearch] = useState(() => window.location.search);
  // Everything below is forgotten when the page is reloaded.
  const [state, setState] = useState<State>(START);
  const [provider, setProvider] = useState<Provider>('specialist');
  const [changing, setChanging] = useState<Kind | null>(null);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');

  const step = new URLSearchParams(search).get('step');
  const view = PAGES.some((p) => p.value === step) ? step! : 'overview';
  // Tell keyboard and screen-reader users which screen this is.
  useScreenName(PAGES.find((p) => p.value === view)?.label ?? 'Overview', 'Appointments');
  const { appts, queue, stage } = state;
  const requested = KINDS.some((k) => appts[k].booked || appts[k].ask);
  const canPass = !!appts.blood.booked && !!appts.ultrasound.booked && !queue;
  const records = [...RECORDS, ...state.uploads];

  // Follow the browser's Back and Forward buttons.
  useEffect(() => {
    const follow = () => {
      setSearch(window.location.search);
      setChanging(null);
      setUploading(false);
    };
    window.addEventListener('popstate', follow);
    return () => window.removeEventListener('popstate', follow);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [search]);

  // Providers answer one after another.
  useEffect(() => {
    if (!queue) return;
    const timer = window.setTimeout(() => setState(answer), 1500);
    return () => window.clearTimeout(timer);
  }, [queue]);

  function go(query: string) {
    window.history.pushState(null, '', HOME + query);
    setSearch(query);
    setMessage('');
  }
  const set = (change: Partial<State>) => setState((s) => ({ ...s, ...change }));

  // Choosing an earlier appointment can make a later choice impossible; say so.
  function pick(id: SlotId) {
    const picks: Picks = { ...state.picks, [SLOTS[id].kind]: id };
    const removed: string[] = [];
    (['ultrasound', 'specialist'] as const).forEach((kind) => {
      const chosen = picks[kind];
      if (chosen && blocked(chosen, picks)) {
        removed.push(`${INFO[kind].short} (${timeOf(chosen)})`);
        delete picks[kind];
      }
    });
    set({ picks, cleared: removed.length ? `Your new choice removed: ${removed.join(' and ')}. Please choose again.` : '' });
  }

  const gutter = { maxWidth: 1200, mx: 'auto', width: '100%', px: { xs: 2, md: 6 } };

  return (
    <Box sx={{ minHeight: 'calc(100vh - 36px)', display: 'flex', flexDirection: 'column' }}>
      <Box component="header" sx={{ bgcolor: 'primary.main', color: 'primary.contrastText' }}>
        <Box sx={{ ...gutter, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, pt: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <LocalHospitalIcon />
            <Typography variant="h6" component="p">
              My care plan
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <Typography>Sofia</Typography>
            <Avatar aria-label="Signed in as Sofia" sx={{ bgcolor: 'secondary.main' }}>
              S
            </Avatar>
          </Box>
        </Box>
        <Box sx={gutter}>
          <Tabs value={view} textColor="inherit" variant="scrollable" scrollButtons={false} aria-label="Pages" slotProps={{ indicator: { sx: { bgcolor: 'primary.contrastText' } } }}>
            {PAGES.map((p) => (
              <Tab key={p.value} value={p.value} label={p.label} onClick={() => go(p.query)} />
            ))}
          </Tabs>
        </Box>
      </Box>

      <Box component="main" sx={{ ...gutter, flex: 1, py: { xs: 4, md: 6 } }}>
        {view === 'overview' && (
          <OverviewPage
            requested={requested}
            onUse={(plan) => {
              set({ picks: plan, cleared: '' });
              go('?step=schedule');
            }}
            onChoose={() => {
              set({ picks: {}, cleared: '' });
              go('?step=schedule');
            }}
            onTimeline={() => go('?step=timeline')}
          />
        )}
        {view === 'schedule' && (
          <SchedulePage
            picks={state.picks}
            cleared={state.cleared}
            requested={requested}
            onPick={pick}
            onRequest={(plan) => {
              setState((s) => send(s, plan, 'book'));
              go('?step=timeline');
            }}
            onTimeline={() => go('?step=timeline')}
          />
        )}
        {view === 'sharing' && (
          <SharingPage
            records={records}
            shared={state.shared}
            provider={provider}
            appts={appts}
            stage={stage}
            onProvider={setProvider}
            onShare={(keys, on) => {
              set({ shared: on ? [...new Set([...state.shared, ...keys])] : state.shared.filter((k) => !keys.includes(k)) });
              setMessage(on ? 'Sharing turned on.' : 'Sharing turned off.');
            }}
            onUpload={() => setUploading(true)}
          />
        )}
        {view === 'timeline' && (
          <TimelinePage
            appts={appts}
            stage={stage}
            shared={state.shared}
            uploads={state.uploads.length}
            reminders={state.reminders}
            busy={!!queue}
            askedLab={state.askedLab}
            keptTime={state.keptTime}
            onChange={setChanging}
            onReminder={(kind, on) => set({ reminders: { ...state.reminders, [kind]: on } })}
            onSharing={() => {
              setProvider('specialist');
              go('?step=sharing');
            }}
            onUpload={() => setUploading(true)}
            onAskLab={() => {
              set({ askedLab: true });
              setMessage('Message sent to Northgate Lab. No reply yet.');
            }}
            onKeep={() => set({ keptTime: true })}
            onPlan={() => go('')}
          />
        )}
      </Box>

      {/* The prototype controls and notes are together, at the bottom. */}
      <Box component="footer" sx={{ ...gutter, pb: 4 }}>
        <Divider sx={{ mb: 2 }} />
        <LayoutGridSwitch />
        <Typography variant="subtitle2" component="h2" gutterBottom>
          Prototype controls and notes
        </Typography>
        <Grid container columns={12} spacing={2} sx={{ mb: 2 }}>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TopField size="small" select label="Next time that gets taken" value={state.fail} onChange={(e) => set({ fail: e.target.value as State['fail'] })}>
              {(['none', 'blood', 'ultrasound', 'specialist'] as const).map((v) => (
                <MenuItem key={v} value={v} sx={{ textTransform: 'capitalize' }}>
                  {v}
                </MenuItem>
              ))}
            </TopField>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }}>
            <TopField size="small"
              select
              label={canPass ? 'Skip ahead in time' : 'Skip ahead (after both tests are confirmed)'}
              value={stage}
              disabled={!canPass}
              onChange={(e) => set({ stage: e.target.value as Stage, askedLab: false, keptTime: false })}
            >
              {STAGES.map((s) => (
                <MenuItem key={s.value} value={s.value}>
                  {s.label}
                </MenuItem>
              ))}
            </TopField>
          </Grid>
          <Grid size={{ xs: 12, sm: 4 }} sx={{ display: 'flex', alignItems: 'flex-end' }}>
            <Button color="secondary"
              variant="outlined"
             
              onClick={() => {
                setState(START);
                setProvider('specialist');
                go('');
              }}
            >
              Start over
            </Button>
          </Grid>
        </Grid>
        <Typography variant="caption" component="p">
          Providers, doctors and records are invented. Nothing is really booked, sent or uploaded, and this is not medical advice. Reloading starts over.
        </Typography>
      </Box>

      {changing && (
        <ChangeDialog
          kind={changing}
          appts={appts}
          taken={state.taken}
          stage={stage}
          onClose={() => setChanging(null)}
          onSend={(plan) => {
            setState((s) => send(s, plan, 'change'));
            setChanging(null);
          }}
        />
      )}
      {uploading && (
        <UploadDialog
          onClose={() => setUploading(false)}
          onSave={(kind, from) => {
            const name = kind === 'blood' ? 'Outside blood test result' : 'Outside ultrasound report';
            set({ uploads: [...state.uploads, { id: `upload-${state.uploads.length}`, name, from, uploaded: true }] });
            setUploading(false);
            setMessage('Uploaded. Not shared with anyone yet.');
          }}
        />
      )}

      <Snackbar open={!!message} autoHideDuration={4000} onClose={() => setMessage('')} message={message} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }} />
    </Box>
  );
}

export default App;
