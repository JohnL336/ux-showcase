// Frame 1 (overview) and frame 4 (the same overview, showing what changed).
import { useState } from 'react';
import AddIcon from '@mui/icons-material/Add';
import CheckIcon from '@mui/icons-material/Check';
import FilterListIcon from '@mui/icons-material/FilterList';
import FlagIcon from '@mui/icons-material/Flag';
import HelpOutlineIcon from '@mui/icons-material/HelpOutlined';
import HourglassEmptyIcon from '@mui/icons-material/HourglassEmpty';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import LockOutlinedIcon from '@mui/icons-material/LockOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import ButtonBase from '@mui/material/ButtonBase';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import Typography from '@mui/material/Typography';
import {
  usd, isWaiting, leftText, MONTH, nameOf, notConfirmed, START, TODAY, totals,
  type Category, type CategoryId, type Person, type State,
} from './data';
import { Bar, Left, Line, Permissions, StatusChips } from './parts';
import Block from './Block';
import TwoColumns from './TwoColumns';

type Props = {
  state: State;
  viewer: Person;
  updated: boolean;
  filter: CategoryId | null;
  reveal?: string; // a row that must be on screen, such as the one just opened
  onFilter: (id: CategoryId | null) => void;
  onTx: (id: string) => void;
  onResolve: (section: string) => void;
  onAdd: () => void;
  onBudgets: () => void;
  onRename: (id: CategoryId) => void;
};

// Shows one category in the list and scrolls there.
function showList(onFilter: Props['onFilter'], id: CategoryId) {
  onFilter(id);
  setTimeout(() => document.getElementById('transactions')?.scrollIntoView({ block: 'start' }), 50);
}

