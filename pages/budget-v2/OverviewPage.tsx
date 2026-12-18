// Frame 1 (overview) and frame 4 (the same overview, showing what changed).
import { useState } from 'react';
import AddIcon from '@mui/icons-material/Add';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import MoreVertIcon from '@mui/icons-material/MoreVert';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import IconButton from '@mui/material/IconButton';
import Menu from '@mui/material/Menu';
import MenuItem from '@mui/material/MenuItem';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import {
  usd, isWaiting, leftText, MONTH, nameOf, notConfirmed, START, TODAY, totals,
  type Category, type CategoryId, type Person, type State,
} from './data';
import { Bar, Left, Line, Permissions, StatusChips } from './parts';
import { mainPaper } from '../_v2/withV2Rules';

type Props = {
  state: State;
  viewer: Person;
  updated: boolean;
  filter: CategoryId | null;
  onFilter: (id: CategoryId | null) => void;
  onTx: (id: string) => void;
  onResolve: () => void;
  onAdd: () => void;
  onBudgets: () => void;
  onRename: (id: CategoryId) => void;
};

// Shows one category in the list and scrolls there.
function showList(onFilter: Props['onFilter'], id: CategoryId) {
  onFilter(id);
  setTimeout(() => document.getElementById('transactions')?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 50);
}

