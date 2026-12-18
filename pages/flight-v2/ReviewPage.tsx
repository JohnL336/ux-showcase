import { useState } from 'react';
import CheckIcon from '@mui/icons-material/Check';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Chip from '@mui/material/Chip';
import FormControlLabel from '@mui/material/FormControlLabel';
import Typography from '@mui/material/Typography';
import { BAG, CARD, CURRENT_RETURN, usd, REFERENCE, TICKET, totalFor, type Option } from './data';
import { Joined, Section } from './Joined';
import { FlightRow, PriceBreakdown } from './parts';

// Frame 3: old and new one above the other, the price, and the confirm button.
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
  const error = missed && !agreed;

  function confirm() {
    if (agreed) onConfirm();
    else setMissed(true);
  }

  return (
    <Joined>
      <Section>
      {done ? (
        <Box>
          <Typography variant="h4" component="h1" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
            <CheckIcon aria-hidden fontSize="inherit" color="success" />
            Your return flight is changed
          </Typography>
          <Typography role="status" sx={{ color: 'text.secondary' }}>
            You now fly Berlin to Lisbon on {option.date} at {option.departs}. {usd(totalFor(option))} was charged to {CARD}. Your booking reference is still {REFERENCE}.
          </Typography>
        </Box>
      ) : (
        <Box>
          <Typography variant="h4" component="h1">
            Review your change
          </Typography>
        </Box>
      )}
      </Section>

      <Section>
        <FlightRow heading={done ? 'Previous return' : 'Current return'} flight={CURRENT_RETURN} chip={<Chip size="small" label={done ? 'Replaced' : 'To be replaced'} />} />
      </Section>
      <Section>
        <FlightRow heading="New return" flight={option} chip={<Chip size="small" color="primary" label={done ? 'Confirmed' : 'Proposed'} />} />
      </Section>
      <Section>
      <Box component="section" aria-labelledby="price-title">
        <Typography variant="h6" component="h2" id="price-title" gutterBottom>
          {done ? 'Receipt' : 'Price of this change'}
        </Typography>
        <PriceBreakdown option={option} totalLabel={done ? 'Total paid' : 'Total to pay now'} />
        <Typography variant="caption" component="p" sx={{ mt: 1 }}>
          {done ? 'Charged to' : 'Paid with'} {CARD}.
        </Typography>
        <Typography variant="caption" component="p">
          Stays the same: {TICKET} ticket, {BAG} included.
        </Typography>
      </Box>
      </Section>

      {/* One action group, at the end. */}
      <Section>
      {done ? (
        <Box>
          <Button variant="contained" size="large" onClick={onBooking}>
            View my booking
          </Button>
        </Box>
      ) : (
        <Box>
          <FormControlLabel
            control={<Checkbox checked={agreed} onChange={(e) => setAgreed(e.target.checked)} />}
            label={`Replace my 18 March ${CURRENT_RETURN.departs} flight with the 17 March ${option.departs} flight.`}
          />
          {error && (
            <Alert severity="warning" sx={{ mt: 2 }}>
              Tick this box to confirm the change.
            </Alert>
          )}
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2, mt: 2 }}>
            <Button variant="contained" size="large" onClick={confirm}>
              Confirm and pay {usd(totalFor(option))}
            </Button>
            <Button color="secondary" size="large" onClick={onCancel}>
              Keep my current flight
            </Button>
          </Box>
        </Box>
      )}
      </Section>
    </Joined>
  );
}
