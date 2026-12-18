import CheckCircleOutlineIcon from '@mui/icons-material/CheckCircleOutlined';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { ORIGINAL, OWN_APPROVER, blockedBecause, byId, usd, isOwn, listed, nextStep, statusOf, sumOf, totals } from './data';
import type { Expense, Id, Review } from './data';
import StatusChip from './StatusChip';
import TypeIcon from './TypeIcon';
import { mainPaper } from '../_v2/withV2Rules';

type Props = {
  review: Review;
  selected: Id[];
  justConfirmed: Id[];
  onSelect: (ids: Id[]) => void;
  onConfirm: () => void;
  onBack: () => void;
  onOpen: (id: Id) => void;
};

// A line above a section, running to both edges of the white panel (it cancels the panel's side padding).
const fullWidthLine = { borderTop: 1, borderColor: 'divider', mx: { xs: -2.5, md: -4 }, px: { xs: 2.5, md: 4 }, pt: 4 };

type GroupProps = {
  title: string;
  items: Expense[];
  review: Review;
  empty: string;
  // Given only for the list you can choose from: rows that cannot be approved get a disabled box.
  selected?: Id[];
  onToggle?: (id: Id) => void;
  onToggleAll?: () => void;
};

function Group({ title, items, review, empty, selected = [], onToggle, onToggleAll }: GroupProps) {
  const tickable = items.filter((e) => !blockedBecause(e, review));
  const ticked = tickable.filter((e) => selected.includes(e.id)).length;
  return (
    <Box component="section" className="block" aria-label={title}>
      <Typography variant="h6" component="h2" gutterBottom>
        {title}
      </Typography>
      {!items.length && <Typography>{empty}</Typography>}
      {onToggleAll && items.length > 0 && (
        <Box>
          <FormControlLabel
            label={ticked ? `${ticked} of ${tickable.length} selected` : 'Select all'}
            disabled={!tickable.length}
            control={<Checkbox checked={ticked > 0 && ticked === tickable.length} indeterminate={ticked > 0 && ticked < tickable.length} onChange={onToggleAll} />}
            sx={{ py: 0.5, gap: 1 }}
          />
          <Divider />
        </Box>
      )}
      {items.map((e, index) => (
        <Box key={e.id}>
          {index > 0 && <Divider />}
          <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 2, py: 2 }}>
            {onToggle && (
              // A row that cannot be approved shows a disabled box.
              <Checkbox
                edge="start"
                checked={selected.includes(e.id)}
                disabled={!!blockedBecause(e, review)}
                onChange={() => onToggle(e.id)}
                slotProps={{ input: { 'aria-label': `Approve ${e.id}, ${e.employee} ${e.type}` } }}
              />
            )}
            <TypeIcon type={e.type} />
            <Box sx={{ flex: 1, minWidth: 0 }}>
              <Typography variant="subtitle1" component="p">
                {e.employee} · {e.type} · {e.id}
              </Typography>
              <Typography variant="body2">{nextStep(e, review)}</Typography>
            </Box>
            <Box sx={{ display: { xs: 'none', sm: 'block' } }}>
              <StatusChip status={statusOf(e, review)} />
            </Box>
            <Typography variant="subtitle1" component="p" sx={{ minWidth: 64, textAlign: 'right' }}>
              {usd(e.amount)}
            </Typography>
          </Box>
        </Box>
      ))}
    </Box>
  );
}

