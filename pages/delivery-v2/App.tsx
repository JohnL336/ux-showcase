import LayoutGridSwitch from '../_v2/LayoutGridSwitch';
import { useEffect, useState } from 'react';
import useScreenName from '../_v2/useScreenName';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Paper from '@mui/material/Paper';
import Snackbar from '@mui/material/Snackbar';
import Typography from '@mui/material/Typography';
import AddressDetails from './AddressDetails';
import CancelDialog from './CancelDialog';
import ChangePage from './ChangePage';
import { ASSUMPTIONS, EMPTY_DRAFT, ITEMS, ORDER, STORE, shipments } from './data';
import type { Item, ItemId, Plan, Shipment } from './data';
import ItemsCard from './ItemsCard';
import ShipmentCard from './ShipmentCard';
import { mainPaper } from '../_v2/withV2Rules';

// The web address of each frame.
// The site may live in a sub-folder online (GitHub Pages), so addresses start from BASE.
const HOME = import.meta.env.BASE_URL + 'pages/delivery-v2/';
const here = () => window.location.search;

// The one message at the top of the page.
function notice(plan: Plan | null, list: Shipment[], items: Item[], confirmed: boolean) {
  const total = ITEMS.length;
  if (items.length === 0) return { title: 'All items cancelled', text: 'Nothing is left to deliver. The store has not said how refunds work.' };
  if (!plan) {
    const late = items.some((i) => i.delayed) ? ' Your laptop is also delayed, from 9 to 12 December.' : '';
    return { title: `You will miss ${list.length > 1 ? 'both deliveries' : 'this delivery'}`, text: `You are away 9–13 December.${late}` };
  }
  let text = items.length === total ? `All ${total} items are still on your order. Nothing was cancelled.` : `Items still on your order: ${items.length} of ${total}.`;
  if (plan.kind === 'address') text += ' The delivery date is still to be confirmed.';
  if (plan.kind === 'split' && list.some((s) => s.place === 'pickup')) text += ' Check how long the pickup point holds your parcel.';
  return { title: confirmed ? 'Delivery plan updated' : 'Your new plan', text };
}

