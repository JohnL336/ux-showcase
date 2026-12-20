import { useEffect, useState } from 'react';
import CheckIcon from '@mui/icons-material/Check';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import Snackbar from '@mui/material/Snackbar';
import Switch from '@mui/material/Switch';
import Typography from '@mui/material/Typography';
import LayoutGridSwitch from '../_v2/LayoutGridSwitch';
import useScreenName from '../_v2/useScreenName';
import AppShell from './AppShell';
import CancelDialog from './CancelDialog';
import ChoosePage from './ChoosePage';
import { ASSUMPTIONS, EMPTY_DRAFT, ITEMS, POINTS, STORE, shipments } from './data';
import type { Draft, ItemId, Plan } from './data';
import ItemsCard from './ItemsCard';
import { gutter } from './layout';
import { Deliveries, Summary } from './parts';
import TwoColumns from './TwoColumns';

// The site may live in a sub-folder online (GitHub Pages), so addresses start from BASE.
const HOME = import.meta.env.BASE_URL + 'pages/delivery-v3/';
const here = () => new URLSearchParams(window.location.search).get('step');

// The finished plan a draft stands for, or null while something is still missing.
function planOf({ kind, point, address }: Draft): Plan | null {
  if (kind === 'together') return { kind };
  if (kind === 'split' && point) return { kind, point };
  if (kind === 'address' && Object.values(address).every((v) => v.trim())) return { kind, address };
  return null;
}

