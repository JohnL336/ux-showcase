import { useState } from 'react';
import CheckIcon from '@mui/icons-material/Check';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Step from '@mui/material/Step';
import StepContent from '@mui/material/StepContent';
import StepLabel from '@mui/material/StepLabel';
import Stepper from '@mui/material/Stepper';
import Typography from '@mui/material/Typography';
import DetailRows from './DetailRows';
import { summaryPaper } from './summaryPaper';
import { dropOffPoint, itemLabel, items, order, refund, returnNumber } from './returnData';
import SampleCode from './SampleCode';
import { mainPaper } from '../_v2/withV2Rules';

const steps = [
  { title: 'Pack the jacket', text: 'Put it in any bag or box. No label to print.' },
  { title: 'Take it to the drop-off point', text: dropOffPoint },
  { title: 'Show the QR code on your phone', text: 'Staff scan it and hand you a receipt.' },
  { title: 'Keep the receipt', text: 'It is your proof until the refund arrives.' },
];

// Frame 3: the code first (it is what Taylor needs at the counter), then where to go and what to do.
function DropOffPage({ reason, onBack }: { reason: string; onBack: () => void }) {
  const [emailed, setEmailed] = useState(false);

  return (
    <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, sm: 3, md: 4 }}>
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }} sx={{ ...mainPaper, gap: 4 }}>
        {/* The whole first section is centred, with the tick above the title. */}
        <Box sx={{ display: 'flex', gap: 2, flexDirection: 'column', alignItems: 'center', textAlign: 'center' }} role="status">
          <CheckIcon color="success" aria-hidden sx={{ fontSize: 48, flexShrink: 0 }} />
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              Return created
            </Typography>
            <Typography>Drop off your jacket by {order.returnBy}. Keep your sneakers: they are not part of this return.</Typography>
          </Box>
        </Box>

        <Box component="section" aria-labelledby="code-title" sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3, textAlign: 'center' }}>
          <SampleCode />
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: { xs: 'stretch', sm: 'center' }, alignSelf: 'stretch', gap: 2 }}>
            <Typography variant="h6" component="h2" id="code-title">
              Your QR code
            </Typography>
            <Typography>Show it at the drop-off point. Open the email on your phone to have it with you.</Typography>
            {/* Practice only: no email is sent. */}
            <Button variant="contained" size="large" onClick={() => setEmailed(true)}>
              {emailed ? 'Email again' : 'Email me the code'}
            </Button>
            <Box role="status" sx={{ alignSelf: 'stretch' }}>
              {emailed && (
                <Alert severity="success" role="presentation" onClose={() => setEmailed(false)}>
                  Sent to taylor@example.com. Check your spam folder if it is missing.
                </Alert>
              )}
            </Box>
          </Box>
        </Box>

        <Divider />

        <Box component="section" aria-labelledby="dropoff-title">
          <Typography variant="h6" component="h2" id="dropoff-title" gutterBottom>
            At drop-off
          </Typography>
          <Stepper
            orientation="vertical"
            activeStep={-1}
            // The step circles are the lime of the top bar, with a dark number.
            sx={{
              '& .MuiStepIcon-root': { color: 'primary.main', width: 32, height: 32 },
              '& .MuiStepIcon-text': { fill: '#263238', fontWeight: 700 },
              // The label text is as big as an item name and sits level with the middle of the circle.
              '& .MuiStepLabel-iconContainer': { pr: 2 },
              // No space under the title: the description sits right below it.
              '& .MuiStepLabel-root': { pb: 0 },
              '& .MuiStepLabel-label': { typography: 'subtitle1', color: 'common.black' },
              // The extra connector pieces are hidden: the line beside each text is the only line.
              '& .MuiStepConnector-root': { display: 'none' },
              // The line under each circle runs through the middle of the circle (16px) and the text lines up with the title.
              '& .MuiStepContent-root': { ml: '16px', pl: '32px', mt: 0, pb: 3, borderLeft: '1px solid', borderColor: 'divider' },
              '& .MuiStep-root:last-of-type .MuiStepContent-root': { borderColor: 'transparent', pb: 0 },
            }}
          >
            {steps.map((step) => (
              <Step key={step.title} expanded>
                <StepLabel>{step.title}</StepLabel>
                <StepContent>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    {step.text}
                  </Typography>
                </StepContent>
              </Step>
            ))}
          </Stepper>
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
