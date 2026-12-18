import { lightBlue } from '@mui/material/colors';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import { BAG, usd,OPTIONS, REFERENCE, TICKET, totalFor, type Option, type OptionId } from './data';
import { Line } from './parts';

// The narrow column only reports. It has no buttons. It sits on a light shade of the main colour.
export default function SidePanel({ changedTo, unavailable, showTotals }: { changedTo: Option | null; unavailable: OptionId[]; showTotals: boolean }) {
  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', gap: 4, position: { lg: 'sticky' }, top: { lg: 24 }, bgcolor: lightBlue[100], borderRadius: 2, p: { xs: 2.5, md: 4 } }}>
      <Box component="section" aria-labelledby="trip-title" sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        <Typography variant="h6" component="h2" id="trip-title">
          Trip summary
        </Typography>
        <Line label="Route" value="Lisbon ⇄ Berlin" />
        <Line label="Dates" value={`12 – ${changedTo ? 17 : 18} March 2027`} />
        <Line label="Traveller" value="1 adult" />
        <Line label="Ticket" value={TICKET} />
        <Line label="Baggage" value={BAG} />
        <Line label="Reference" value={REFERENCE} />
      </Box>

      {showTotals && !changedTo && (
        <>
          <Divider sx={{ borderColor: lightBlue[300] }} />
          <Box component="section" aria-labelledby="totals-title" sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Typography variant="h6" component="h2" id="totals-title">
              Totals for 17 March
            </Typography>
            {OPTIONS.map((o) => (
              <Line key={o.id} label={`${o.departs} flight`} value={unavailable.includes(o.id) ? 'Sold out' : usd(totalFor(o))} />
            ))}
          </Box>
        </>
      )}
    </Box>
  );
}
