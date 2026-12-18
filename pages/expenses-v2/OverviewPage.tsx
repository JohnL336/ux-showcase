import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Badge from '@mui/material/Badge';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Tab from '@mui/material/Tab';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import { alpha } from '@mui/material/styles';
import { ORIGINAL, OWN_APPROVER, STATUS_LABEL, byId, usd, isOwn, listed, nextStep, statusOf, sumOf, totals } from './data';
import type { Expense, Id, Review, Status } from './data';
import StatusChip from './StatusChip';
import TypeIcon from './TypeIcon';
import { mainPaper } from '../_v2/withV2Rules';

type Props = {
  review: Review;
  onOpen: (id: Id) => void;
};

const FILTERS: ('all' | Status)[] = ['all', 'flagged', 'pending', 'approved', 'rejected'];

// A number shown as a badge, placed after the tab name.
// Solid on the open tab; a light tint with a main-colour number on the others.
const count = (n: number, active: boolean) => (
  <Badge
    badgeContent={n}
    showZero
    color="primary"
    sx={(theme) => ({
      '& .MuiBadge-badge': {
        position: 'static',
        transform: 'none',
        ...(active ? {} : { backgroundColor: alpha(theme.palette.primary.main, 0.12), color: theme.palette.primary.main }),
      },
    })}
  />
);

// Frame 1: the figures first, then every submission in one list.
function OverviewPage({ review, onOpen }: Props) {
  const [filter, setFilter] = useState<'all' | Status>('all');

  const all = listed(review);
  const rows = all.filter((e) => filter === 'all' || statusOf(e, review) === filter);
  const countOf = (f: 'all' | Status) => all.filter((e) => f === 'all' || statusOf(e, review) === f).length;
  const money = totals(review);
  const withOther = sumOf(all.filter(isOwn));

  const figures = [
    { label: 'Claimed on this trip', value: usd(money.claimed), help: 'The repeated dinner is counted once', role: 'info' as const },
    { label: 'Still open', value: usd(money.open), help: `Includes ${usd(withOther)} with ${OWN_APPROVER}`, role: 'warning' as const },
    { label: 'Approved', value: usd(money.approved), help: `${countOf('approved')} of ${all.length} expenses`, role: 'success' as const },
    { label: 'Rejected', value: usd(money.rejected), help: `${countOf('rejected')} expenses`, role: 'error' as const },
  ];

  const open = (e: Expense) => {
    const flagged = statusOf(e, review) === 'flagged';
    const label = !flagged ? 'View' : e.note ? 'Compare' : 'Check';
    return (
      <Button color="primary" onClick={() => onOpen(e.id)} aria-label={`${label} ${e.id}`}>
        {label}
      </Button>
    );
  };

  return (
    <Box sx={mainPaper}>
      {!review.merged && (
        <Alert
          severity="warning"
          action={
            <Button color="inherit" onClick={() => onOpen(ORIGINAL)}>
              Compare both
            </Button>
          }
        >
          Morgan submitted the same {usd(byId(ORIGINAL).amount)} dinner receipt twice. Merge the two before approving.
        </Alert>
      )}

      <Grid container columns={12} spacing={2} component="section" aria-label="Totals">
        {figures.map((figure) => (
          <Grid key={figure.label} size={{ xs: 6, md: 3 }}>
            {/* A tinted block in MUI's own role colour. It is a figure, not an announcement, so role="group". */}
            <Alert severity={figure.role} icon={false} role="group" aria-label={figure.label} sx={{ height: '100%' }}>
              <Typography variant="body2">{figure.label}</Typography>
              <Typography variant="h4" component="p">
                {figure.value}
              </Typography>
              <Typography variant="caption" component="p">
                {figure.help}
              </Typography>
            </Alert>
          </Grid>
        ))}
      </Grid>

      <Box component="section" aria-label="Expense submissions">
        <Typography variant="h6" component="h2" sx={{ mb: 2 }}>
          Expenses
        </Typography>

        <Tabs value={filter} onChange={(_, value) => setFilter(value)} variant="scrollable" scrollButtons="auto" aria-label="Filter by status">
          {FILTERS.map((f) => (
            <Tab key={f} value={f} label={f === 'all' ? 'All' : STATUS_LABEL[f]} icon={count(countOf(f), filter === f)} />
          ))}
        </Tabs>

        {rows.length === 0 ? (
          <Typography sx={{ py: 4 }}>No expenses with this status.</Typography>
        ) : (
          <TableContainer tabIndex={0} role="region" aria-label="Expenses table">
            <Table sx={{ minWidth: 820 }}>
              <TableHead>
                <TableRow>
                  <TableCell>Expense</TableCell>
                  <TableCell>Amount</TableCell>
                  <TableCell>Status</TableCell>
                  <TableCell>What happens next</TableCell>
                  <TableCell />
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.map((e) => (
                  <TableRow key={e.id}>
                    <TableCell component="th" scope="row">
                      <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                        <TypeIcon type={e.type} />
                        <Box>
                          <Typography variant="subtitle1" component="p" noWrap>
                            {e.type} · {e.employee}
                            {e.employee === 'Jordan' && ' (you)'}
                          </Typography>
                          <Typography variant="caption" component="p">
                            {e.id}
                          </Typography>
                        </Box>
                      </Box>
                    </TableCell>
                    <TableCell>{usd(e.amount)}</TableCell>
                    <TableCell>
                      <StatusChip status={statusOf(e, review)} />
                    </TableCell>
                    <TableCell>{nextStep(e, review)}</TableCell>
                    <TableCell align="right">{open(e)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        )}
      </Box>
    </Box>
  );
}

export default OverviewPage;
