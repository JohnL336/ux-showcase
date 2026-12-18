import LayoutGridSwitch from '../_v2/LayoutGridSwitch';
import { useEffect, useState } from 'react';
import useScreenName from '../_v2/useScreenName';
import HomeRoundedIcon from '@mui/icons-material/HomeRounded';
import NotificationsNoneRoundedIcon from '@mui/icons-material/NotificationsNoneRounded';
import Avatar from '@mui/material/Avatar';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import MenuItem from '@mui/material/MenuItem';
import Snackbar from '@mui/material/Snackbar';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import TopField from '../_v2/TopField';
import {
  usd, isWaiting, LIMIT, nameOf, notConfirmed, PEOPLE, START, TODAY,
  type CategoryId, type Person, type State, type Tx,
} from './data';
import { AddDialog, BudgetDialog, DisputeDialog, RemoveDialog, RenameDialog } from './dialogs';
import OverviewPage from './OverviewPage';
import ResolvePage from './ResolvePage';
import TransactionPage from './TransactionPage';

// The web address of each frame.
// The site may live in a sub-folder online (GitHub Pages), so addresses start from BASE.
const HOME = import.meta.env.BASE_URL + 'pages/budget-v2/';
const here = () => window.location.search;

type Popup =
  | { kind: 'add' | 'budgets' }
  | { kind: 'dispute' | 'remove'; id: string }
  | { kind: 'rename'; category: CategoryId };

const TABS = [
  { value: 'overview', label: 'Overview', query: '' },
  { value: 'resolve', label: 'Approvals', query: '?step=resolve' },
  { value: 'updated', label: 'What changed', query: '?step=updated' },
];

