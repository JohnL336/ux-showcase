import CheckIcon from '@mui/icons-material/Check';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { member, studio, yoga } from './classData';
import Detail from './Detail';
import YogaDetails from './YogaDetails';
import { mainPaper } from '../_v2/withV2Rules';
import { sidePaper } from '../_v2/sidePaper';

type Props = { onBack: () => void; onNotice: (text: string) => void };

// Frame 3: confirmed. What and when first, then the actions. The cancel deadline sits beside it.
function ConfirmationScreen({ onBack, onNotice }: Props) {
  return (
    <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, sm: 3, md: 4 }}>
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }} sx={{ ...mainPaper, gap: 4 }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }} role="status">
          <CheckIcon color="success" aria-hidden sx={{ fontSize: 48, flexShrink: 0 }} />
          <Box>
            <Typography variant="h5" component="h2" gutterBottom>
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
          <Detail label="Booking no.">
            <Chip label={yoga.bookingNumber} />
          </Detail>
        </Box>

        <Divider />
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
          <Button variant="contained" size="large" onClick={() => onNotice('Add to calendar: not part of this prototype.')}>
            Add to calendar
          </Button>
          <Button color="primary" variant="outlined" size="large" onClick={() => onNotice('Get directions: not part of this prototype.')}>
            Get directions
          </Button>
          <Button color="primary" variant="outlined" size="large" onClick={onBack}>
            Back to classes
          </Button>
        </Box>
      </Grid>

      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
        <Box component="section" aria-label="Cancelling" sx={{ ...sidePaper, display: 'flex', flexDirection: 'column', gap: 2, bgcolor: '#f2e4e9' }}>
          <Typography variant="h6" component="h2">
            Need to cancel?
          </Typography>
          <Typography>{yoga.cancelShort}</Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {yoga.cancelling}
          </Typography>
          <Button variant="outlined" color="error" sx={{ alignSelf: 'flex-start' }} onClick={() => onNotice('Cancelling: not part of this prototype.')}>
            Cancel booking
          </Button>
        </Box>
      </Grid>
    </Grid>
  );
}

export default ConfirmationScreen;
