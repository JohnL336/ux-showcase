import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Link from '@mui/material/Link';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import { member, studio, yoga } from './classData';
import Detail from './Detail';
import YogaDetails from './YogaDetails';

function ConfirmationScreen({ onBack }: { onBack: () => void }) {
  return (
    <Box sx={{ width: '100%', maxWidth: 640, mx: 'auto', my: 4, px: { xs: 2, sm: 0 } }}>
      <Link component="button" onClick={onBack} sx={{ display: 'block', fontSize: '1rem', mb: 2 }}>
        Back to schedule
      </Link>
      <Card variant="outlined" sx={{ p: { xs: 2, sm: 4 } }}>
        <Alert severity="success" icon={false} sx={{ fontWeight: 700, mb: 2 }}>
          Booking confirmed. We emailed the details to {member.email}.
        </Alert>
        <Typography variant="h4" component="h1" sx={{ fontWeight: 700, fontSize: { xs: '1.5rem', sm: '2rem' }, mb: 2 }}>
          You're booked into {yoga.name}
        </Typography>
        <YogaDetails />
        <Detail label="Studio">{studio.name}</Detail>
        <Detail label="Arrive">{yoga.arrive}</Detail>
        <Detail label="Bring">{yoga.bring}</Detail>
        <Detail label="Booking no.">
          <strong>{yoga.bookingNumber}</strong>
        </Detail>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 2 }}>
          <Button variant="contained" size="large" disableElevation>
            Add to calendar
          </Button>
          <Button variant="outlined" size="large" sx={{ px: 3 }}>
            Get directions
          </Button>
        </Stack>
        <Typography sx={{ color: 'text.secondary', mt: 2.5 }}>{yoga.cancelShort}</Typography>
        <Link component="button" sx={{ display: 'block', fontSize: '1rem', mt: 1 }}>
          Cancel booking
        </Link>
        <Typography variant="caption" component="p" sx={{ color: 'text.secondary', mt: 3 }}>
          Prototype note: email, calendar, directions and cancel booking are not working.
        </Typography>
      </Card>
    </Box>
  );
}

export default ConfirmationScreen;
