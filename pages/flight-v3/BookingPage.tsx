import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import { BAG, CHANGE_FEE, CURRENT_RETURN, REFERENCE, TICKET, usd, type Option } from './data';
import TwoColumns from './TwoColumns';
import { FlightRow, Line, LockedOutbound } from './parts';

// Frame 1: the booking as it is now, with the one thing you can change.
export default function BookingPage({ changedTo, onChange }: { changedTo: Option | null; onChange: () => void }) {
  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Your trip to Berlin
      </Typography>
      <Typography sx={{ mb: 5 }}>Booking reference {REFERENCE}</Typography>

      <TwoColumns
        side={
          <Box component="section" aria-labelledby="trip-title" sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Typography variant="h6" component="h2" id="trip-title">
              Trip summary
            </Typography>
            <Line label="Route" value="Lisbon ⇄ Berlin" />
            <Line label="Dates" value={`12 – ${changedTo ? 17 : 18} March`} />
            <Line label="Traveller" value="1 adult" />
            <Line label="Ticket" value={TICKET} />
            <Line label="Baggage" value={BAG} />
          </Box>
        }
      >
        <Box>
          <FlightRow heading="Return" flight={changedTo ?? CURRENT_RETURN} chip={<Chip size="small" color="primary" label={changedTo ? 'Changed' : 'Can be changed'} />} />
          {changedTo ? (
            <Alert severity="success" sx={{ mt: 2 }}>
              This replaces your earlier return on {CURRENT_RETURN.date} at {CURRENT_RETURN.departs}.
            </Alert>
          ) : (
            <>
              <Typography variant="body2" sx={{ mt: 2, mb: 2 }}>
                Date change: {usd(CHANGE_FEE)} fee, plus any fare difference.
              </Typography>
              <Button variant="contained" size="large" fullWidth onClick={onChange}>
                Change return flight
              </Button>
            </>
          )}
        </Box>
        <Divider />
        <LockedOutbound />
      </TwoColumns>
    </Box>
  );
}