function App() {
  const [search, setSearch] = useState(here);
  // Everything below is forgotten when the page is reloaded.
  const [state, setState] = useState<State>(START);
  const [viewer, setViewer] = useState<Person>('Olivia');
  const [filter, setFilter] = useState<CategoryId | null>(null); // category shown in the list
  const [popup, setPopup] = useState<Popup | null>(null);
  const [message, setMessage] = useState('');

  const params = new URLSearchParams(search);
  const step = params.get('step');
  const current = step === 'transaction' ? state.txs.find((t) => t.id === params.get('id')) : undefined;
  const view = current ? 'transaction' : step === 'resolve' || step === 'updated' ? step : 'overview';
  // Tell keyboard and screen-reader users which screen this is.
  useScreenName(view === 'transaction' ? 'Transaction' : view === 'resolve' ? 'Approvals and disputes' : view === 'updated' ? 'Updated budget' : 'Overview', 'Household budget');
  const popupTx = popup && 'id' in popup ? state.txs.find((t) => t.id === popup.id) : undefined;
  const openItems = state.txs.filter((t) => t.dispute || isWaiting(t)).length;

  // Follow the browser's Back and Forward buttons.
  useEffect(() => {
    const follow = () => {
      setSearch(here());
      setPopup(null);
    };
    window.addEventListener('popstate', follow);
    return () => window.removeEventListener('popstate', follow);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [search]);

  function go(query: string) {
    window.history.pushState(null, '', HOME + query);
    setSearch(query);
    setPopup(null);
    setMessage('');
  }

  // Every action changes the data, records who did it, and says so.
  function act(change: Partial<State>, entry: string, said: string) {
    setState({ ...state, ...change, log: [...state.log, { who: viewer, text: entry }] });
    setPopup(null);
    setMessage(said);
  }
  const edit = (id: string, change: Partial<Tx>) => state.txs.map((t) => (t.id === id ? { ...t, ...change } : t));
  const label = (t: Tx) => `${usd(t.amount)} “${t.title}”`;

  function move(t: Tx, to: CategoryId) {
    // Fixing the category also settles a "wrong category" dispute and the hint.
    const settled = t.dispute?.reason === 'Wrong category';
    act(
      { txs: edit(t.id, { category: to, hint: undefined, dispute: settled ? undefined : t.dispute }) },
      `moved ${label(t)} from ${nameOf(state, t.category)} to ${nameOf(state, to)}${settled ? ' and settled the dispute' : ''}`,
      '',
    );
  }

  function confirm(t: Tx) {
    const confirmedBy = [...t.confirmedBy, viewer];
    const complete = confirmedBy.length === PEOPLE.length;
    act(
      { txs: edit(t.id, { confirmedBy }) },
      `confirmed ${label(t)}${complete ? '; it is now counted' : ''}`,
      complete ? `Confirmed by both. ${usd(t.amount)} is now counted.` : 'Your confirmation is saved.',
    );
  }

  const gutter = { maxWidth: 1200, mx: 'auto', width: '100%', px: { xs: 2, md: 6 } };

  return (
    <Box sx={{ minHeight: 'calc(100vh - 36px)', display: 'flex', flexDirection: 'column' }}>
      <Box component="header" sx={{ bgcolor: 'primary.main', color: 'primary.contrastText' }}>
        <Box sx={{ ...gutter, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, pt: 2 }}>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
            <HomeRoundedIcon />
            <Typography variant="h6" component="p">
              Our home budget
            </Typography>
          </Box>
          <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5 }}>
            <IconButton color="inherit" aria-label={`Approvals and disputes: ${openItems} open`} onClick={() => go('?step=resolve')}>
              <Badge badgeContent={openItems} color="secondary">
                <NotificationsNoneRoundedIcon />
              </Badge>
            </IconButton>
            <Typography>{viewer}</Typography>
            <Avatar aria-hidden sx={{ bgcolor: 'secondary.main' }}>
              {viewer[0]}
            </Avatar>
          </Box>
        </Box>
        <Box sx={gutter}>
          <Tabs
            component="nav"
            value={view === 'transaction' ? false : view}
            textColor="inherit"
            variant="scrollable"
            scrollButtons={false}
            aria-label="Pages"
            slotProps={{ indicator: { sx: { bgcolor: 'primary.contrastText' } } }}
          >
            {TABS.map((tab) => (
              <Tab key={tab.value} value={tab.value} label={tab.label} onClick={() => go(tab.query)} />
            ))}
          </Tabs>
        </Box>
      </Box>

      <Box component="main" sx={{ ...gutter, flex: 1, py: { xs: 4, md: 6 } }}>
        {(view === 'overview' || view === 'updated') && (
          <OverviewPage
            state={state}
            viewer={viewer}
            updated={view === 'updated'}
            filter={filter}
            onFilter={setFilter}
            onTx={(id) => go(`?step=transaction&id=${id}`)}
            onResolve={() => go('?step=resolve')}
            onAdd={() => setPopup({ kind: 'add' })}
            onBudgets={() => setPopup({ kind: 'budgets' })}
            onRename={(category) => setPopup({ kind: 'rename', category })}
          />
        )}
        {view === 'transaction' && current && (
          <TransactionPage
            key={current.id}
            state={state}
            viewer={viewer}
            t={current}
            onBack={() => go('')}
            onMove={(to) => move(current, to)}
            onDispute={() => setPopup({ kind: 'dispute', id: current.id })}
            onResolve={() => go('?step=resolve')}
          />
        )}
        {view === 'resolve' && (
          <ResolvePage
            state={state}
            viewer={viewer}
            onTx={(id) => go(`?step=transaction&id=${id}`)}
            onConfirm={confirm}
            onDispute={(t) => setPopup({ kind: 'dispute', id: t.id })}
            onClose={(t) => act({ txs: edit(t.id, { dispute: undefined }) }, `closed the dispute on ${label(t)}`, 'Dispute closed.')}
            onRemove={(t) => setPopup({ kind: 'remove', id: t.id })}
            onNote={(t, text) => t.dispute && act(
              { txs: edit(t.id, { dispute: { ...t.dispute, notes: [...t.dispute.notes, { who: viewer, text }] } }) },
              `added a note on ${label(t)}`,
              'Note added.',
            )}
            onDone={() => go('?step=updated')}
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
          <Grid size={{ xs: 12, sm: 6, md: 4 }}>
            <TopField size="small"
              select
              label="View as"
              value={viewer}
              onChange={(e) => {
                setViewer(e.target.value as Person);
                setPopup(null);
                setMessage('');
              }}
            >
              {PEOPLE.map((p) => (
                <MenuItem key={p} value={p}>
                  {p}
                </MenuItem>
              ))}
            </TopField>
          </Grid>
          <Grid size={{ xs: 12, sm: 6 }} sx={{ display: 'flex', alignItems: 'flex-end' }}>
            <Button color="secondary"
              variant="outlined"
             
              onClick={() => {
                setState(START);
                setViewer('Olivia');
                setFilter(null);
                go('');
              }}
            >
              Start over
            </Button>
          </Grid>
        </Grid>
        <Typography variant="caption" component="p">
          Shop names, dates, single transactions, the winter coat and the cinema dispute are invented. The expense table is read as not yet including James’s new $90. No real money or accounts. Payments above {usd(LIMIT)} need both of you. Reloading starts over.
        </Typography>
      </Box>

      {popup?.kind === 'add' && (
        <AddDialog
          state={state}
          viewer={viewer}
          onClose={() => setPopup(null)}
          onSave={(title, amount, category) => {
            const added: Tx = { id: `added-${state.log.length}`, title, amount, category, date: TODAY, addedBy: viewer, confirmedBy: amount > LIMIT ? [viewer] : [] };
            act(
              { txs: [added, ...state.txs] },
              `added ${label(added)} to ${nameOf(state, category)}`,
              isWaiting(added) ? `Added. Waiting for ${notConfirmed(added).join(' and ')} to confirm.` : 'Added and counted.',
            );
          }}
        />
      )}
      {popup?.kind === 'budgets' && viewer === 'Olivia' && (
        <BudgetDialog state={state} onClose={() => setPopup(null)} onSave={(categories) => act({ categories }, 'changed the monthly category budgets', 'Budgets saved.')} />
      )}
      {popup?.kind === 'rename' && (
        <RenameDialog
          state={state}
          id={popup.category}
          onClose={() => setPopup(null)}
          onSave={(name) => act(
            { categories: state.categories.map((c) => (c.id === popup.category ? { ...c, name } : c)) },
            `renamed ${nameOf(state, popup.category)} to ${name}`,
            'Category renamed.',
          )}
        />
      )}
      {popup?.kind === 'dispute' && popupTx && (
        <DisputeDialog
          t={popupTx}
          viewer={viewer}
          onClose={() => setPopup(null)}
          onSave={(reason, note) => act(
            { txs: edit(popupTx.id, { dispute: { by: viewer, reason, notes: note ? [{ who: viewer, text: note }] : [] } }) },
            `disputed ${label(popupTx)} (${reason.toLowerCase()})`,
            'Marked as disputed.',
          )}
        />
      )}
      {popup?.kind === 'remove' && popupTx && (
        <RemoveDialog
          state={state}
          t={popupTx}
          onClose={() => setPopup(null)}
          onSave={() => act(
            { txs: state.txs.filter((t) => t.id !== popupTx.id) },
            `agreed and removed ${label(popupTx)} from ${nameOf(state, popupTx.category)}`,
            'Removed.',
          )}
        />
      )}

      <Snackbar open={!!message} autoHideDuration={4000} onClose={() => setMessage('')} message={message} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }} />
    </Box>
  );
}

export default App;
