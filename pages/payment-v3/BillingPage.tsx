import { useState } from 'react';
import CheckIcon from '@mui/icons-material/Check';
import RemoveIcon from '@mui/icons-material/Remove';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogContentText from '@mui/material/DialogContentText';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import LinearProgress from '@mui/material/LinearProgress';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Tab from '@mui/material/Tab';
import Tabs from '@mui/material/Tabs';
import Typography from '@mui/material/Typography';
import { DEADLINE, DEADLINE_SHORT, MOMENTS, NEXT_BILLING, OWNER_BACK, PEOPLE, PRICE, SEATS, TEST_CARDS, TIME_LEFT, type Moment, type Role } from './data';
import { Line } from './parts';
import { sidePanel } from './sidePanel';
import { mainPaper } from '../_v2/withV2Rules';

export type Payment = { by: Role; at: Moment };

const INVOICES = [
  { date: '4 December 2026', failed: true },
  { date: '4 November 2026', failed: false },
  { date: '4 October 2026', failed: false },
];

type TabId = 'next' | 'who' | 'invoices';

// A list of titled rows with a line between them.
function Rows({ rows }: { rows: { title: string; text: string; icon?: React.ReactNode; end?: React.ReactNode }[] }) {
  return (
    <List disablePadding>
      {rows.map((r, i) => (
        <ListItem key={r.title} disableGutters divider={i < rows.length - 1} sx={{ py: 1.5, gap: 2 }}>
          {r.icon && <ListItemIcon sx={{ minWidth: 24 }}>{r.icon}</ListItemIcon>}
          <ListItemText primary={r.title} secondary={r.text} slotProps={{ primary: { sx: { fontWeight: 700 } } }} />
          {r.end}
        </ListItem>
      ))}
    </List>
  );
}

