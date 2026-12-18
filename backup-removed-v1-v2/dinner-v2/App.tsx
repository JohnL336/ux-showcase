import LayoutGridSwitch from '../_v2/LayoutGridSwitch';
import { useState } from 'react';
import useScreenName from '../_v2/useScreenName';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import InputAdornment from '@mui/material/InputAdornment';
import MenuItem from '@mui/material/MenuItem';
import Typography from '@mui/material/Typography';
import TopField from '../_v2/TopField';
import { billLine, type BillDetails } from './billDetails';
import DateField from './DateField';
import ReviewDialog from './ReviewDialog';
import { calculateSplit, money, paybacksOf, people, tipOptions, type TipPayer } from './split';
import { OwesTable, PaybackTable } from './SplitTable';

// A white paper on the page background, used for the form and for each section on the right.
const paperSx = {
  bgcolor: 'background.paper',
  borderRadius: 2, // double the main radius, same as the shared mainPaper
  p: { xs: 2.5, md: 4 },
  display: 'flex',
  flexDirection: 'column',
  gap: 3,
};

// A solid paper: the full colour with white text and a light table divider.
const solidPaperSx = (colour: string) => ({
  ...paperSx,
  bgcolor: colour,
  color: 'common.white',
  '& .MuiTableCell-root': { color: 'inherit', borderColor: 'rgba(255, 255, 255, 0.3)' },
});

const dollar = { input: { startAdornment: <InputAdornment position="start">$</InputAdornment> }, htmlInput: { inputMode: 'decimal' as const } };

function App() {
  // Tell keyboard and screen-reader users which screen this is.
  useScreenName('Split a dinner bill', 'Dinner');
  // Invented practice data.
  const [details, setDetails] = useState<BillDetails>({
    name: 'Dinner at Olive Corner',
    date: '2026-12-04',
    paidBy: 'Sam',
  });
  const [bill, setBill] = useState('80');
  const [tip, setTip] = useState('16');
  const [payer, setPayer] = useState<TipPayer>('Sam');
  const [reviewing, setReviewing] = useState(false);
  const [saved, setSaved] = useState<string | null>(null);

  const split = calculateSplit(bill, tip, payer);
  const complete = details.name.trim() !== '' && details.date !== '';

  // Any change to a value hides the "saved" message.
  function change<T>(setValue: (value: T) => void, value: T) {
    setValue(value);
    setSaved(null);
  }

  return (
    <Box sx={{ minHeight: 'calc(100vh - 36px)', display: 'flex', flexDirection: 'column' }}>
      <Box component="main" sx={{ flex: 1, width: '100%', maxWidth: 1200, mx: 'auto', px: { xs: 2, md: 6 }, py: { xs: 4, md: 6 } }}>
        <Box component="header" sx={{ mb: 5 }}>
          <Typography variant="h4" component="h1" gutterBottom>
            Split a dinner bill
          </Typography>
          <Typography>Group: Sam, Maya, Leo and Nina</Typography>
        </Box>

        {saved !== null && (
          <Alert severity="success" sx={{ mb: 4 }}>
            {saved}
          </Alert>
        )}

        <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, md: 8 }} columnSpacing={{ xs: 2, md: 4 }}>
          <Grid size={{ xs: 4, sm: 8, md: 6 }}>
            <Box sx={paperSx}>
            <Typography variant="h5" component="h2">
              The dinner
            </Typography>
            <TopField label="Bill name" value={details.name} onChange={(event) => change(setDetails, { ...details, name: event.target.value })} />
            <DateField label="Date of dinner" value={details.date} onChange={(date) => change(setDetails, { ...details, date })} />
            <TopField select label="Who paid the restaurant?" value={details.paidBy} onChange={(event) => change(setDetails, { ...details, paidBy: event.target.value })}>
              {people.map((name) => (
                <MenuItem key={name} value={name}>
                  {name}
                </MenuItem>
              ))}
            </TopField>

            <Typography variant="h5" component="h2">
              The money
            </Typography>
            <TopField
              label="Dinner bill"
              value={bill}
              onChange={(event) => change(setBill, event.target.value)}
              helperText="Split equally between all 4 people."
              slotProps={dollar}
            />
            <TopField label="Tip" value={tip} onChange={(event) => change(setTip, event.target.value)} slotProps={dollar} />
            <TopField select label="Who covers the tip?" value={payer} onChange={(event) => change(setPayer, event.target.value as TipPayer)}>
              {tipOptions.map((option) => (
                <MenuItem key={option} value={option}>
                  {option}
                </MenuItem>
              ))}
            </TopField>

            {split && complete ? (
              <Button variant="contained" size="large" onClick={() => setReviewing(true)}>
                Review split
              </Button>
            ) : (
              <Typography role="alert" color="error">
                {split ? 'Enter a bill name and the date of the dinner.' : 'Enter a bill above $0 and a tip of $0 or more, using numbers only.'}
              </Typography>
            )}
            </Box>
          </Grid>

          {/* The two sections on the right each sit on their own white paper. */}
          <Grid size={{ xs: 4, sm: 8, md: 6 }} sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
            <Box sx={(theme) => solidPaperSx(theme.palette.primary.main)}>
              <Typography variant="h5" component="h2">
                What everyone owes
              </Typography>
              <OwesTable split={split} />
            </Box>
            {paybacksOf(split, details.paidBy).length > 0 && (
              <Box sx={solidPaperSx('#000000')}>
                <Typography variant="h5" component="h2">
                  To pay back
                </Typography>
                <PaybackTable split={split} details={details} />
              </Box>
            )}
          </Grid>
        </Grid>
      </Box>

      {/* Prototype notes always sit at the very bottom. */}
      <Box component="footer" sx={{ width: '100%', maxWidth: 1200, mx: 'auto', px: { xs: 2, md: 6 }, pb: 4 }}>
        <Divider sx={{ mb: 2 }} />
        <LayoutGridSwitch />
        <Typography variant="caption" component="p">
          Prototype with invented sample data. Saving stores nothing.
        </Typography>
      </Box>

      <ReviewDialog
        open={reviewing}
        split={split}
        details={details}
        onEdit={() => setReviewing(false)}
        onSave={() => {
          // Placeholder only: nothing is stored.
          setReviewing(false);
          setSaved(`Split saved: ${billLine(details)}. Total recorded: ${money(split?.total)}.`);
        }}
      />
    </Box>
  );
}

export default App;
