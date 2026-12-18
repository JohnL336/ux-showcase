import CheckIcon from '@mui/icons-material/Check';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import FormLabel from '@mui/material/FormLabel';
import Grid from '@mui/material/Grid';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import TopField from '../_v2/TopField';
import { mainPaper } from '../_v2/withV2Rules';
import { sidePaper } from '../_v2/sidePaper';
import type { BillDetails } from './billDetails';
import { OwesList, PaybackList } from './Breakdown';
import DateField from './DateField';
import { amountProblems, calculateSplit, spareCentsNote, tipOptions, people, type TipPayer } from './split';

const dollar = { input: { startAdornment: <InputAdornment position="start">$</InputAdornment> }, htmlInput: { inputMode: 'decimal' as const } };

type Props = {
  details: BillDetails;
  bill: string;
  tip: string;
  payer: TipPayer;
  onDetails: (next: BillDetails) => void;
  onBill: (next: string) => void;
  onTip: (next: string) => void;
  onPayer: (next: TipPayer) => void;
  onReview: () => void;
};

// Frame 1: type the bill and tip on the left; the answer updates on the right as you type.
function EntryScreen({ details, bill, tip, payer, onDetails, onBill, onTip, onPayer, onReview }: Props) {
  const split = calculateSplit(bill, tip, payer);
  const problems = amountProblems(bill, tip);
  const complete = details.name.trim() !== '' && details.date !== '';
  const spare = spareCentsNote(split, payer);

  return (
    <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, sm: 3, md: 4 }}>
      <Grid size={{ xs: 4, sm: 8, md: 6 }} sx={{ ...mainPaper, gap: 3 }}>
        <Typography variant="h5" component="h2">
          The money
        </Typography>
        <TopField label="Dinner bill" value={bill} onChange={(event) => onBill(event.target.value)} error={problems.bill !== ''} helperText={problems.bill || 'Split equally between all 4 people.'} slotProps={dollar} />
        <TopField label="Tip" value={tip} onChange={(event) => onTip(event.target.value)} error={problems.tip !== ''} helperText={problems.tip || undefined} slotProps={dollar} />

        {/* Who covers the tip: all five choices visible at once, one selected. */}
        <Box role="radiogroup" aria-labelledby="tip-payer-label">
          <FormLabel id="tip-payer-label" sx={{ display: 'block', mb: 1, color: 'text.primary', fontWeight: 600 }}>
            Who covers the tip?
          </FormLabel>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
            {tipOptions.map((option) => {
              const selected = option === payer;
              return (
                <Chip
                  key={option}
                  role="radio"
                  aria-checked={selected}
                  label={option}
                  clickable
                  color="primary"
                  icon={selected ? <CheckIcon /> : undefined}
                  onClick={() => onPayer(option)}
                  // The chosen one is solid with a check; the others keep the soft tint.
                  sx={{ height: 40, px: 0.5, ...(selected && { bgcolor: 'primary.main', color: 'primary.contrastText', '&.MuiChip-clickable:hover': { bgcolor: 'primary.dark' } }) }}
                />
              );
            })}
          </Box>
        </Box>

        <Typography variant="h5" component="h2" sx={{ pt: 1 }}>
          The dinner
        </Typography>
        <TopField label="Bill name" value={details.name} error={details.name.trim() === ''} helperText={details.name.trim() === '' ? 'Enter a name so you can find this bill later.' : undefined} onChange={(event) => onDetails({ ...details, name: event.target.value })} />
        <DateField label="Date of dinner" value={details.date} onChange={(date) => onDetails({ ...details, date })} />
        <TopField select label="Who paid the restaurant?" value={details.paidBy} onChange={(event) => onDetails({ ...details, paidBy: event.target.value })}>
          {people.map((name) => (
            <MenuItem key={name} value={name}>
              {name}
            </MenuItem>
          ))}
        </TopField>

        <Button variant="contained" size="large" disabled={!split || !complete} onClick={onReview}>
          Review split
        </Button>
      </Grid>

      {/* The answer sits beside the questions, so every change shows at once. */}
      <Grid size={{ xs: 4, sm: 8, md: 6 }}>
        <Box component="section" aria-label="Breakdown" aria-live="polite" sx={{ ...sidePaper, display: 'flex', flexDirection: 'column', gap: 2, position: { md: 'sticky' }, top: { md: 24 } }}>
          <Typography variant="h5" component="h2">
            What everyone owes
          </Typography>
          {split ? (
            <>
              <OwesList split={split} paidBy={details.paidBy} />
              {spare && <Alert severity="info">{spare}</Alert>}
              <PaybackList split={split} details={details} />
            </>
          ) : (
            <Alert severity="warning">Fix the bill or the tip on the left to see the split.</Alert>
          )}
        </Box>
      </Grid>
    </Grid>
  );
}

export default EntryScreen;
