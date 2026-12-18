import Alert from '@mui/material/Alert';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import { CHANGE_FEE, CURRENT_RETURN, usd, REFERENCE, type Option } from './data';
import { Joined, Section } from './Joined';
import { FlightRow, LockedOutbound } from './parts';

// Frame 1: the booking as it is now.
export default function BookingPage({ changedTo, onChange }: { changedTo: Option | null; onChange: () => void }) {
  return (
    <Joined>
      <Section>
        <Typography variant="h4" component="h1" gutterBottom>
          Your trip to Berlin
        </Typography>
        <Typography>Booking reference {REFERENCE}</Typography>
      </Section>

      <Section>
        <LockedOutbound />
      </Section>

      <Section>
        {/* The one action sits on the right with its explanation under it. */}
        <FlightRow
          heading="Return"
          flight={changedTo ?? CURRENT_RETURN}
          chip={changedTo && <Chip size="small" color="primary" label="Changed" />}
          action={
            !changedTo && (
              <Button variant="contained" onClick={onChange}>
                Change return flight
              </Button>
            )
          }
          note={changedTo ? undefined : `Date change allowed: ${usd(CHANGE_FEE)} fee, plus any fare difference.`}
        />
        {/* Outside the flight row, so it spans the whole section. */}
        {changedTo && (
          <Alert severity="success" sx={{ mt: 2 }}>
            This replaces your earlier return on {CURRENT_RETURN.date} at {CURRENT_RETURN.departs}.
          </Alert>
        )}
      </Section>
    </Joined>
  );
}
