import CheckIcon from '@mui/icons-material/Check';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { member, studio, yoga } from './classData';
import Detail from './Detail';
import YogaDetails from './YogaDetails';
import { mainPaper } from '../_v2/withV2Rules';

// Frame 3: confirmed. What and when first, then the actions, then how to cancel (a plain check mark, no circle).
function ConfirmationScreen({ onBack }: { onBack: () => void }) {
  return (
    <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 4, lg: 8 }} columnSpacing={{ xs: 2, md: 4 }}>
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }} sx={{ ...mainPaper, gap: 4 }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }} role="status">
          <CheckIcon color="success" sx={{ fontSize: 40 }} />
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              You’re booked into {yoga.name}
            </Typography>
            <Typography variant="body2">We emailed the details to {member.email}.</Typography>
          </Box>
        </Box>

        <Box>
          <YogaDetails />
          <Detail label="Studio">{studio.name}</Detail>
          <Detail label="Arrive">{yoga.arrive}</Detail>
          <Detail label="Bring">{yoga.bring}</Detail>
          <Detail label="Booking no.">{yoga.bookingNumber}</Detail>
        </Box>

        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
          <Button variant="contained" size="large">
            Add to calendar
          </Button>
          <Button color="primary" variant="outlined" size="large">
            Get directions
          </Button>
          <Button size="large" onClick={onBack}>
            Back to schedule
          </Button>
        </Box>
      </Grid>

      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
        <Typography variant="h6" component="h2" gutterBottom>
          Need to cancel?
        </Typography>
        <Typography sx={{ mb: 2 }}>{yoga.cancelShort}</Typography>
        <Button variant="outlined" color="error">
          Cancel booking
        </Button>
      </Grid>
    </Grid>
  );
}

export default ConfirmationScreen;
