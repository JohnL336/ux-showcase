import { Fragment } from 'react';
import Alert from '@mui/material/Alert';
import Avatar from '@mui/material/Avatar';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Step from '@mui/material/Step';
import StepLabel from '@mui/material/StepLabel';
import Stepper from '@mui/material/Stepper';
import Typography from '@mui/material/Typography';
import DetailRows from './DetailRows';
import { summaryPaper } from './summaryPaper';
import { itemPhoto, items, order } from './returnData';
import { mainPaper } from '../_v2/withV2Rules';

// Short form for the progress steps: "Friday 1 January 2027" becomes "1 Jan".
const shortDate = (date: string) => date.replace(/^\D+/, '').replace(/(\d+) (\w{3})\w* \d{4}/, '$1 $2');

// Frame 1: where the order is in time, what is in it, and the one action.
function OrderPage({ onReturn }: { onReturn: () => void }) {
  return (
    <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, sm: 3, md: 4 }}>
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }} sx={{ ...mainPaper, gap: 4 }}>
        <Typography variant="h4" component="h1" sx={{ mb: -1 }}>
          Order #1042
        </Typography>

        {/* Where the order is now: delivered, with the return deadline as the next date. */}
        <Stepper
          activeStep={2}
          alternativeLabel
          aria-label="Order progress"
          sx={{
            // The tick is a hole in the circle, so the dark colour behind it gives it the same colour as the numbers.
            '& .MuiStepIcon-root.Mui-completed': { bgcolor: 'secondary.main', borderRadius: '50%' },
            '& .MuiStepLabel-label.MuiStepLabel-alternativeLabel': { mt: 1 },
            '& .MuiStepLabel-label .MuiTypography-caption': { display: 'block', mt: 0.5, lineHeight: 1.4 },
          }}
        >
          <Step completed>
            <StepLabel optional={<Typography variant="caption">{shortDate(order.ordered)}</Typography>}>Ordered</StepLabel>
          </Step>
          <Step completed>
            <StepLabel optional={<Typography variant="caption">{shortDate(order.delivered)}</Typography>}>Delivered</StepLabel>
          </Step>
          <Step>
            <StepLabel optional={<Typography variant="caption">{shortDate(order.returnBy)}</Typography>}>Return by</StepLabel>
          </Step>
        </Stepper>

        <Alert severity="success">Both items can be returned for free by drop-off until {order.returnBy}.</Alert>

        {/* No visible heading here, so screen readers get the name from aria-label. */}
        <Box component="section" aria-label="Items">
          {items.map((item, i) => (
            <Fragment key={item.id}>
              {i > 0 && <Divider />}
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 2, py: 3 }}>
                <Avatar variant="rounded" src={itemPhoto(item.id)} alt={`${item.color} ${item.name.toLowerCase()}`} sx={{ width: { xs: 64, sm: 96 }, height: { xs: 64, sm: 96 } }} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Typography variant="subtitle1" component="h3">
                    {item.name}
                  </Typography>
                  <Typography gutterBottom>
                    {item.color} · Size {item.size}
                  </Typography>
                  <Chip size="small" color="success" label="Delivered · free return" />
                </Box>
                <Typography variant="subtitle1" component="span">
                  {item.price}
                </Typography>
              </Box>
            </Fragment>
          ))}
        </Box>

        {/* Runs edge to edge of the white paper: the negative margin cancels the paper's padding (mainPaper). */}
        <Divider sx={{ mx: { xs: -2.5, md: -4 } }} />

        <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 2 }}>
          <Button variant="contained" size="large" onClick={onReturn} sx={{ width: { xs: '100%', sm: 'auto' } }}>
            Return items
          </Button>
          <Typography variant="caption">You choose which items on the next page.</Typography>
        </Box>
      </Grid>

      {/* The narrow column only reports. It has no buttons. */}
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
        <Box component="section" aria-labelledby="order-title" sx={{ ...summaryPaper, position: { lg: 'sticky' }, top: { lg: 24 } }}>
          <Typography variant="h6" component="h2" id="order-title" gutterBottom>
            Order details
          </Typography>
          <DetailRows
            rows={[
              { label: 'Return by', value: order.returnBy },
              { label: 'Total', value: order.total },
              { label: 'Ordered', value: order.ordered, minor: true },
              { label: 'Delivered', value: order.delivered, minor: true },
            ]}
          />
        </Box>
      </Grid>
    </Grid>
  );
}

export default OrderPage;
