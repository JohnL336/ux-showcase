import { useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Radio from '@mui/material/Radio';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { CHANGE_FEE, CURRENT_RETURN, usd, OPTIONS, signedUsd,totalFor, type OptionId } from './data';
import { Joined, Section } from './Joined';
import { FlightRow } from './parts';

// Frame 2: the current return, then the two replacements side by side with their prices.
export default function ChoosePage({ unavailable, onPick, onBack }: { unavailable: OptionId[]; onPick: (id: OptionId) => void; onBack: () => void }) {
  const [choice, setChoice] = useState('');
  const [missed, setMissed] = useState(false);
  const left = OPTIONS.filter((o) => !unavailable.includes(o.id));

  function next() {
    if (choice) onPick(choice as OptionId);
    else setMissed(true);
  }

  return (
    <Joined>
      <Section>
        <Typography variant="h4" component="h1">
          Choose a new return flight
        </Typography>
      </Section>

      <Section>
        <FlightRow heading="Your current return" flight={CURRENT_RETURN} chip={<Chip size="small" label="Booked now" />} />
      </Section>

      <Section>
      <Box component="section" aria-labelledby="options-title">
        <Typography variant="h6" component="h2" id="options-title" gutterBottom>
          New options ({left.length})
        </Typography>
        {left.length === 0 && (
          <Alert severity="warning" sx={{ mb: 2 }}>
            Neither option is available any more. You keep your current return on {CURRENT_RETURN.date} at {CURRENT_RETURN.departs}, and nothing has been charged.
          </Alert>
        )}
        <TableContainer tabIndex={0} role="region" aria-label="Flight options table">
          {/* Fixed widths: a wide flight column, then the three prices. Only the heading row is bold. */}
          <Table sx={{ minWidth: 660, tableLayout: 'fixed', '& .MuiTableCell-root:not(.MuiTableCell-paddingCheckbox)': { px: 1.5 }, '& thead .MuiTableCell-root': { fontWeight: 700, whiteSpace: 'nowrap' } }}>
            <TableHead>
              <TableRow>
                <TableCell padding="checkbox" sx={{ width: 56 }} />
                <TableCell sx={{ width: 300 }}>Flight</TableCell>
                <TableCell align="right">Change fee</TableCell>
                <TableCell align="right" sx={{ width: 132 }}>Fare difference</TableCell>
                <TableCell align="right" sx={{ width: 68 }}>Total</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {OPTIONS.map((o) => {
                const gone = unavailable.includes(o.id);
                return (
                  <TableRow key={o.id} selected={choice === o.id} sx={gone ? { color: 'text.disabled' } : undefined}>
                    <TableCell padding="checkbox">
                      <Radio
                        checked={choice === o.id}
                        disabled={gone}
                        onChange={() => {
                          setChoice(o.id);
                          setMissed(false);
                        }}
                        slotProps={{ input: { 'aria-label': `${o.departs} flight` } }}
                      />
                    </TableCell>
                    <TableCell component="th" scope="row">
                      <Typography sx={{ color: gone ? 'inherit' : 'primary.main' }}>
                        {o.departs} → {o.arrives}
                      </Typography>
                      <Typography variant="caption" component="p">{o.date.replace(/ March \d{4}$/, ' Mar')} · {o.name} · {o.number}</Typography>                    </TableCell>
                    {gone ? (
                      <TableCell colSpan={3} align="right">
                        <Chip size="small" color="error" label="No longer available" />
                      </TableCell>
                    ) : (
                      <>
                        <TableCell align="right">{usd(CHANGE_FEE)}</TableCell>
                        <TableCell align="right">{signedUsd(o.difference)}</TableCell>
                        <TableCell align="right">{usd(totalFor(o))}</TableCell>
                      </>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </TableContainer>
        <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary' }}>
          The total is the change fee plus the fare difference. A cheaper fare lowers the total, but the change fee is still paid with no refund.
        </Typography>
      </Box>
      </Section>

      {/* One action group, at the end. */}
      <Section>
      {left.length > 0 ? (
        <Box>
          {missed && (
            <Alert severity="warning" sx={{ mb: 2 }}>
              Choose one of the new flights first.
            </Alert>
          )}
          <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
            <Button variant="contained" size="large" onClick={next}>
              Review change
            </Button>
            <Button color="secondary" size="large" onClick={onBack}>
              Keep my current flight
            </Button>
          </Box>
        </Box>
      ) : (
        <Box>
          <Button variant="contained" size="large" onClick={onBack}>
            Keep my current flight
          </Button>
        </Box>
      )}
      </Section>
    </Joined>
  );
}
