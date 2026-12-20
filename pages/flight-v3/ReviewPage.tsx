import { useState } from 'react';
import CheckIcon from '@mui/icons-material/Check';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import Typography from '@mui/material/Typography';
import { BAG, CARD, CURRENT_RETURN, REFERENCE, TICKET, totalFor, usd, type Option } from './data';
import TwoColumns from './TwoColumns';
import { FlightRow, LockedOutbound, PriceBreakdown } from './parts';

// Frame 3: old and new, the price beside them, and a tick before paying.
// After confirming, the same screen turns into the success state ("done").
export default function ReviewPage({ option, done, onConfirm, onCancel, onBooking }: {
  option: Option;
  done: boolean;
  onBooking: () => void;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  const [agreed, setAgreed] = useState(false);
  const [missed, setMissed] = useState(false);

  return (
    <Box>
      <Box sx={{ display: 'flex', gap: 2, alignItems: 'center', mb: 1 }} role={done ? 'status' : undefined}>
        {done && <CheckIcon color="success" sx={{ fontSize: 40 }} />}
        <Typography variant="h4" component="h1">
          {done ? 'Your return flight is changed' : 'Review your change'}
        </Typography>
      </Box>
      <Typography sx={{ mb: 5 }}>
        {done ? `Your booking reference is still ${REFERENCE}.` : 'Nothing changes until you confirm.'}
      </Typography>

      <TwoColumns
        side={
          <Box component="section" aria-labelledby="price-title">
            <Typography variant="h6" component="h2" id="price-title" gutterBottom>
              {done ? 'Receipt' : 'Price of this change'}
            </Typography>
            <PriceBreakdown option={option} totalLabel={done ? 'Total paid' : 'To pay now'} />
            <Typography variant="body2" sx={{ mt: 2 }}>
              {done ? 'Charged to' : 'Paid with'} {CARD}.
            </Typography>
            <Typography variant="body2">
              Stays the same: {TICKET} ticket, {BAG}.
            </Typography>
          </Box>
        }
      >
        <FlightRow heading="New return" flight={option} chip={<Chip size="small" color="primary" label={done ? 'Confirmed' : 'Proposed'} />} />
        <Divider />
        <Box sx={{ '& h2, & p': { color: 'text.secondary' } }}>
          <FlightRow heading={done ? 'Previous return' : 'Current return'} flight={CURRENT_RETURN} chip={<Chip size="small" label={done ? 'Replaced' : 'To be replaced'} />} />
        </Box>
        <Divider />
        <LockedOutbound />

        {done ? (
          <Button variant="contained" size="large" fullWidth onClick={onBooking}>
            View my booking
          </Button>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <FormControlLabel
              control={<Checkbox checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />}
              label={`Replace my 18 March ${CURRENT_RETURN.departs} flight with the 17 March ${option.departs} flight.`}
            />
            {missed && !agreed && <Alert severity="warning">Tick this box to confirm the change.</Alert>}
            <Button variant="contained" size="large" fullWidth onClick={() => (agreed ? onConfirm() : setMissed(true))}>
              Confirm and pay {usd(totalFor(option))}
            </Button>
            <Button size="large" onClick={onCancel} sx={{ alignSelf: { xs: 'stretch', sm: 'flex-start' } }}>
              Keep my current flight
            </Button>
          </Box>
        )}
      </TwoColumns>
    </Box>
  );
}
