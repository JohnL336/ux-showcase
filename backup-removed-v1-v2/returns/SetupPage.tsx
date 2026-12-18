import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Checkbox from '@mui/material/Checkbox';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormGroup from '@mui/material/FormGroup';
import Paper from '@mui/material/Paper';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Typography from '@mui/material/Typography';
import BackLink from './BackLink';
import DetailRows from './DetailRows';
import ItemSummary from './ItemSummary';
import { itemLabel, items, order, reasons, refund, type ItemId } from './returnData';

type Props = {
  onBack: () => void;
  onCreate: (reason: string) => void;
};

function SetupPage({ onBack, onCreate }: Props) {
  const [ticked, setTicked] = useState<Record<ItemId, boolean>>({ jacket: true, sneakers: false });
  const [reason, setReason] = useState(reasons[0]);

  const returning = items.filter((item) => ticked[item.id]);
  const keeping = items.filter((item) => !ticked[item.id]);
  const onlyJacket = ticked.jacket && !ticked.sneakers;
  const returningText = returning.map(itemLabel).join('; ') || 'Nothing';
  const keepingText = keeping.map((item) => item.name).join(', ') || 'Nothing';

  return (
    <>
      <Paper variant="hero" sx={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start', gap: 1.5 }}>
        <BackLink onClick={onBack} />
        <Typography variant="h1">Return items from order #1042</Typography>
      </Paper>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1.4fr) minmax(0, 1fr)' }, alignItems: 'start', gap: '20px' }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <Card component="section">
            <Typography variant="h3" component="h2" id="what-heading" sx={{ mb: 2 }}>
              1. What are you returning?
            </Typography>
            <FormGroup aria-labelledby="what-heading" sx={{ gap: 2 }}>
              {items.map((item) => (
                <FormControlLabel
                  key={item.id}
                  sx={{ m: 0, gap: '13px', '& .MuiFormControlLabel-label': { flex: 1 } }}
                  control={
                    <Checkbox
                      checked={ticked[item.id]}
                      onChange={(event) => setTicked({ ...ticked, [item.id]: event.target.checked })}
                    />
                  }
                  label={<ItemSummary item={item} />}
                />
              ))}
            </FormGroup>
          </Card>

          <Card component="section">
            <Typography variant="h3" component="h2" id="why-heading" sx={{ mb: '6px' }}>
              2. Why are you returning the jacket?
            </Typography>
            <RadioGroup
              aria-labelledby="why-heading"
              value={reason}
              onChange={(event) => setReason(event.target.value)}
              sx={{ gap: '4px' }}
            >
              {reasons.map((option) => (
                <FormControlLabel
                  key={option}
                  value={option}
                  control={<Radio />}
                  label={option}
                  sx={{ m: 0, gap: 1, minHeight: 44 }}
                />
              ))}
            </RadioGroup>
          </Card>
        </Box>

        <Card component="section" variant="lime" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Typography variant="h2">Check your return</Typography>
          <DetailRows
            rows={[
              { label: 'Returning', value: returningText, bold: true },
              { label: 'Keeping', value: keepingText },
              { label: 'Reason', value: reason },
              { label: 'Method', value: 'Drop-off with a QR code' },
              { label: 'Return cost', value: 'Free', bold: true },
              // The refund and dates are only known for the jacket-only return.
              ...(onlyJacket
                ? [
                    { label: 'Refund', value: refund.amount, bold: true },
                    { label: 'Refund to', value: refund.to },
                    { label: 'When', value: refund.when },
                    { label: 'Drop off by', value: order.returnBy },
                  ]
                : []),
            ]}
          />
          {onlyJacket ? (
            <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 1.5 }}>
              <Button variant="contained" onClick={() => onCreate(reason)}>
                Create return
              </Button>
              <Button variant="outlined" onClick={onBack}>
                Cancel
              </Button>
            </Box>
          ) : (
            <Alert severity="warning">
              This prototype covers returning the jacket only. Select the jacket and leave the sneakers unticked.
            </Alert>
          )}
        </Card>
      </Box>
    </>
  );
}

export default SetupPage;