// Frame 3: what will happen, what will not, and the final confirmation.
function SummaryPage({ review, selected, justConfirmed, onSelect, onConfirm, onBack, onOpen }: Props) {
  const confirmed = justConfirmed.length > 0;
  const all = listed(review);
  // Everything you can approve now, ticked or not.
  const ready = all.filter((e) => !blockedBecause(e, review));
  const approving = ready.filter((e) => selected.includes(e.id));
  const amount = sumOf(approving);
  const money = totals(review);
  const own = all.filter(isOwn);
  // After confirming, the page shows the result until something new is ticked.
  const done = confirmed && approving.length === 0;
  const toggle = (id: Id) => onSelect(selected.includes(id) ? selected.filter((x) => x !== id) : [...selected, id]);

  // "Select all" ticks every expense that can be approved, or clears them all.
  const toggleAll = () => onSelect(approving.length === ready.length ? [] : ready.map((e) => e.id));

  // Two lists: what is approved, and all the others (the ones you can tick come first).
  const approved = all.filter((e) => statusOf(e, review) === 'approved');
  const order = ['flagged', 'pending', 'rejected'];
  const rest = all.filter((e) => !ready.includes(e) && !approved.includes(e)).sort((x, y) => order.indexOf(statusOf(x, review)) - order.indexOf(statusOf(y, review)));
  const others = [...ready, ...rest];

  const lines = [
    { label: done ? 'Approved for payment' : 'Already approved', value: money.approved },
    { label: 'Still open', value: money.open - amount },
    { label: 'Rejected', value: money.rejected },
  ];

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {/* The messages sit close together, one space apart. */}
      {(confirmed || !review.merged) && (
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {confirmed && (
            <Alert icon={<CheckCircleOutlineIcon />} severity="success">
              Confirmed. You approved {justConfirmed.length} {justConfirmed.length === 1 ? 'expense' : 'expenses'}, {usd(sumOf(justConfirmed.map(byId)))}. Your own {usd(sumOf(own))} hotel is still waiting for {OWN_APPROVER}.
            </Alert>
          )}
          {!review.merged && (
            <Alert
              severity="warning"
              action={
                <Button color="inherit" onClick={() => onOpen(ORIGINAL)}>
                  Merge
                </Button>
              }
            >
              The duplicate dinner is not merged yet, so it cannot be approved.
            </Alert>
          )}
        </Box>
      )}

      <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, md: 4 }}>
        <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }} sx={{ ...mainPaper, gap: 4, '& > .block ~ .block': fullWidthLine }}>
          <Group title="Approved" items={approved} review={review} empty="Nothing is approved yet." />
          <Group title="Waiting for approval" items={others} review={review} selected={selected} onToggle={toggle} onToggleAll={toggleAll} empty="Nothing is waiting for approval." />

          <Divider sx={{ mx: { xs: -2.5, md: -4 } }} />
          {/* The one button group of the page, at the end of the flow. */}
          <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
            {!done && (
              <Button variant="contained" size="large" disabled={!approving.length} onClick={onConfirm}>
                {approving.length ? `Confirm ${usd(amount)} approval` : 'Nothing to confirm'}
              </Button>
            )}
            <Button color="primary" variant="outlined" size="large" onClick={onBack}>
              Back to overview
            </Button>
          </Box>
        </Grid>

        {/* The narrow column only reports the totals. It has no buttons. */}
        <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
          <Box component="section" aria-label="Totals" sx={{ display: 'flex', flexDirection: 'column', gap: 1, position: { lg: 'sticky' }, top: { lg: 24 } }}>
            <Typography variant="h6" component="h2">
              {done ? 'Result' : 'Before you confirm'}
            </Typography>
            {!done && (
              <Box sx={{ py: 1 }}>
                <Typography variant="body2">Selected for approval</Typography>
                <Typography variant="h4" component="p">
                  {usd(amount)}
                </Typography>
              </Box>
            )}
            {lines.map((line) => (
              <Box key={line.label} sx={{ display: 'flex', justifyContent: 'space-between' }}>
                <Typography>{line.label}</Typography>
                <Typography>{usd(line.value)}</Typography>
              </Box>
            ))}
            <Divider />
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="subtitle1" component="p">
                Trip total
              </Typography>
              <Typography variant="subtitle1" component="p">
                {usd(money.claimed)}
              </Typography>
            </Box>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}

export default SummaryPage;
