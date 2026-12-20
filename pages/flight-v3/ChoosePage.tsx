import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import CardActionArea from '@mui/material/CardActionArea';
import CardContent from '@mui/material/CardContent';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Radio from '@mui/material/Radio';
import Typography from '@mui/material/Typography';
import { CHANGE_FEE, CURRENT_RETURN, OPTIONS, signedUsd, totalFor, usd, type OptionId } from './data';
import TwoColumns from './TwoColumns';
import { Line } from './parts';

// Frame 2: the two replacements as cards, each with its own total.
export default function ChoosePage({ unavailable, onPick, onBack }: { unavailable: OptionId[]; onPick: (id: OptionId) => void; onBack: () => void }) {
  const [choice, setChoice] = useState<OptionId | null>(null);
  const [missed, setMissed] = useState(false);
  const left = OPTIONS.filter((o) => !unavailable.includes(o.id));

  return (
    <Box>
      <Typography variant="h4" component="h1" gutterBottom>
        Choose a new return flight
      </Typography>
      <Typography sx={{ mb: 5 }}>Wednesday 17 March, Berlin to Lisbon. Your outbound flight stays as it is.</Typography>

      <TwoColumns
        side={
          <Box component="section" aria-labelledby="now-title" sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Typography variant="h6" component="h2" id="now-title">
              Booked now
            </Typography>
            <Line label="Date" value="Thu 18 March" />
            <Line label="Departs BER" value={CURRENT_RETURN.departs} />
            <Line label="Arrives LIS" value={CURRENT_RETURN.arrives} />
            <Line label="Flight" value={CURRENT_RETURN.number} />
          </Box>
        }
      >
        {left.length === 0 && (
          <Alert severity="warning">
            Neither option is available any more. You keep your 18 March flight at {CURRENT_RETURN.departs}, and nothing has been charged.
          </Alert>
        )}
        <Grid container columns={2} spacing={2} role="radiogroup" aria-label="New return flights">
          {OPTIONS.map((o) => {
            const gone = unavailable.includes(o.id);
            const on = choice === o.id;
            return (
              <Grid key={o.id} size={{ xs: 2, sm: 1 }}>
                <Card variant="outlined" sx={{ height: '100%', borderWidth: 2, borderColor: on ? 'primary.main' : 'divider' }}>
                  <CardActionArea
                    role="radio"
                    aria-checked={on}
                    disabled={gone}
                    onClick={() => {
                      setChoice(o.id);
                      setMissed(false);
                    }}
                    sx={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'stretch', justifyContent: 'flex-start' }}
                  >
                    <CardContent sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 1 }}>
                        <Typography variant="subtitle1">{o.name}</Typography>
                        {gone ? <Chip size="small" color="error" label="No longer available" /> : <Radio checked={on} tabIndex={-1} disableRipple slotProps={{ input: { 'aria-hidden': true } }} sx={{ p: 0 }} />}
                      </Box>
                      <Typography variant="h5" component="p">
                        {o.departs} → {o.arrives}
                      </Typography>
                      <Typography variant="body2">
                        {o.number} · {o.duration} · Direct
                      </Typography>
                      {!gone && (
                        <>
                          <Divider sx={{ my: 1 }} />
                          <Line label="Change fee" value={usd(CHANGE_FEE)} />
                          <Line label="Fare difference" value={signedUsd(o.difference)} />
                          <Typography variant="h4" component="p" sx={{ mt: 1 }}>
                            {usd(totalFor(o))}
                          </Typography>
                          <Typography variant="body2">total to pay</Typography>
                        </>
                      )}
                    </CardContent>
                  </CardActionArea>
                </Card>
              </Grid>
            );
          })}
        </Grid>

        {missed && <Alert severity="warning">Choose one of the new flights first.</Alert>}

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
          {left.length > 0 && (
            <Button variant="contained" size="large" fullWidth onClick={() => (choice ? onPick(choice) : setMissed(true))}>
              Review change
            </Button>
          )}
          <Button size="large" onClick={onBack} sx={{ alignSelf: { xs: 'stretch', sm: 'flex-start' } }}>
            Keep my current flight
          </Button>
        </Box>
      </TwoColumns>
    </Box>
  );
}
