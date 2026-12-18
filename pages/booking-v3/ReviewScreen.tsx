import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Stepper from '@mui/material/Stepper';
import Typography from '@mui/material/Typography';
import { member, studio, yoga } from './classData';
import Detail from './Detail';
import YogaDetails from './YogaDetails';
import { mainPaper } from '../_v2/withV2Rules';
import { sidePaper } from '../_v2/sidePaper';

// What happens from now to the class, with the cancel deadline in it. Shown here and after booking.
const timeline = [
  { when: 'Now', what: 'Not booked yet', detail: 'Your spot is not held until you confirm.' },
  { when: 'Until 4:30 p.m.', what: 'Free cancellation', detail: 'After that, the class counts as used.' },
  { when: '6:20 p.m.', what: 'Arrive', detail: '10 minutes before class.' },
  { when: '6:30 p.m.', what: 'Yoga starts', detail: `${yoga.room}, ${studio.address}` },
];

type Props = { onBack: () => void; onConfirm: () => void };

// Frame 2: everything that decides the booking, in one place, before the one button.
function ReviewScreen({ onBack, onConfirm }: Props) {
  return (
    <Box>
      <Button startIcon={<ArrowBackIcon />} onClick={onBack} sx={{ mb: 4, ml: -1 }}>
        Back to classes
      </Button>
      <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, sm: 3, md: 4 }}>
        <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }} sx={{ ...mainPaper, gap: 4 }}>
          <Box>
            <Typography variant="h5" component="h2" gutterBottom>
              {yoga.name}
            </Typography>
            <Typography>{yoga.about}</Typography>
          </Box>

          <Box component="section" aria-label="Class details">
            <YogaDetails />
            <Detail label="Studio">{studio.name}</Detail>
            <Detail label="Bring">{yoga.bring}</Detail>
          </Box>

          <Box component="section" aria-label="Cost" sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 2 }}>
            <Box>
              <Typography variant="h6" component="h3">
                Cost today
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                Included in your {member.status.toLowerCase()}ship. No payment needed.
              </Typography>
            </Box>
            <Typography variant="h5" component="p">
              $0
            </Typography>
          </Box>

          <Divider />

          {/* The one button group of the page, at the end of the flow. */}
          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
            <Alert severity="warning">Your spot is not held until you press Confirm. Someone else could book it first.</Alert>
            <Button fullWidth variant="contained" size="large" onClick={onConfirm}>
              Confirm booking
            </Button>
          </Box>
        </Grid>

        {/* The narrow column only reports: when you can still change your mind. */}
        <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
          <Box
            component="section"
            aria-label="Cancellation"
            sx={{
              ...sidePaper,
              display: 'flex',
              flexDirection: 'column',
              gap: 2,
              position: { lg: 'sticky' },
              top: { lg: 24 },
              // A very desaturated pink (custom colour), so the cancel deadline stands apart from the white main paper.
              bgcolor: '#f2e4e9',
              '& .MuiStepIcon-root': { color: 'primary.main' },
              '& .MuiStepIcon-text': { fill: '#ffffff', fontWeight: 600 },
              '& .MuiStepConnector-line': { borderColor: 'primary.main' },
            }}
          >
            <Typography variant="h6" component="h2">How and until when to cancel
            </Typography>
            <Stepper orientation="vertical" activeStep={0}>
              {timeline.map((item) => (
                <Step key={item.when} expanded>
                  <StepLabel optional={<Typography variant="body2" sx={{ color: 'text.secondary' }}>{item.detail}</Typography>}>
                    <b>{item.when}</b> · {item.what}
                  </StepLabel>
                </Step>
              ))}
            </Stepper>
            <Typography variant="caption">Cancelling is free until 4:30 p.m. on Thursday.</Typography>
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}

export default ReviewScreen;
