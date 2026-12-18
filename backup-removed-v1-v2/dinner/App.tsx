import { useState } from 'react';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Container from '@mui/material/Container';
import FormControl from '@mui/material/FormControl';
import FormLabel from '@mui/material/FormLabel';
import NativeSelect from '@mui/material/NativeSelect';
import OutlinedInput from '@mui/material/OutlinedInput';
import Typography from '@mui/material/Typography';
import { billLine, type BillDetails } from './billDetails';
import ReviewDialog from './ReviewDialog';
import { calculateSplit, money, people, tipOptions, type TipPayer } from './split';
import SplitTable from './SplitTable';

// A field with its label above it.
const fieldStyle = { gap: '6px' };

// One chevron, centred, with the same space on its right as the text has on its left.
const selectStyle = {
  '& select.MuiNativeSelect-select': { height: '100%', pl: '18px', pr: '48px', borderRadius: '18px' },
  '& .MuiNativeSelect-icon': { right: '18px', top: 'calc(50% - 12px)' },
};

function App() {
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
    <Container
      component="main"
      maxWidth={false}
      sx={{ maxWidth: 1164, p: { xs: 1.5, sm: 4 }, display: 'flex', flexDirection: 'column', gap: '20px' }}
    >
      <Box component="header" sx={{ px: 1, pt: { xs: 1, sm: 0 } }}>
        <Typography sx={{ color: 'text.secondary' }}>Group: Sam, Maya, Leo and Nina</Typography>
        <Typography variant="h1">
          <Box component="strong" sx={{ fontWeight: 800 }}>
            Split
          </Box>{' '}
          a dinner{' '}
          <Box component="strong" sx={{ fontWeight: 800 }}>
            bill
          </Box>
        </Typography>
      </Box>

      {saved !== null && (
        <Alert severity="success" icon={false}>
          {saved}
        </Alert>
      )}

      <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'flex-start', gap: 3 }}>
        <Card sx={{ flex: '1 1 360px', minWidth: 0, bgcolor: 'dinnerTints.lavender' }}>
          <FormControl sx={fieldStyle}>
            <FormLabel htmlFor="name">Bill name</FormLabel>
            <OutlinedInput
              id="name"
              notched={false}
              value={details.name}
              onChange={(event) => change(setDetails, { ...details, name: event.target.value })}
            />
          </FormControl>

          <FormControl sx={fieldStyle}>
            <FormLabel htmlFor="date">Date of dinner</FormLabel>
            <OutlinedInput
              id="date"
              type="date"
              notched={false}
              value={details.date}
              onChange={(event) => change(setDetails, { ...details, date: event.target.value })}
            />
          </FormControl>

          <FormControl sx={fieldStyle}>
            <FormLabel htmlFor="paid-by">Who paid the restaurant?</FormLabel>
            <NativeSelect
              value={details.paidBy}
              onChange={(event) => change(setDetails, { ...details, paidBy: event.target.value })}
              input={<OutlinedInput id="paid-by" notched={false} />}
              IconComponent={KeyboardArrowDownIcon}
              sx={selectStyle}
            >
              {people.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </NativeSelect>
          </FormControl>

          <FormControl sx={fieldStyle}>
            <FormLabel htmlFor="bill">Dinner bill ($)</FormLabel>
            <OutlinedInput
              id="bill"
              notched={false}
              value={bill}
              onChange={(event) => change(setBill, event.target.value)}
              slotProps={{ input: { inputMode: 'decimal', 'aria-describedby': 'bill-help' } }}
            />
            <Typography id="bill-help" variant="body2" sx={{ mt: '2px', color: 'text.secondary' }}>
              Split equally between all 4 people.
            </Typography>
          </FormControl>

          <FormControl sx={fieldStyle}>
            <FormLabel htmlFor="tip">Tip ($)</FormLabel>
            <OutlinedInput
              id="tip"
              notched={false}
              value={tip}
              onChange={(event) => change(setTip, event.target.value)}
              slotProps={{ input: { inputMode: 'decimal' } }}
            />
          </FormControl>

          <FormControl sx={fieldStyle}>
            <FormLabel htmlFor="payer">Who covers the tip?</FormLabel>
            <NativeSelect
              value={payer}
              onChange={(event) => change(setPayer, event.target.value as TipPayer)}
              input={<OutlinedInput id="payer" notched={false} />}
              IconComponent={KeyboardArrowDownIcon}
              sx={selectStyle}
            >
              {tipOptions.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </NativeSelect>
          </FormControl>

          {split && complete ? (
            <Button variant="contained" fullWidth sx={{ mt: 1 }} onClick={() => setReviewing(true)}>
              Review split
            </Button>
          ) : (
            <Typography role="alert" color="error">
              {split
                ? 'Enter a bill name and the date of the dinner.'
                : 'Enter a bill above $0 and a tip of $0 or more, using numbers only.'}
            </Typography>
          )}
        </Card>

        {/* A thin outline keeps this white card visible on the white page. */}
        <Card sx={{ flex: '1.4 1 480px', minWidth: 0, border: 1, borderColor: 'divider' }}>
          <Typography variant="h2">What everyone owes</Typography>
          <SplitTable split={split} payer={payer} details={details} />
        </Card>
      </Box>

      <ReviewDialog
        open={reviewing}
        split={split}
        payer={payer}
        details={details}
        onEdit={() => setReviewing(false)}
        onSave={() => {
          // Placeholder only: nothing is stored.
          setReviewing(false);
          setSaved(`Split saved: ${billLine(details)}. Total recorded: ${money(split?.total)}.`);
        }}
      />
    </Container>
  );
}

export default App;
