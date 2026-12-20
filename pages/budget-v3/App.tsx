import LayoutGridSwitch from '../_v2/LayoutGridSwitch';
import { useEffect, useState } from 'react';
import useScreenName from '../_v2/useScreenName';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Snackbar from '@mui/material/Snackbar';
import ToggleButton from '@mui/material/ToggleButton';
import ToggleButtonGroup from '@mui/material/ToggleButtonGroup';
import Typography from '@mui/material/Typography';
import AppShell from './AppShell';
import { gutter } from './layout';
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
const HOME = import.meta.env.BASE_URL + 'pages/budget-v3/';
const here = () => window.location.search;

type Popup =
  | { kind: 'add' | 'budgets' }
  | { kind: 'dispute' | 'remove'; id: string }
  | { kind: 'rename'; category: CategoryId };

const QUERIES = ['', '?step=resolve', '?step=updated'];

function App() {
  const [search, setSearch] = useState(here);
  // Everything below is forgotten when the page is reloaded.
  const [state, setState] = useState<State>(START);
  const [viewer, setViewer] = useState<Person>('Olivia');
  const [filter, setFilter] = useState<CategoryId | null>(null); // category shown in the list
  const [popup, setPopup] = useState<Popup | null>(null);
  const [message, setMessage] = useState('');
  // The section to bring into view after the next action. Without one, a new screen starts at the top.
  const [target, setTarget] = useState<{ id: string } | null>(null);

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
      setTarget(null);
      setPopup(null);
    };
    window.addEventListener('popstate', follow);
    return () => window.removeEventListener('popstate', follow);
  }, []);

  useEffect(() => {
    const section = target && document.getElementById(target.id);
    if (section) section.scrollIntoView({ block: 'start' });
    else window.scrollTo(0, 0);
  }, [search, target]);

  const show = (id: string) => setTarget({ id });

  function go(query: string, section?: string) {
    setTarget(section ? { id: section } : null);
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
    // Once both have confirmed, the payment leaves the list, so show the section instead.
    show(complete ? 'joint-title' : `wait-${t.id}`);
    act(
      { txs: edit(t.id, { confirmedBy }) },
      `confirmed ${label(t)}${complete ? '; it is now counted' : ''}`,
      complete ? `Confirmed by both. ${usd(t.amount)} is now counted.` : 'Your confirmation is saved.',
    );
  }

  const items = ['Overview', openItems ? `Approvals (${openItems})` : 'Approvals', 'What changed'];
  const section = view === 'resolve' ? 1 : view === 'updated' ? 2 : 0;

  return (
    <Box sx={{ minHeight: 'calc(100vh - 36px)', display: 'flex', flexDirection: 'column' }}>
      <AppShell items={items} person={viewer} current={section} onSelect={(i) => go(QUERIES[i])} onHome={() => go('')}>
        {(view === 'overview' || view === 'updated') && (
          <OverviewPage
            state={state}
            viewer={viewer}
            updated={view === 'updated'}
            filter={filter}
            reveal={target?.id}
            onFilter={setFilter}
            onTx={(id) => go(`?step=transaction&id=${id}`)}
            onResolve={(section) => go('?step=resolve', section)}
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
            onBack={() => {
              setFilter(null);
              go('', `row-${current.id}`);
            }}
            onMove={(to) => {
              move(current, to);
              show('moved');
            }}
            onDispute={() => setPopup({ kind: 'dispute', id: current.id })}
            onResolve={() => go('?step=resolve', `${current.dispute ? 'dispute' : 'wait'}-${current.id}`)}
          />
        )}
        {view === 'resolve' && (
          <ResolvePage
            state={state}
            viewer={viewer}
            onTx={(id) => go(`?step=transaction&id=${id}`)}
            onConfirm={confirm}
            onDispute={(t) => setPopup({ kind: 'dispute', id: t.id })}
            onClose={(t) => {
              act({ txs: edit(t.id, { dispute: undefined }) }, `closed the dispute on ${label(t)}`, 'Dispute closed.');
              show('dispute-title');
            }}
            onRemove={(t) => setPopup({ kind: 'remove', id: t.id })}
            onNote={(t, text) => t.dispute && act(
              { txs: edit(t.id, { dispute: { ...t.dispute, notes: [...t.dispute.notes, { who: viewer, text }] } }) },
              `added a note on ${label(t)}`,
              'Note added.',
            )}
            onDone={() => go('?step=updated')}
          />
        )}
      </AppShell>

      {/* The prototype controls and notes are together, at the bottom. */}
      <Box component="footer" sx={{ ...gutter, pb: 4 }}>
        <Divider sx={{ mb: 2 }} />
        <LayoutGridSwitch />
        <Typography variant="subtitle2" component="h2" gutterBottom>
          Prototype controls and notes
        </Typography>
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2, mb: 2 }}>
          <ToggleButtonGroup
            exclusive
            size="small"
            color="primary"
            aria-label="View as"
            value={viewer}
            onChange={(_, next: Person | null) => {
              if (!next) return;
              setViewer(next);
              setPopup(null);
              setMessage('');
            }}
            sx={{ height: 40 }}
          >
            {PEOPLE.map((p) => (
              <ToggleButton key={p} value={p} sx={{ px: 2, textTransform: 'none' }}>
                View as {p}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
          <Button
            variant="outlined"
            onClick={() => {
              setState(START);
              setViewer('Olivia');
              setFilter(null);
              go('');
            }}
            sx={{ minHeight: 40 }}
          >
            Start over
          </Button>
        </Box>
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
            setFilter(null);
            show(`row-${added.id}`);
            act(
              { txs: [added, ...state.txs] },
              `added ${label(added)} to ${nameOf(state, category)}`,
              isWaiting(added) ? `Added. Waiting for ${notConfirmed(added).join(' and ')} to confirm.` : 'Added and counted.',
            );
          }}
        />
      )}
      {popup?.kind === 'budgets' && viewer === 'Olivia' && (
        <BudgetDialog state={state} onClose={() => setPopup(null)} onSave={(categories) => {
          act({ categories }, 'changed the monthly category budgets', 'Budgets saved.');
          show('cat-title');
        }} />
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
          onSave={(reason, note) => {
            act(
              { txs: edit(popupTx.id, { dispute: { by: viewer, reason, notes: note ? [{ who: viewer, text: note }] : [] } }) },
              `disputed ${label(popupTx)} (${reason.toLowerCase()})`,
              'Marked as disputed.',
            );
            show(view === 'transaction' ? 'disputed' : `dispute-${popupTx.id}`);
          }}
        />
      )}
      {popup?.kind === 'remove' && popupTx && (
        <RemoveDialog
          state={state}
          t={popupTx}
          onClose={() => setPopup(null)}
          onSave={() => {
            act(
              { txs: state.txs.filter((t) => t.id !== popupTx.id) },
              `agreed and removed ${label(popupTx)} from ${nameOf(state, popupTx.category)}`,
              'Removed.',
            );
            show('dispute-title');
          }}
        />
      )}

      <Snackbar open={!!message} autoHideDuration={4000} onClose={() => setMessage('')} message={message} anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }} />
    </Box>
  );
}

export default App;
