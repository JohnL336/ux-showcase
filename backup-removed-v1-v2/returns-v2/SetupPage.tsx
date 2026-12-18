import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Checkbox from '@mui/material/Checkbox';
import Divider from '@mui/material/Divider';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import Grid from '@mui/material/Grid';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Typography from '@mui/material/Typography';
import BackLink from './BackLink';
import DetailRows from './DetailRows';
import { summaryPaper } from './summaryPaper';
import ItemSummary from './ItemSummary';
import { itemLabel, items, order, reasons, refund, type ItemId } from './returnData';
import { mainPaper } from '../_v2/withV2Rules';

type Props = {
  onBack: () => void;
  onCreate: (reason: string) => void;
};

// Page 2: choose what to return and why. The summary beside it updates as you choose.
function SetupPage({ onBack, onCreate }: Props) {
  const [ticked, setTicked] = useState<Record<ItemId, boolean>>({ jacket: true, sneakers: false });
  const [reason, setReason] = useState(reasons[0]);

  const returning = items.filter((item) => ticked[item.id]);
  const keeping = items.filter((item) => !ticked[item.id]);
  const onlyJacket = ticked.jacket && !ticked.sneakers;
  const returningText = returning.map(itemLabel).join('; ') || 'Nothing';
  const keepingText = keeping.map((item) => item.name).join(', ') || 'Nothing';

  return (
    <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, md: 4 }}>
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }} sx={{ ...mainPaper, gap: 4 }}>
        <Typography variant="h4" component="h1">
          Return items from order #1042
        </Typography>

        <Box component="section" aria-labelledby="what-heading">
          <Typography variant="h6" component="h2" id="what-heading" gutterBottom>
            What are you returning?
          </Typography>
          <FormGroup aria-labelledby="what-heading" sx={{ gap: 2 }}>
            {items.map((item) => (
              <FormControlLabel
                key={item.id}
                sx={{ m: 0, gap: 1, minWidth: 0, '& .MuiFormControlLabel-label': { flex: 1, minWidth: 0 } }}
                control={<Checkbox checked={ticked[item.id]} onChange={(event) => setTicked({ ...ticked, [item.id]: event.target.checked })} />}
                label={<ItemSummary item={item} />}
              />
            ))}
          </FormGroup>
        </Box>

        <Divider />

        <Box component="section" aria-labelledby="why-heading">
          <Typography variant="h6" component="h2" id="why-heading" gutterBottom>
            Why are you returning the jacket?
          </Typography>
          <RadioGroup aria-labelledby="why-heading" value={reason} onChange={(event) => setReason(event.target.value)}>
            {reasons.map((option) => (
              <FormControlLabel key={option} value={option} control={<Radio />} label={option} sx={{ m: 0, minHeight: 44 }} />
            ))}
          </RadioGroup>
        </Box>

        {/* Runs edge to edge of the white paper: the negative margin cancels the paper's padding (mainPaper). */}
        <Divider sx={{ mx: { xs: -2.5, md: -4 } }} />

        {/* The buttons are at the end of the flow. Without the right choice there is a message instead of the two return buttons. */}
        {!onlyJacket && (
          <Alert severity="warning">
            This prototype covers returning the jacket only. Select the jacket and leave the sneakers unticked.
          </Alert>
        )}
        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
          {onlyJacket && (
            <>
              <Button variant="contained" size="large" onClick={() => onCreate(reason)}>
                Create return
              </Button>
              <Button color="secondary" variant="outlined" size="large" onClick={onBack}>
                Cancel
              </Button>
            </>
          )}
          <BackLink onClick={onBack} />
        </Box>
      </Grid>

      {/* The narrow column only reports. It has no buttons. */}
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
        <Box component="section" aria-labelledby="check-heading" sx={{ ...summaryPaper, position: { lg: 'sticky' }, top: { lg: 24 } }}>
          <Typography variant="h6" component="h2" id="check-heading" gutterBottom>
            Check your return
          </Typography>
          <DetailRows
            // Most important first: what, money, cost. Then why, the deadline, the refund details, and last the minor facts.
            // The refund and dates are only known for the jacket-only return.
            rows={[
              { label: 'Returning', value: returningText },
              ...(onlyJacket ? [{ label: 'Refund', value: refund.amount }] : []),
              { label: 'Return cost', value: 'Free' },
              { label: 'Reason', value: reason },
              ...(onlyJacket ? [{ label: 'Drop off by', value: order.returnBy }] : []),
              // The less important rows: smaller and inset.
              ...(onlyJacket
                ? [
                    { label: 'Refund to', value: refund.to, minor: true },
                    { label: 'When', value: refund.when, minor: true },
                  ]
                : []),
              { label: 'Method', value: 'Drop-off with a QR code', minor: true },
              { label: 'Keeping', value: keepingText, minor: true },
            ]}
          />
        </Box>
      </Grid>
    </Grid>
  );
}

export default SetupPage;