// Everything that needs a decision, in one list. Each line has its own button.
function Attention({ state, viewer, onTx, onResolve, onFilter }: Props) {
  const items = [
    ...state.txs.filter(isWaiting).map((t) => {
      const mine = !t.dispute && notConfirmed(t).includes(viewer);
      return {
        key: t.id, go: onResolve, button: mine ? 'Review payment' : 'View payment',
        title: t.dispute ? 'Confirmation on hold' : mine ? 'Needs your confirmation' : `Waiting for ${notConfirmed(t).join(' and ')}`,
        text: `${t.title}, ${usd(t.amount)}. Payments above $150 count once you both confirm.`,
      };
    }),
    ...state.categories.filter((c) => totals(state, c.id).left < 0).map((c) => ({
      key: c.id as string, go: () => showList(onFilter, c.id), button: 'Show spending',
      title: `${c.name} is over budget`,
      text: `${c.name} is over budget by ${usd(totals(state, c.id).left)}.`,
    })),
    ...state.txs.filter((t) => t.dispute).map((t) => ({
      key: 'd' + t.id, go: onResolve, button: 'Resolve dispute',
      title: `Disputed by ${t.dispute!.by === viewer ? 'you' : t.dispute!.by}`,
      text: `${t.title}, ${usd(t.amount)}: ${t.dispute!.reason.toLowerCase()}.`,
    })),
    ...state.txs.filter((t) => t.hint).map((t) => ({
      key: 'h' + t.id, go: () => onTx(t.id), button: 'Check category',
      title: 'Is this the right category?',
      text: `${t.title}, ${usd(t.amount)}, is in ${nameOf(state, t.category)}.`,
    })),
  ];
  return (
    <Box component="section" aria-labelledby="attention-title">
      <Typography variant="h6" component="h2" id="attention-title" gutterBottom>
        Needs attention ({items.length})
      </Typography>
      {items.length === 0 ? (
        <Alert severity="success">All settled. Nothing needs your attention right now.</Alert>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {items.map((item) => (
            <Box key={item.key} sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
              <Box sx={{ flex: '1 1 260px' }}>
                <Typography sx={{ fontWeight: 600 }}>{item.title}</Typography>
                <Typography>{item.text}</Typography>
              </Box>
              <Button color="secondary" variant="outlined" onClick={item.go}>
                {item.button}
              </Button>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}

function CategoryRow({ state, c, filter, onFilter, onRename }: Props & { c: Category }) {
  const [menu, setMenu] = useState<HTMLElement | null>(null);
  const t = totals(state, c.id);
  const flagged = state.txs.filter((x) => x.category === c.id && x.dispute).reduce((sum, x) => sum + x.amount, 0);
  const selected = filter === c.id;
  return (
    <TableRow selected={selected}>
      <TableCell component="th" scope="row">
        <Button aria-pressed={selected} onClick={() => onFilter(selected ? null : c.id)} sx={{ ml: -1, fontWeight: 600 }}>
          {c.name}
        </Button>
        {flagged > 0 && <Typography variant="caption" component="p">{usd(flagged)} disputed{t.disputed ? ' (counted)' : ''}</Typography>}
        {t.waiting > 0 && <Typography variant="caption" component="p">{usd(t.waiting)} waiting (not counted)</Typography>}
      </TableCell>
      <TableCell sx={{ minWidth: 170 }}>
        <Typography>
          {usd(t.spent)} of {usd(t.budget)}
        </Typography>
        <Bar spent={t.spent} budget={t.budget} label={`${c.name}: ${usd(t.spent)} spent of ${usd(t.budget)}`} />
      </TableCell>
      <TableCell align="right">
        <Left left={t.left} />
      </TableCell>
      <TableCell padding="checkbox">
        <IconButton aria-label={`More options for ${c.name}`} onClick={(e) => setMenu(e.currentTarget)}>
          <MoreVertIcon />
        </IconButton>
        <Menu anchorEl={menu} open={!!menu} onClose={() => setMenu(null)}>
          <MenuItem onClick={() => { setMenu(null); showList(onFilter, c.id); }}>See transactions</MenuItem>
          <MenuItem onClick={() => { setMenu(null); onRename(c.id); }}>Rename category</MenuItem>
        </Menu>
      </TableCell>
    </TableRow>
  );
}

function Transactions({ state, viewer, filter, onFilter, onTx }: Props) {
  const [all, setAll] = useState(false);
  // Newest first. Dates look like "8 Dec".
  const list = state.txs.filter((t) => !filter || t.category === filter).sort((a, b) => parseInt(b.date, 10) - parseInt(a.date, 10));
  const shown = filter || all ? list : list.slice(0, 7);
  return (
    <Box id="transactions" component="section" aria-labelledby="tx-title" sx={{ scrollMarginTop: 16 }}>
      <Typography variant="h6" component="h2" id="tx-title" gutterBottom>
        Transactions
      </Typography>
      {filter && <Chip label={`Only ${nameOf(state, filter)}`} onDelete={() => onFilter(null)} sx={{ mb: 1 }} />}
      <TableContainer tabIndex={0} role="region" aria-label="Transactions table">
        <Table sx={{ minWidth: 640 }}>
          <TableHead>
            <TableRow>
              <TableCell>Date</TableCell>
              <TableCell>Description</TableCell>
              <TableCell>Category</TableCell>
              <TableCell>Status</TableCell>
              <TableCell align="right">Amount</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {shown.map((t) => (
              <TableRow key={t.id}>
                <TableCell component="th" scope="row" sx={{ whiteSpace: 'nowrap' }}>{t.date === TODAY ? 'Today' : t.date}</TableCell>
                <TableCell>
                  <Button onClick={() => onTx(t.id)} sx={{ ml: -1, textAlign: 'left', whiteSpace: 'normal', fontWeight: 600 }}>
                    {t.title}
                  </Button>
                  <Typography variant="caption" component="p">added by {t.addedBy === viewer ? 'you' : t.addedBy}</Typography>
                </TableCell>
                <TableCell>{nameOf(state, t.category)}</TableCell>
                <TableCell>
                  <StatusChips t={t} viewer={viewer} />
                </TableCell>
                <TableCell align="right" sx={{ whiteSpace: 'nowrap' }}>
                  {usd(t.amount)}
                  {isWaiting(t) && <Typography variant="caption" component="p">not counted</Typography>}
                </TableCell>
              </TableRow>
            ))}
            {!shown.length && (
              <TableRow>
                <TableCell colSpan={5}>No transactions in this category.</TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </TableContainer>
      {!filter && list.length > 7 && (
        <Box sx={{ mt: 1 }}>
          <Button onClick={() => setAll(!all)}>{all ? 'See fewer' : `See all ${list.length}`}</Button>
        </Box>
      )}
    </Box>
  );
}

function Changes({ state }: { state: State }) {
  const done = state.log.slice(START.log.length);
  const rows = state.categories.flatMap((c) => {
    const before = totals(START, c.id);
    const now = totals(state, c.id);
    const name = nameOf(START, c.id);
    // A rename alone is listed below, not here: no amounts changed.
    const changed = before.spent !== now.spent || before.budget !== now.budget;
    return changed ? [{ c, before, now, name }] : [];
  });
  return (
    <Box component="section" aria-labelledby="changes-title">
      <Typography variant="h6" component="h2" id="changes-title" gutterBottom>
        What changed today ({TODAY})
      </Typography>
      {!done.length && <Typography>Nothing has changed yet. Fix a category, confirm a payment or settle a dispute, then come back.</Typography>}
      {rows.length > 0 && (
        <TableContainer tabIndex={0} role="region" aria-label="Budget changes table">
          <Table sx={{ minWidth: 520 }}>
            <TableHead>
              <TableRow>
                <TableCell>Category</TableCell>
                <TableCell align="right">Spent before</TableCell>
                <TableCell align="right">Spent now</TableCell>
                <TableCell align="right">Left now</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.map(({ c, before, now, name }) => (
                <TableRow key={c.id}>
                  <TableCell component="th" scope="row">
                    {name === c.name ? c.name : `${name} → ${c.name}`}
                    {before.budget !== now.budget && <Typography variant="caption" component="p">Budget {usd(before.budget)} → {usd(now.budget)}</Typography>}
                  </TableCell>
                  <TableCell align="right">{usd(before.spent)}</TableCell>
                  <TableCell align="right" sx={{ fontWeight: 600 }}>{usd(now.spent)}</TableCell>
                  <TableCell align="right">
                    <Left left={now.left} />
                    <Typography variant="caption" component="p">was {leftText(before.left)}</Typography>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      {done.length > 0 && (
        <Box component="ul" sx={{ m: 0, mt: 2, pl: 2.5 }}>
          {[...done].reverse().map((entry, i) => (
            <Typography component="li" key={done.length - i}>
              <b>{entry.who}</b> {entry.text}
            </Typography>
          ))}
        </Box>
      )}
    </Box>
  );
}

export default function OverviewPage(props: Props) {
  const { state, viewer, updated, onAdd, onBudgets } = props;
  const all = totals(state);
  return (
    <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, md: 4 }}>
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }} sx={{ ...mainPaper, gap: 5 }}>
        <Box>
          <Typography variant="h4" component="h1" gutterBottom>
            {updated ? 'Updated overview' : 'Household overview'}
          </Typography>
          <Typography>
            Olivia and James · {MONTH} · today is Tuesday {TODAY}
          </Typography>
        </Box>

        {updated && (
          <>
            <Changes state={state} />
            <Divider />
          </>
        )}

        <Attention {...props} />

        <Divider />

        <Box component="section" aria-labelledby="cat-title">
          <Typography variant="h6" component="h2" id="cat-title" gutterBottom>
            Budget and spending by category
          </Typography>
          <TableContainer tabIndex={0} role="region" aria-label="Categories table">
            <Table sx={{ minWidth: 560 }}>
              <TableHead>
                <TableRow>
                  <TableCell>Category</TableCell>
                  <TableCell>Spent</TableCell>
                  <TableCell align="right">Left</TableCell>
                  <TableCell padding="checkbox" />
                </TableRow>
              </TableHead>
              <TableBody>
                {state.categories.map((c) => (
                  <CategoryRow key={c.id} {...props} c={c} />
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>

        <Divider />

        <Transactions {...props} />

        <Divider />

        {/* One action group, at the end. */}
        <Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2 }}>
            <Button variant="contained" size="large" startIcon={<AddIcon />} onClick={onAdd}>
              Add transaction
            </Button>
            {viewer === 'Olivia' ? (
              <Button color="secondary" variant="outlined" size="large" onClick={onBudgets}>
                Change budgets
              </Button>
            ) : (
              <Typography sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
                <LockOutlinedIcon fontSize="small" /> Only Olivia can change monthly budgets.
              </Typography>
            )}
          </Box>
        </Box>
      </Grid>

      {/* The narrow column only reports. It has no buttons. */}
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4, position: { lg: 'sticky' }, top: { lg: 24 } }}>
          <Box component="section" aria-labelledby="month-title" sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Typography variant="h6" component="h2" id="month-title">
              This month
            </Typography>
            <Typography variant="h5" component="p" sx={{ color: all.left < 0 ? 'secondary.main' : 'text.primary' }}>
              {all.left < 0 ? `${usd(all.left)} over budget` : `${usd(all.left)} left to spend`}
            </Typography>
            <Line label="Joint budget" value={usd(all.budget)} />
            <Line label="Spent" value={usd(all.spent)} />
            <Line label="Waiting, not counted" value={usd(all.waiting)} />
            <Line label="Disputed, counted" value={usd(all.disputed)} />
            {all.waiting > 0 && <Typography variant="caption">If the waiting payments are confirmed: {leftText(all.left - all.waiting)}.</Typography>}
          </Box>

          <Divider />

          <Permissions viewer={viewer} />

          <Typography variant="caption">Payments above $150 count only after you have both confirmed them. Disputed payments stay counted until the dispute is settled.</Typography>
        </Box>
      </Grid>
    </Grid>
  );
}