// Frame 1 (and the same page after paying): the problem and the one button first, the rest in tabs.
function BillingPage({ role, moment, payment, onPay }: { role: Role; moment: Moment; payment: Payment | null; onPay: () => void }) {
  const [tab, setTab] = useState<TabId>('next');
  const [planOpen, setPlanOpen] = useState(false);
  const suspended = !payment && moment === 'after';
  const isOwner = role === 'owner';

  const timeline = payment
    ? [
        { title: 'Payment received', text: MOMENTS[payment.at].paidAt },
        { title: 'Editing and export are on', text: `For all ${SEATS} people` },
        { title: 'Next charge', text: NEXT_BILLING },
      ]
    : [
        { title: 'Payment failed', text: '4 December. The card is not retried automatically.' },
        { title: suspended ? 'Grace period ended' : 'Grace period, now', text: 'Everything works for 7 days.' },
        { title: suspended ? 'Editing and export are off' : 'Editing and export stop', text: `${DEADLINE_SHORT}. Projects stay readable, nothing is deleted.` },
      ];

  const yes = <CheckIcon color="success" titleAccess="Yes" />;
  const no = <RemoveIcon titleAccess="No" />;
  const mine = [
    { title: 'Update the card and pay', text: 'You can do this.', icon: yes },
    { title: 'See billing and invoices', text: 'You can do this.', icon: yes },
    { title: 'Change the plan or seats', text: isOwner ? 'You can do this, as the account owner.' : `Only the account owner, ${PEOPLE.owner.name}.`, icon: isOwner ? yes : no },
  ];

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Plans and billing
      </Typography>
      <Typography sx={{ mb: 5 }}>
        {isOwner ? `In this scenario you are on vacation until ${OWNER_BACK}. Your administrator and finance manager can pay without you.` : `${PEOPLE[role].title}. You can pay; only the owner can change the plan.`}
      </Typography>

      <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, sm: 3, md: 4 }}>
        <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }} sx={{ ...mainPaper, gap: 4 }}>
          {/* The problem, the time left and the one thing to do. */}
          <Box component="section" aria-labelledby="due-title" role={payment ? 'status' : undefined}>
            <Chip color={payment ? 'success' : 'error'} label={payment ? 'Paid' : suspended ? 'Suspended: payment overdue' : 'Payment failed: card expired'} />
            <Typography variant="h2" component="h2" id="due-title" sx={{ mt: 2, fontSize: { xs: '2.75rem', sm: '3.75rem' } }}>
              {payment ? '$0.00 due' : `${PRICE} due`}
            </Typography>
            <Typography variant="h6" sx={{ mt: 1 }}>
              {payment ? `${PEOPLE[payment.by].name} paid ${PRICE}. Your account is fully active.` : suspended ? 'Editing and exporting are suspended for everyone.' : `Pay by ${DEADLINE}.`}
            </Typography>
            {!payment && (
              <Box sx={{ mt: 3 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: 1, mb: 1 }}>
                  <Typography variant="body1" id="grace-label">
                    {suspended ? 'The 7-day grace period has ended' : `${TIME_LEFT} left`}
                  </Typography>
                  <Typography variant="body1">{suspended ? DEADLINE_SHORT : 'of 7 days'}</Typography>
                </Box>
                <LinearProgress variant="determinate" color={suspended ? 'error' : 'warning'} value={suspended ? 100 : 43} aria-labelledby="grace-label" sx={{ height: 8, borderRadius: 1 }} />
              </Box>
            )}
          </Box>

          {!payment && (
            <Button variant="contained" size="large" fullWidth onClick={onPay}>
              Update payment method
            </Button>
          )}

          <Box>
            <Tabs value={tab} onChange={(_, next) => setTab(next)} aria-label="More about billing" variant="scrollable" scrollButtons={false} textColor="secondary" indicatorColor="secondary" sx={{ borderBottom: 1, borderColor: 'divider', mb: 1, '& .MuiTab-root': { minWidth: 0, px: { xs: 1, sm: 2 }, textTransform: 'none' } }}>
              <Tab value="next" label="What happens" />
              <Tab value="who" label="Who can do what" />
              <Tab value="invoices" label="Invoices" />
            </Tabs>

            {tab === 'next' && <Rows rows={timeline} />}
            {tab === 'who' && (
              <>
                <Rows rows={mine} />
                <Typography variant="body2" sx={{ mt: 2 }}>
                  {PEOPLE.employee.first} and other employees see no billing. They can keep editing and exporting until the deadline, and can tell you it is urgent.
                </Typography>
              </>
            )}
            {tab === 'invoices' && (
              <Rows
                rows={INVOICES.map((inv) => ({
                  title: inv.date,
                  text: PRICE,
                  end: <Chip size="small" color={inv.failed && !payment ? 'error' : 'success'} label={inv.failed && !payment ? 'Payment failed' : 'Paid'} />,
                }))}
              />
            )}
          </Box>
        </Grid>

        <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
          <Box sx={{ ...sidePanel, display: 'flex', flexDirection: 'column', gap: 3, position: { lg: 'sticky' }, top: { lg: 24 } }}>
            <Box component="section" aria-labelledby="plan-title" sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Typography variant="h6" component="h2" id="plan-title" sx={{ fontWeight: 700 }}>
                Team plan
              </Typography>
              <Line label="Monthly" value={PRICE} />
              <Line label="Seats in use" value={`${SEATS} of ${SEATS}`} />
              <Line label="Next billing" value={NEXT_BILLING.replace('January', 'Jan')} />
              {isOwner && (
                <Button color="secondary" variant="outlined" onClick={() => setPlanOpen(true)} sx={{ mt: 1 }}>
                  Change plan
                </Button>
              )}
            </Box>
            <Divider />
            <Box component="section" aria-labelledby="card-title">
              <Typography variant="h6" component="h2" id="card-title" gutterBottom sx={{ fontWeight: 700 }}>
                {payment ? 'Card on file' : 'Expired card (11/26)'}
              </Typography>
              <Typography variant="body1">•••• {payment ? TEST_CARDS.works.ending : '9999'}</Typography>
            </Box>
          </Box>
        </Grid>
      </Grid>

      <Dialog open={planOpen} onClose={() => setPlanOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>Change plan</DialogTitle>
        <DialogContent>
          <DialogContentText variant="h6">Only you, as account owner, can open this. Choosing another plan is outside this exercise, so nothing changes here.</DialogContentText>
        </DialogContent>
        <DialogActions sx={{ px: 3, pb: 3 }}>
          <Button size="large" onClick={() => setPlanOpen(false)}>
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
}

export default BillingPage;
