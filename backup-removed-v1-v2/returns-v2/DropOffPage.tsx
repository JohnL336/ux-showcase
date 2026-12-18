import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import Typography from '@mui/material/Typography';
import DetailRows from './DetailRows';
import { summaryPaper } from './summaryPaper';
import { dropOffPoint, itemLabel, items, order, refund, returnNumber } from './returnData';
import SampleCode from './SampleCode';
import { mainPaper } from '../_v2/withV2Rules';

const steps = [
  'Pack the jacket.',
  'Take the parcel to a drop-off point.',
  'Show the QR code on your phone to the staff.',
  'Keep the receipt they give you.',
];

// Page 3: the confirmation. The steps in order, the summary beside them, the button at the end.
function DropOffPage({ reason, onBack }: { reason: string; onBack: () => void }) {
  // "emailed" stays true after the first click (the button then says "Email again"). "showBanner" is false after the banner is closed.
  const [emailed, setEmailed] = useState(false);
  const [showBanner, setShowBanner] = useState(false);

  return (
    <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, md: 4 }}>
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }} sx={{ ...mainPaper, gap: 4 }}>
        <Alert severity="success">
          Return created for your jacket. Keep your sneakers: they are not part of this return.
        </Alert>

        <Typography variant="h4" component="h1">
          Next: drop off your jacket
        </Typography>

        <Box component="section" aria-labelledby="code-title" sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}>
          <Typography variant="h6" component="h2" id="code-title">
            Get the code on your phone
          </Typography>
          <SampleCode />
          <Typography>
            We can email it to <strong>taylor@example.com</strong>.
            <br />
            Open the email on your phone.
          </Typography>
          {/* Practice only: no email is sent. */}
          <Button variant="contained" size="large" onClick={() => {
              setEmailed(true);
              setShowBanner(true);
            }}>
            {emailed ? 'Email again' : 'Email me the code'}
          </Button>
          {/* The box is announced to screen readers when the banner appears, so the banner itself has no role. */}
          <Box role="status" sx={{ alignSelf: 'stretch' }}>
            {showBanner && (
              <Alert severity="success" role="presentation" onClose={() => setShowBanner(false)}>
                Sent to taylor@example.com. Check your spam folder if it is missing.
              </Alert>
            )}
          </Box>
        </Box>

        <Divider />

        <Box component="section" aria-labelledby="dropoff-title">
          <Typography variant="h6" component="h2" id="dropoff-title" gutterBottom>
            At drop-off
          </Typography>
          <List component="ol" disablePadding sx={{ listStyleType: 'decimal', pl: 3 }}>
            {steps.map((step) => (
              <ListItem key={step} sx={{ display: 'list-item', px: 0 }}>
                {step}
              </ListItem>
            ))}
          </List>
        </Box>

        {/* Runs edge to edge of the white paper: the negative margin cancels the paper's padding (mainPaper). */}
        <Divider sx={{ mx: { xs: -2.5, md: -4 } }} />

        <Box>
          <Button color="secondary" variant="outlined" size="large" onClick={onBack}>
            Back to order
          </Button>
        </Box>
      </Grid>

      {/* The narrow column only reports. It has no buttons. */}
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
        <Box component="section" aria-labelledby="summary-title" sx={{ ...summaryPaper, position: { lg: 'sticky' }, top: { lg: 24 } }}>
          <Typography variant="h6" component="h2" id="summary-title" gutterBottom>
            Your return
          </Typography>
          <DetailRows
            rows={[
              { label: 'Return', value: returnNumber },
              { label: 'Drop off by', value: order.returnBy },
              { label: 'Item', value: itemLabel(items[0]) },
              { label: 'Reason', value: reason },
              { label: 'Cost', value: 'Free' },
              { label: 'Refund', value: `${refund.amount} to ${refund.to.toLowerCase()}` },
              // The less important rows: smaller and inset.
              { label: 'Order', value: '#1042', minor: true },
              { label: 'When', value: refund.when, minor: true },
              { label: 'Nearest point', value: dropOffPoint, minor: true },
            ]}
          />
        </Box>
      </Grid>
    </Grid>
  );
}

export default DropOffPage;
