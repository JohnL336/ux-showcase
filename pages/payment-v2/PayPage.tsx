import { useEffect, useRef, useState } from 'react';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Alert from '@mui/material/Alert';
import AlertTitle from '@mui/material/AlertTitle';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import CircularProgress from '@mui/material/CircularProgress';
import Divider from '@mui/material/Divider';
import FormControl from '@mui/material/FormControl';
import FormControlLabel from '@mui/material/FormControlLabel';
import FormLabel from '@mui/material/FormLabel';
import Grid from '@mui/material/Grid';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Stack from '@mui/material/Stack';
import Typography from '@mui/material/Typography';
import TopField from '../_v2/TopField';
import { COMPANY, DEADLINE, NEXT_BILLING, PEOPLE, PRICE, TEST_CARDS, type Moment, type TestCardId } from './data';
import { Line } from './parts';
import { sidePanel } from './sidePanel';
import { mainPaper } from '../_v2/withV2Rules';

const locked = { htmlInput: { readOnly: true } };

// "Joined stack" (see pages/_v2/STYLE-NAMES.md): separate boxes that look like one block.
const joined = { bgcolor: 'background.paper', borderRadius: 2, overflow: 'hidden', '& > .MuiBox-root': { borderRadius: 0 } };
const section = { ...mainPaper, alignSelf: 'stretch' };

// Frame 2: update the card. The fields come first, the price is beside them, the pay button is last.
function PayPage({ moment, onPaid, onBack }: { moment: Moment; onPaid: () => void; onBack: () => void }) {
  const [card, setCard] = useState<TestCardId>('declined');
  const [busy, setBusy] = useState(false);
  const [declined, setDeclined] = useState(false);
  const timer = useRef<number | undefined>(undefined);

  // Leaving the page cancels a payment that is still "processing".
  useEffect(() => () => window.clearTimeout(timer.current), []);

  function pay() {
    setBusy(true);
    setDeclined(false);
    timer.current = window.setTimeout(() => {
      setBusy(false);
      if (card === 'works') onPaid();
      else setDeclined(true);
    }, 1200);
  }

  function choose(next: TestCardId) {
    setCard(next);
    setDeclined(false);
  }

  const chosen = TEST_CARDS[card];

  return (
    <Box>
      {/* The way back sits above the page content, outside the white block. */}
      <Button startIcon={<ArrowBackIcon />} onClick={onBack} sx={{ ml: -1, mb: 2 }}>
        Back to billing
      </Button>

      <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, md: 4 }}>
        <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }}>
          <Stack divider={<Divider />} sx={joined}>
            {/* The title, the card fields and the one action of the page. */}
            <Box sx={{ ...section, gap: 4 }}>
              <Box>
                <Typography variant="h4" component="h1" gutterBottom>
                  Update payment method
                </Typography>
                <Typography variant="body1">Replaces the expired card ending 9999 and pays the failed invoice in one step.</Typography>
              </Box>
              {declined && (
                <Alert severity="error" role="alert">
                  <AlertTitle>The card was declined. Nothing was charged.</AlertTitle>
                  <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                    The old card is still on file and the invoice is still unpaid.{' '}
                    {moment === 'grace' ? `The deadline has not changed: ${DEADLINE}.` : 'Editing and exporting stay suspended until a payment goes through.'} Try another card, or ask the card’s bank why it was refused.
                  </Typography>
                  <Box sx={{ mt: 1 }}>
                    <Button color="secondary" onClick={() => choose('works')} sx={{ fontWeight: 700 }}>
                      Use the working test card
                    </Button>
                  </Box>
                </Alert>
              )}

              <Box component="section" aria-labelledby="card-title">
                <Typography variant="h5" component="h2" id="card-title" gutterBottom>
                  Card details
                </Typography>
                <Grid container columns={12} spacing={2} sx={{ mt: 1 }}>
                  <Grid size={12}>
                    <TopField size="small" label="Name on card" value={COMPANY} slotProps={locked} />
                  </Grid>
                  <Grid size={12}>
                    <TopField size="small" label="Card number" value={chosen.number} slotProps={locked} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TopField size="small" label="Expiry (MM/YY)" value={chosen.expiry} slotProps={locked} />
                  </Grid>
                  <Grid size={{ xs: 12, sm: 6 }}>
                    <TopField size="small" label="Security code" value={chosen.code} slotProps={locked} />
                  </Grid>
                </Grid>
                <Typography variant="body2" component="p" sx={{ mt: 2, maxWidth: 400 }}>
                  Fields are filled in and locked. Never enter a real card.
                </Typography>
              </Box>

              <Box>
                <Button variant="contained" size="large" disabled={busy} onClick={pay} startIcon={busy ? <CircularProgress size={16} color="inherit" /> : undefined}>
                  {busy ? 'Processing…' : `Pay ${PRICE} and save card`}
                </Button>
                <Typography variant="body2" component="p" sx={{ mt: 2, maxWidth: 400 }}>
                  The new card is saved only if the payment succeeds. {PEOPLE.owner.first}, the account owner, does not need to approve it.
                </Typography>
              </Box>
            </Box>

            <Box sx={section}>
              <FormControl disabled={busy}>
                <FormLabel id="test-card" sx={{ typography: 'body2', color: 'text.secondary' }}>
                  Prototype control: choose a made-up card
                </FormLabel>
                <RadioGroup aria-labelledby="test-card" value={card} onChange={(e) => choose(e.target.value as TestCardId)}>
                  <FormControlLabel value="declined" control={<Radio size="small" />} label={TEST_CARDS.declined.label} slotProps={{ typography: { variant: 'body2' } }} />
                  <FormControlLabel value="works" control={<Radio size="small" />} label={TEST_CARDS.works.label} slotProps={{ typography: { variant: 'body2' } }} />
                </RadioGroup>
              </FormControl>
            </Box>
          </Stack>
        </Grid>

        {/* The narrow column only reports. It has no buttons. */}
        <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
          <Box component="section" aria-labelledby="charged-title" sx={{ ...sidePanel, display: 'flex', flexDirection: 'column', gap: 1, position: { lg: 'sticky' }, top: { lg: 24 } }}>
            <Typography variant="h6" component="h2" id="charged-title" sx={{ fontWeight: 700 }}>
              Charged today
            </Typography>
            <Typography variant="h4" component="p" sx={{ mb: 1 }}>
              {PRICE}
            </Typography>
            <Line label="Invoice" value="4 Dec – 3 Jan" />
            <Line label="Plan (unchanged)" value="Team" />
            <Line label="Next charge" value={NEXT_BILLING.replace('January', 'Jan')} />
          </Box>
        </Grid>
      </Grid>
    </Box>
  );
}

export default PayPage;
