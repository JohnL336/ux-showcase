import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import List from '@mui/material/List';
import ListItem from '@mui/material/ListItem';
import Paper from '@mui/material/Paper';
import Typography from '@mui/material/Typography';
import DetailRows from './DetailRows';
import { dropOffPoint, itemLabel, items, order, refund, returnNumber } from './returnData';
import SampleCode from './SampleCode';

const steps = [
  'Pack the jacket.',
  'Take the parcel to a drop-off point.',
  'Show the QR code on your phone to the staff.',
  'Keep the receipt they give you.',
];

// Page 3: the confirmation.
function DropOffPage({ reason, onBack }: { reason: string; onBack: () => void }) {
  const [emailed, setEmailed] = useState(false);

  return (
    <>
      <Alert severity="success" icon={false} sx={{ fontWeight: 500 }}>
        Return created for your jacket. Keep your sneakers: they are not part of this return.
      </Alert>

      <Paper variant="hero">
        <Typography variant="h1" sx={{ mb: 2 }}>
          Next: drop off your jacket
        </Typography>
        <Typography sx={{ color: 'text.secondary' }}>
          Return {returnNumber} · Order #1042 · Drop off by {order.returnBy}
        </Typography>
      </Paper>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) minmax(0, 1.175fr)' }, alignItems: 'start', gap: '20px' }}>
        <Card component="section" variant="lime" sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}>
          <Typography variant="h2">Get the code on your phone</Typography>
          <SampleCode />
          <Typography>
            We can email it to <strong>taylor@example.com</strong>. Open the email on your phone.
          </Typography>
          {/* Practice only: no email is sent. */}
          <Button variant="contained" onClick={() => setEmailed(true)}>
            {emailed ? 'Email again' : 'Email me the code'}
          </Button>
          {/* Takes up no space until there is a message. */}
          <Box role="status" sx={{ mt: emailed ? 0 : -2 }}>
            {emailed && <Typography>Sent to taylor@example.com. Check your spam folder if it is missing.</Typography>}
          </Box>
        </Card>

        <Card component="section" variant="dark" sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 2 }}>
          <Typography variant="h2">At drop-off</Typography>
          <List component="ol" disablePadding sx={{ listStyleType: 'decimal', pl: '21px' }}>
            {steps.map((step) => (
              <ListItem key={step}>{step}</ListItem>
            ))}
          </List>
          <Box sx={{ alignSelf: 'stretch' }}>
            <DetailRows
              rows={[
                { label: 'Item', value: itemLabel(items[0]) },
                { label: 'Reason', value: reason },
                { label: 'Cost', value: 'Free' },
                { label: 'Refund', value: `${refund.amount} to ${refund.to.toLowerCase()}` },
                { label: 'When', value: refund.when },
                { label: 'Nearest point', value: dropOffPoint },
              ]}
            />
          </Box>
          <Button variant="outlined" onClick={onBack}>
            Back to order
          </Button>
        </Card>
      </Box>
    </>
  );
}

export default DropOffPage;
