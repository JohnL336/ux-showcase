import CheckIcon from '@mui/icons-material/Check';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import ListItemIcon from '@mui/material/ListItemIcon';
import ListItemText from '@mui/material/ListItemText';
import Typography from '@mui/material/Typography';
import type { Payment } from './BillingPage';
import { MOMENTS, NEXT_BILLING, PEOPLE, PRICE, SEATS, TEST_CARDS } from './data';
import { Line } from './parts';
import { sidePanel } from './sidePanel';
import { mainPaper } from '../_v2/withV2Rules';

// Frame 4: payment recovered. What changed, then the receipt beside it. The buttons are at the end.
function DonePage({ payment, onBilling, onEmployee }: { payment: Payment; onBilling: () => void; onEmployee: () => void }) {
  const results = [
    payment.at === 'after' ? `Editing and exporting are back on for all ${SEATS} people, effective now.` : `Nothing was interrupted. All ${SEATS} people keep editing and exporting.`,
    'The suspension deadline is cancelled and the warnings are gone.',
    `The card ending ${TEST_CARDS.works.ending} is saved for future payments.`,
    `${PEOPLE.owner.name} (owner), ${PEOPLE.admin.first}, ${PEOPLE.finance.first} and the team are told by email. The plan did not change.`,
  ];

  return (
    <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, md: 4 }}>
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }} sx={{ ...mainPaper, gap: 5 }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }} role="status">
          <CheckIcon color="success" sx={{ fontSize: 48 }} />
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              Payment received. Your account is active.
            </Typography>
            <Typography variant="h6">You don’t need to do anything else.</Typography>
          </Box>
        </Box>

        <Box component="section" aria-labelledby="changed-title">
          <Typography variant="h5" component="h2" id="changed-title" gutterBottom>
            What changed
          </Typography>
          <List disablePadding>
            {results.map((text) => (
              <ListItem key={text} disableGutters sx={{ py: 0.5 }}>
                <ListItemIcon sx={{ minWidth: 40 }}>
                  <CheckIcon color="success" fontSize="small" />
                </ListItemIcon>
                <ListItemText sx={{ my: 0.25 }} primary={text} slotProps={{ primary: { variant: 'body1', component: 'span' } }} />
              </ListItem>
            ))}
          </List>
        </Box>

        <Divider />

        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, flexWrap: 'wrap', gap: 2 }}>
          <Button variant="contained" size="large" onClick={onBilling}>
            Back to billing
          </Button>
          <Button color="secondary" variant="outlined" size="large" onClick={onEmployee}>
            See what Tom sees now
          </Button>
        </Box>
      </Grid>

      {/* The narrow column only reports. It has no buttons. */}
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
        <Box component="section" aria-labelledby="receipt-title" sx={{ ...sidePanel, display: 'flex', flexDirection: 'column', gap: 1, position: { lg: 'sticky' }, top: { lg: 24 } }}>
          <Typography variant="h6" component="h2" id="receipt-title" sx={{ fontWeight: 700 }}>
            Receipt
          </Typography>
          <Typography variant="h4" component="p" sx={{ mb: 1 }}>
            {PRICE}
          </Typography>
          <Line label="Paid with" value={`•••• ${TEST_CARDS.works.ending}`} />
          <Line label="Paid on" value={MOMENTS[payment.at].paidAt.replace(' December 2026', ' Dec').replace(' CET', '')} />
          <Line label="Paid by" value={PEOPLE[payment.by].name} />
          <Line label="Receipt number" value="DB-2026-1204" />
          <Line label="Next charge" value={NEXT_BILLING.replace('January', 'Jan')} />
        </Box>
      </Grid>
    </Grid>
  );
}

export default DonePage;