// Everything that needs a decision, in one list. Each line has its own button.
function Attention({ state, viewer, onTx, onResolve, onFilter }: Props) {
  const items = [
    ...state.txs.filter(isWaiting).map((t) => {
      const mine = !t.dispute && notConfirmed(t).includes(viewer);
      return {
        key: t.id, go: () => onResolve(`wait-${t.id}`), button: mine ? 'Review payment' : 'View payment', Icon: HourglassEmptyIcon, tone: 'primary' as const,
        title: t.dispute ? 'Confirmation on hold' : mine ? 'Needs your confirmation' : `Waiting for ${notConfirmed(t).join(' and ')}`,
        text: `${t.title}, ${usd(t.amount)}. Payments above $150 count once you both confirm.`,
      };
    }),
    ...state.categories.filter((c) => totals(state, c.id).left < 0).map((c) => ({
      key: c.id as string, go: () => showList(onFilter, c.id), button: 'Show spending', Icon: WarningAmberIcon, tone: 'secondary' as const,
      title: `${c.name} is over budget`,
      text: `${c.name} is over budget by ${usd(totals(state, c.id).left)}.`,
    })),
    ...state.txs.filter((t) => t.dispute).map((t) => ({
      key: 'd' + t.id, go: () => onResolve(`dispute-${t.id}`), button: 'Resolve dispute', Icon: FlagIcon, tone: 'warning' as const,
      title: `Disputed by ${t.dispute!.by === viewer ? 'you' : t.dispute!.by}`,
      text: `${t.title}, ${usd(t.amount)}: ${t.dispute!.reason.toLowerCase()}.`,
    })),
    ...state.txs.filter((t) => t.hint).map((t) => ({
      key: 'h' + t.id, go: () => onTx(t.id), button: 'Check category', Icon: HelpOutlineIcon, tone: 'info' as const,
      title: 'Is this the right category?',
      text: `${t.title}, ${usd(t.amount)}, is in ${nameOf(state, t.category)}.`,
    })),
  ];
  return (
    <Box component="section" aria-labelledby="attention-title">
      <Typography variant="h5" component="h2" id="attention-title" sx={{ mb: 2 }}>
        Needs attention ({items.length})
      </Typography>
      {items.length === 0 ? (
        <Alert severity="success">All settled. Nothing needs your attention right now.</Alert>
      ) : (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {items.map((item) => (
            <Box key={item.key} sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 2 }}>
              <Box sx={{ flex: '1 1 260px', display: 'flex', gap: 1.5 }}>
                <item.Icon color={item.tone} aria-hidden />
                <Box sx={{ flex: 1 }}>
                  <Typography variant="subtitle1" component="h3">{item.title}</Typography>
                  <Typography variant="body2">{item.text}</Typography>
                </Box>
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

function CategoryRow({ state, c, filter, onFilter }: Props & { c: Category }) {
  const t = totals(state, c.id);
  const flagged = state.txs.filter((x) => x.category === c.id && x.dispute).reduce((sum, x) => sum + x.amount, 0);
  const selected = filter === c.id;
  return (
    <ButtonBase
      aria-pressed={selected}
      onClick={() => (selected ? onFilter(null) : showList(onFilter, c.id))}
      sx={{ display: 'flex', flexDirection: 'column', alignItems: 'stretch', textAlign: 'left', p: 2, borderRadius: 2, border: 2, borderColor: selected ? 'primary.main' : 'transparent', bgcolor: selected ? '#d3e9e3' : '#eef6f4', '&:hover': { borderColor: 'primary.main' }, '&.Mui-focusVisible': { outline: '2px solid', outlineColor: 'primary.main', outlineOffset: 2 } }}
    >
        <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
          <Typography variant="subtitle1" component="span">
            {c.name}
          </Typography>
          <Left left={t.left} />
        </Box>
        <Box sx={{ display: 'flex', alignItems: 'baseline', gap: 0.75, mb: 0.5 }}>
          <Typography variant="h6" component="span">
            {usd(t.spent)}
          </Typography>
          <Typography variant="caption">of {usd(t.budget)}</Typography>
        </Box>
        <Bar spent={t.spent} budget={t.budget} label={`${c.name}: ${usd(t.spent)} spent of ${usd(t.budget)}`} />
        {flagged > 0 && <Typography variant="caption" component="p">{usd(flagged)} disputed{t.disputed ? ' (counted)' : ''}</Typography>}
        {t.waiting > 0 && <Typography variant="caption" component="p">{usd(t.waiting)} waiting (not counted)</Typography>}
      <Box component="span" sx={{ display: 'flex', alignItems: 'center', gap: 0.75, mt: 'auto', pt: 1.5, color: 'primary.main' }}>
        {selected ? <CheckIcon fontSize="small" /> : <FilterListIcon fontSize="small" />}
        <Typography variant="subtitle2" component="span">
          {selected ? 'Showing below' : 'Show transactions'}
        </Typography>
      </Box>
    </ButtonBase>
  );
}

function Transactions({ state, viewer, reveal, filter, onFilter, onTx, onRename }: Props) {
  // Start with the whole list open if the row to show is further down than the first few.
  const [all, setAll] = useState(() => [...state.txs].sort((a, b) => parseInt(b.date, 10) - parseInt(a.date, 10)).findIndex((t) => `row-${t.id}` === reveal) >= 7);
  // Newest first. Dates look like "8 Dec".
  const list = state.txs.filter((t) => !filter || t.category === filter).sort((a, b) => parseInt(b.date, 10) - parseInt(a.date, 10));
  const shown = filter || all ? list : list.slice(0, 7);
  return (
    <Box id="transactions" component="section" aria-labelledby="tx-title" sx={{ scrollMarginTop: 16 }}>
      <Typography variant="h5" component="h2" id="tx-title" sx={{ mb: 2 }}>
        Transactions
      </Typography>
      {filter && (
        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1, mb: 1 }}>
          <Chip label={`Only ${nameOf(state, filter)}`} onDelete={() => onFilter(null)} />
          <Button onClick={() => onRename(filter)}>Rename category</Button>
        </Box>
      )}
      <List disablePadding>
        {shown.map((t) => (
          <ListItem key={t.id} id={`row-${t.id}`} disablePadding divider sx={{ scrollMarginTop: 16 }}>
            <ListItemButton onClick={() => onTx(t.id)} sx={{ display: 'block', py: 1.5 }}>
              <Box sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                <Typography variant="subtitle1" component="span">
                  {t.title}
                </Typography>
                <Typography variant="h6" component="span" sx={{ whiteSpace: 'nowrap' }}>
                  {usd(t.amount)}
                </Typography>
              </Box>
              <Typography variant="caption" component="p" sx={{ mb: 0.75 }}>
                {t.date === TODAY ? 'Today' : t.date} · {nameOf(state, t.category)} · added by {t.addedBy === viewer ? 'you' : t.addedBy}
                {isWaiting(t) && ' · not counted'}
              </Typography>
              <StatusChips t={t} viewer={viewer} />
            </ListItemButton>
          </ListItem>
        ))}
      </List>
      {!shown.length && <Typography>No transactions in this category.</Typography>}
      {!filter && list.length > 7 && (
        <Box sx={{ mt: 1 }}>
          <Button
            onClick={() => {
              setAll(!all);
              if (all) document.getElementById('transactions')?.scrollIntoView({ block: 'start' });
            }}
          >{all ? 'See fewer' : `See all ${list.length}`}</Button>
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
    <Box component="section" aria-labelledby="changes-title" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Typography variant="h5" component="h2" id="changes-title">
        What changed today ({TODAY})
      </Typography>
      {!done.length && <Typography variant="body2">Nothing has changed yet. Fix a category, confirm a payment or settle a dispute, then come back.</Typography>}
      {rows.length > 0 && (
        <Block title="Amounts">
        <Box>
          {rows.map(({ c, before, now, name }) => (
            <Box key={c.id} sx={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 1, py: 1.5, borderBottom: 1, borderColor: 'divider' }}>
              <Box>
                <Typography variant="subtitle1" component="h3">
                  {name === c.name ? c.name : `${name} → ${c.name}`}
                </Typography>
                <Typography variant="body2">
                  Spent {usd(before.spent)} → <b>{usd(now.spent)}</b>
                </Typography>
                {before.budget !== now.budget && <Typography variant="caption" component="p">Budget {usd(before.budget)} → {usd(now.budget)}</Typography>}
              </Box>
              <Box sx={{ textAlign: 'right' }}>
                <Left left={now.left} />
                <Typography variant="caption" component="p">was {leftText(before.left)}</Typography>
              </Box>
            </Box>
          ))}
        </Box>
        </Block>
      )}
      {done.length > 0 && (
        <Block title="Who did what">
          <Box component="ul" sx={{ m: 0, p: 0, listStyle: 'none' }}>
            {[...done].reverse().map((entry, i) => (
              <Box component="li" key={done.length - i} sx={{ py: 1, '& + li': { borderTop: 1, borderColor: 'divider' } }}>
                <Typography variant="subtitle2" component="p">
                  {entry.who}
                </Typography>
                <Typography variant="body2">{entry.text}</Typography>
              </Box>
            ))}
          </Box>
        </Block>
      )}
    </Box>
  );
}

export default function OverviewPage(props: Props) {
  const { state, viewer, updated, onAdd, onBudgets } = props;
  const all = totals(state);

  const side = (
    <>
          <Box component="section" aria-labelledby="month-title" sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Typography variant="overline" component="h2" id="month-title">
              {all.left < 0 ? 'Over budget this month' : 'Left to spend this month'}
            </Typography>
            <Typography variant="h3" component="p" sx={{ fontWeight: 700, mb: 1, color: all.left < 0 ? 'secondary.main' : 'primary.main' }}>
              {usd(all.left)}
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
    </>
  );

  return (
    <TwoColumns side={side}>
      <Box>
        <Typography variant="h4" component="h1" gutterBottom>
          {updated ? 'What changed' : 'Household overview'}
        </Typography>
        <Typography variant="body2">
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

      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Button variant="contained" size="large" fullWidth startIcon={<AddIcon />} onClick={onAdd}>
          Add transaction
        </Button>
        {viewer === 'Olivia' ? (
          <Button fullWidth onClick={onBudgets}>
            Change budgets
          </Button>
        ) : (
          <Typography variant="body2" sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 0.75 }}>
            <LockOutlinedIcon fontSize="small" /> Only Olivia can change monthly budgets.
          </Typography>
        )}
      </Box>

      <Divider />

      <Box component="section" aria-labelledby="cat-title">
        <Typography variant="h5" component="h2" id="cat-title" gutterBottom sx={{ scrollMarginTop: 16 }}>
          Budget and spending by category
        </Typography>
        <Typography variant="body2" sx={{ mb: 2 }}>
          Press a category to filter the transactions below. Press it again to see all.
        </Typography>
        <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
          {state.categories.map((c) => (
            <CategoryRow key={c.id} {...props} c={c} />
          ))}
        </Box>
      </Box>

      <Divider />

      <Transactions {...props} />
    </TwoColumns>
  );
}