function App() {
  const [step, setStep] = useState(here);
  // Everything below is forgotten when the page is reloaded.
  const [plan, setPlan] = useState<Plan | null>(null);
  const [draft, setDraft] = useState<Draft>(EMPTY_DRAFT);
  const [gone, setGone] = useState<string[]>([]);
  const [lost, setLost] = useState('');
  const [cancelled, setCancelled] = useState<ItemId[]>([]);
  const [asking, setAsking] = useState<ItemId | null>(null);
  const [message, setMessage] = useState('');
  const [simulate, setSimulate] = useState(false);
  // A step in the top bar opens only once its button has been pressed.
  const [started, setStarted] = useState(() => here() === 'change');
  const [reviewing, setReviewing] = useState(false);

  const active = ITEMS.filter((i) => !cancelled.includes(i.id));
  const list = shipments(plan, active);
  const next = planOf(draft);
  const canReview = reviewing && !!next && active.length > 0;
  const view = step === 'change' && active.length > 0 ? 'choose' : step === 'review' && canReview ? 'review' : step === 'confirmed' && plan ? 'done' : 'order';
  const current = view === 'order' ? 0 : view === 'choose' ? 1 : 2;
  const missed = list.some((s) => s.state === 'bad');
  const asked = active.find((i) => i.id === asking);
  useScreenName(view === 'choose' ? 'Choose a delivery' : view === 'review' ? 'Review change' : view === 'done' ? 'Delivery plan updated' : 'Your order', STORE);

  // Follow the browser's Back and Forward buttons.
  useEffect(() => {
    const follow = () => setStep(here());
    window.addEventListener('popstate', follow);
    return () => window.removeEventListener('popstate', follow);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [view]);

  function go(to: '' | 'change' | 'review' | 'confirmed') {
    window.history.pushState(null, '', to ? `${HOME}?step=${to}` : HOME);
    setStep(to || null);
  }

  function change() {
    setStarted(true);
    go('change');
  }

  function confirm() {
    if (!next) return;
    if (simulate) {
      // Prototype only: pretend the choice disappeared while Sophie was deciding.
      const key = next.kind === 'split' ? next.point : next.kind;
      setSimulate(false);
      setLost(next.kind === 'split' ? POINTS.find((p) => p.id === next.point)!.name : next.kind === 'together' ? 'Everything together on 14 December' : 'Changing the address');
      setGone((old) => [...old, key]);
      setDraft({ ...draft, kind: next.kind === 'split' ? 'split' : '', point: '' });
      setReviewing(false);
      go('change');
      return;
    }
    setPlan(next);
    setReviewing(false);
    go('confirmed');
  }

  // A choice made before the items changed may no longer fit, so it starts again.
  function setItems(ids: ItemId[], text: string) {
    setCancelled(ids);
    setDraft(EMPTY_DRAFT);
    setReviewing(false);
    setMessage(text);
  }

  function startOver() {
    setPlan(null);
    setDraft(EMPTY_DRAFT);
    setGone([]);
    setLost('');
    setCancelled([]);
    setSimulate(false);
    setStarted(false);
    setReviewing(false);
    go('');
  }

  const side = <Summary active={active} />;

  return (
    <Box sx={{ minHeight: 'calc(100vh - 36px)', display: 'flex', flexDirection: 'column' }}>
      <AppShell
        activeStep={view === 'done' ? 3 : current}
        current={current}
        reachable={[true, started && active.length > 0, canReview || !!plan]}
        onStep={(i) => go(i === 0 ? '' : i === 1 ? 'change' : canReview ? 'review' : 'confirmed')}
        onHome={() => go('')}
      >
        <TwoColumns side={side}>
          {view === 'order' && (
            <>
              <Typography variant="h4" component="h1">
                Your order
              </Typography>
              <Alert severity={plan && !missed ? 'success' : 'warning'} role="status">
                <AlertTitle>{active.length === 0 ? 'All items cancelled' : plan ? 'Your delivery plan is updated' : 'You would miss this delivery'}</AlertTitle>
                {active.length === 0 ? 'Nothing is left to deliver.' : plan ? 'Nothing was cancelled by changing the delivery.' : 'You are away 9–13 December.' + (active.some((i) => i.delayed) ? ' The laptop is also delayed, to 12 December.' : '')}
              </Alert>
              {list.length > 0 && (
                <Box component="section" aria-labelledby="plan-title">
                  <Typography variant="h6" component="h2" id="plan-title" gutterBottom>
                    {plan ? 'Your delivery plan' : 'Current delivery plan'}
                  </Typography>
                  <Deliveries list={list} address={!!plan} />
                  <Button variant="contained" size="large" fullWidth onClick={change} sx={{ mt: 2 }}>
                    {plan ? 'Change delivery again' : 'Change delivery'}
                  </Button>
                </Box>
              )}
              <Divider />
              <Box component="section" aria-labelledby="items-title">
                <Typography variant="h6" component="h2" id="items-title">
                  Items
                </Typography>
                <ItemsCard
                  cancelled={cancelled}
                  onCancel={setAsking}
                  onRestore={(id) => setItems(cancelled.filter((c) => c !== id), `${ITEMS.find((i) => i.id === id)!.name} restored.`)}
                />
              </Box>
            </>
          )}

          {view === 'choose' && (
            <ChoosePage
              items={active}
              draft={draft}
              gone={gone}
              lost={lost}
              onDraft={(d) => {
                setLost('');
                setReviewing(false);
                setDraft(d);
              }}
              onReview={() => {
                setReviewing(true);
                go('review');
              }}
              onBack={() => go('')}
            />
          )}

          {view === 'review' && next && (
            <>
              <Box>
                <Typography variant="h4" component="h1" gutterBottom>
                  Review your change
                </Typography>
                <Typography>Nothing changes until you confirm.</Typography>
              </Box>
              <Box component="section" aria-labelledby="new-title">
                <Typography variant="h6" component="h2" id="new-title" gutterBottom>
                  New plan
                </Typography>
                <Deliveries list={shipments(next, active)} address />
              </Box>
              <Box component="section" aria-labelledby="old-title">
                <Typography variant="h6" component="h2" id="old-title" gutterBottom>
                  Instead of
                </Typography>
                {list.map((s) => (
                  <Typography key={s.key}>
                    {s.when}: {s.items.map((i) => i.name).join(', ')}
                  </Typography>
                ))}
              </Box>
              <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                <Button variant="contained" size="large" fullWidth onClick={confirm}>
                  Confirm new delivery plan
                </Button>
                <Button fullWidth onClick={() => go('change')}>
                  Choose something else
                </Button>
              </Box>
            </>
          )}

          {view === 'done' && (
            <>
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
                <CheckIcon color="success" fontSize="large" />
                <Typography variant="h4" component="h1">
                  Delivery plan updated
                </Typography>
              </Box>
              <Typography>All {active.length} items are still on your order. Nothing was cancelled.</Typography>
              <Deliveries list={list} address />
              <Button variant="contained" size="large" fullWidth onClick={() => go('')}>
                View my order
              </Button>
            </>
          )}
        </TwoColumns>
      </AppShell>

      {/* The prototype controls and notes are together, at the bottom. */}
      <Box component="footer" sx={{ ...gutter, pb: 4 }}>
        <Divider sx={{ mb: 2 }} />
        <LayoutGridSwitch />
        <Typography variant="subtitle2" component="h2" gutterBottom>
          Prototype controls and notes
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, mb: 1, '& > .MuiFormControlLabel-root, & > .MuiButton-root': { minHeight: 40 } }}>
          <FormControlLabel control={<Switch checked={simulate} onChange={(e) => setSimulate(e.target.checked)} />} label="My choice sells out when I confirm" />
          <Button variant="outlined" onClick={startOver} sx={{ width: { xs: '100%', sm: 'auto' } }}>
            Start over
          </Button>
        </Box>
        <Box component="ul" sx={{ pl: 2.5, my: 0.5 }}>
          {ASSUMPTIONS.map((a) => (
            <Typography key={a} component="li" variant="caption">
              {a}
            </Typography>
          ))}
        </Box>
      </Box>

      <CancelDialog
        item={asked}
        others={active.filter((i) => i.id !== asking)}
        onKeep={() => setAsking(null)}
        onCancel={() => {
          if (!asked) return;
          setItems([...cancelled, asked.id], `${asked.name} cancelled.`);
          setAsking(null);
        }}
      />
      <Snackbar open={!!message} message={message} autoHideDuration={4000} onClose={() => setMessage('')} />
    </Box>
  );
}

export default App;