function App() {
  const [search, setSearch] = useState(here);
  // Everything below is forgotten when the page is reloaded.
  const [plan, setPlan] = useState<Plan | null>(null);
  const [draft, setDraft] = useState(EMPTY_DRAFT);
  const [gone, setGone] = useState<string[]>([]);
  const [cancelled, setCancelled] = useState<ItemId[]>([]);
  const [asking, setAsking] = useState<ItemId | null>(null);
  const [message, setMessage] = useState('');

  const step = new URLSearchParams(search).get('step');
  const active = ITEMS.filter((i) => !cancelled.includes(i.id));
  const list = shipments(plan, active);
  const changing = step === 'change' && active.length > 0;
  const confirmed = step === 'confirmed' && !!plan;
  const missed = list.filter((s) => s.state === 'bad').reduce((n, s) => n + s.items.length, 0);
  const { title, text } = notice(plan, list, active, confirmed);
  // Tell keyboard and screen-reader users which screen this is.
  useScreenName(changing ? 'Change delivery' : confirmed ? 'Delivery plan updated' : 'Delivery track', STORE);

  // Follow the browser's Back and Forward buttons.
  useEffect(() => {
    const follow = () => setSearch(here());
    window.addEventListener('popstate', follow);
    return () => window.removeEventListener('popstate', follow);
  }, []);

  // Each new page starts at the top.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [step]);

  function go(query: string) {
    window.history.pushState(null, '', HOME + query);
    setSearch(query);
  }

  const change = () => go('?step=change');
  const asked = active.find((i) => i.id === asking);
  const gutter = { maxWidth: 1200, mx: 'auto', width: '100%', px: { xs: 2, md: 6 } };

  return (
    <Box sx={{ minHeight: 'calc(100vh - 36px)', display: 'flex', flexDirection: 'column' }}>
      <Box component="header" sx={{ bgcolor: 'primary.main', color: 'primary.contrastText' }}>
        <Box sx={{ ...gutter, display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 1, py: 2 }}>
          <Typography variant="h6" component="p">
            {STORE}
          </Typography>
          <Typography>Sophie · away 9–13 December</Typography>
        </Box>
      </Box>

      <Box component="main" sx={{ ...gutter, flex: 1, py: { xs: 4, md: 6 } }}>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, mb: 5 }}>
          <Typography variant="h4" component="h1">
            {changing ? 'Change delivery' : 'Delivery track'}
          </Typography>
          <Chip color="primary" label={`Order ${ORDER}`} />
        </Box>

        {changing ? (
          <ChangePage
            items={active}
            current={plan}
            draft={draft}
            gone={gone}
            onDraft={setDraft}
            onGone={(key) => setGone((old) => [...old, key])}
            onConfirm={(next) => {
              setPlan(next);
              go('?step=confirmed');
            }}
            onBack={() => go(plan ? '?step=confirmed' : '')}
            aside={<AddressDetails list={list} plan={plan} />}
          />
        ) : (
          <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, md: 4 }}>
            <Grid size={{ xs: 4, sm: 8, md: 12, lg: 9 }} sx={{ ...mainPaper, gap: 5 }}>
              {/* The one message that matters comes first. */}
              <Alert severity={plan && missed === 0 ? 'success' : 'warning'} role="status">
                <Typography variant="subtitle1" component="p">
                  {title}
                </Typography>
                {text}
              </Alert>

              <Box component="section" aria-labelledby="plan-title">
                <Typography variant="h6" component="h2" id="plan-title" gutterBottom>
                  {plan ? 'Your delivery plan' : 'Current delivery plan'}
                </Typography>
                {list.length === 0 && <Typography>No deliveries. All items are cancelled.</Typography>}
                {/* One outlined box. A line separates the deliveries: upright on wide screens, flat on phones. */}
                {list.length > 0 && (
                  <Paper variant="outlined" sx={{ mt: 2 }}>
                    <Grid container columns={12}>
                      {list.map((s, i) => (
                        <Grid
                          key={s.key}
                          size={{ xs: 12, sm: list.length > 1 ? 6 : 12 }}
                          sx={{ p: 3, borderColor: 'divider', borderStyle: 'solid', borderWidth: 0, borderTopWidth: { xs: i ? 1 : 0, sm: 0 }, borderLeftWidth: { sm: i ? 1 : 0 } }}
                        >
                          <ShipmentCard shipment={s} short address={!!plan} />
                        </Grid>
                      ))}
                    </Grid>
                  </Paper>
                )}
                {active.length > 0 && (
                  <Button variant="contained" size="large" onClick={change} sx={{ mt: 4 }}>
                    {plan ? 'Change again' : 'Change delivery'}
                  </Button>
                )}
              </Box>

              <Divider />

              <Box component="section" aria-labelledby="items-title">
                <Typography variant="h6" component="h2" id="items-title" gutterBottom>
                  Items
                </Typography>
                <ItemsCard
                  cancelled={cancelled}
                  onCancel={setAsking}
                  onRestore={(id) => {
                    setCancelled(cancelled.filter((c) => c !== id));
                    // The choices change with the items, so start the choice again.
                    setDraft(EMPTY_DRAFT);
                    setMessage(`${ITEMS.find((i) => i.id === id)!.name} restored.`);
                  }}
                />
              </Box>
            </Grid>

            {/* The narrow column only reports. It has no buttons. */}
            <Grid size={{ xs: 4, sm: 8, md: 12, lg: 3 }}>
              <Box sx={{ position: { lg: 'sticky' }, top: { lg: 24 } }}>
                <AddressDetails list={list} plan={plan} />
              </Box>
            </Grid>
          </Grid>
        )}
      </Box>

      <Box component="footer" sx={{ ...gutter, pb: 4 }}>
        <Divider sx={{ mb: 2 }} />
        <LayoutGridSwitch />
        <Typography variant="subtitle2" component="h2">
          Prototype notes
        </Typography>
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
          setCancelled([...cancelled, asked.id]);
          // A choice made before the cancellation may no longer fit, so start it again.
          setDraft(EMPTY_DRAFT);
          setMessage(`${asked.name} cancelled.`);
          setAsking(null);
        }}
      />
      <Snackbar open={!!message} message={message} autoHideDuration={4000} onClose={() => setMessage('')} />
    </Box>
  );
}

export default App;
