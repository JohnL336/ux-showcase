import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemButton from '@mui/material/ListItemButton';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import { ORIGINAL, OWN_APPROVER, STATUS_LABEL, TRIP, byId, usd, isOwn, listed, nextStep, statusOf, sumOf, totals } from './data';
import type { Id, Review, Status } from './data';
import StatusChip from './StatusChip';
import TwoColumns from './TwoColumns';
import TypeIcon from './TypeIcon';

type Props = { review: Review; onOpen: (id: Id) => void; onSummary: () => void };

const FILTERS: ('all' | Status)[] = ['all', 'flagged', 'pending', 'approved', 'rejected'];

// The first screen: every submission as a row you can tap, with the money at the side.
function OverviewPage({ review, onOpen, onSummary }: Props) {
  const [filter, setFilter] = useState<'all' | Status>('all');

  const all = listed(review);
  const rows = all.filter((e) => filter === 'all' || statusOf(e, review) === filter);
  const countOf = (f: 'all' | Status) => all.filter((e) => f === 'all' || statusOf(e, review) === f).length;
  const money = totals(review);
  const withOther = sumOf(all.filter(isOwn));

  const figures = [
    { label: 'Claimed on this trip', value: usd(money.claimed), help: 'The repeated dinner is counted once' },
    { label: 'Still open', value: usd(money.open), help: `Includes ${usd(withOther)} with ${OWN_APPROVER}` },
    { label: 'Approved', value: usd(money.approved), help: `${countOf('approved')} of ${all.length} expenses` },
    { label: 'Rejected', value: usd(money.rejected), help: `${countOf('rejected')} expenses` },
  ];

  const side = figures.map((figure, i) => (
    <Box key={figure.label}>
      {i > 0 && <Divider sx={{ mb: 3 }} />}
      <Typography variant="body2">{figure.label}</Typography>
      <Typography variant="h4" component="p">
        {figure.value}
      </Typography>
      <Typography variant="caption" component="p">
        {figure.help}
      </Typography>
    </Box>
  ));

  return (
    <TwoColumns side={side}>
      <Box>
        <Typography variant="h4" component="h1" gutterBottom>
          Good morning, Jordan
        </Typography>
        <Typography>{TRIP} · 1–3 December 2026</Typography>
      </Box>

      {!review.merged && (
        <Alert severity="warning">
          Morgan submitted the same {usd(byId(ORIGINAL).amount)} dinner receipt twice. Merge the two before approving.
          <Button variant="outlined" color="inherit" onClick={() => onOpen(ORIGINAL)} sx={{ display: 'flex', mt: 1.5 }}>
            Compare both
          </Button>
        </Alert>
      )}

      <Box component="section" aria-label="Expense submissions">
        <Tabs value={filter} onChange={(_, value) => setFilter(value)} variant="scrollable" scrollButtons={false} aria-label="Filter by status">
          {FILTERS.map((f) => (
            <Tab key={f} value={f} label={`${f === 'all' ? 'All' : STATUS_LABEL[f]} ${countOf(f)}`} />
          ))}
        </Tabs>

        {rows.length === 0 && <Typography sx={{ py: 4 }}>No expenses with this status.</Typography>}
        <List disablePadding>
          {rows.map((e) => (
            <ListItem key={e.id} disablePadding divider>
              <ListItemButton onClick={() => onOpen(e.id)} sx={{ flexWrap: 'wrap', columnGap: 2, rowGap: 1, px: { xs: 0, sm: 1 }, py: 1.5 }}>
                <TypeIcon type={e.type} />
                <Box sx={{ flex: '1 1 150px', minWidth: 0 }}>
                  <Typography variant="subtitle1" component="p">
                    {e.type} · {e.employee}
                    {isOwn(e) && ' (you)'}
                  </Typography>
                  <Typography variant="body2">{nextStep(e, review)}</Typography>
                </Box>
                <StatusChip status={statusOf(e, review)} />
                <Typography variant="subtitle1" component="p" sx={{ minWidth: 56, textAlign: 'right', ml: 'auto' }}>
                  {usd(e.amount)}
                </Typography>
              </ListItemButton>
            </ListItem>
          ))}
        </List>
      </Box>

      <Button variant="contained" size="large" fullWidth onClick={onSummary}>
        Choose what to approve
      </Button>
    </TwoColumns>
  );
}

export default OverviewPage;
