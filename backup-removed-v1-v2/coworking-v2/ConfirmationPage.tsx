import CheckIcon from '@mui/icons-material/Check';
import EventIcon from '@mui/icons-material/Event';
import VideocamIcon from '@mui/icons-material/Videocam';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { DATE, VENUE, usd, range, space } from './data';
import type { Plan } from './data';
import { mainPaper } from '../_v2/withV2Rules';
import { dividerOnPage } from './coworkingTheme';

const REFERENCE = 'DW-0912-4817';
const seat: Record<string, string> = { desk: 'Desk 14, by the window', booth: 'Booth 2', room: 'Room “Lighthouse”' };

type Props = { plan: Plan; onCalendar: () => void; onCancel: () => void; onHome: () => void };

// Frame 3: what was booked, and the day as a schedule. The buttons are at the end of the main column.
function ConfirmationPage({ plan, onCalendar, onCancel, onHome }: Props) {
  return (
    <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, sm: 3, md: 4 }}>
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }} sx={{ ...mainPaper, gap: 5 }}>
        <Box sx={{ display: 'flex', gap: 2, alignItems: 'flex-start' }} role="status">
          <CheckIcon color="primary" sx={{ fontSize: 40 }} />
          <Box>
            <Typography variant="h5" component="h2" gutterBottom>
              You are booked for Wednesday
            </Typography>
            <Typography>
              {DATE} · {VENUE}
            </Typography>
            <Typography>Reference {REFERENCE}</Typography>
          </Box>
        </Box>

        <Box component="section" aria-labelledby="schedule-title">
          <Typography variant="h6" component="h2" id="schedule-title" gutterBottom>
            Your schedule
          </Typography>
          <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0 }}>
            {plan.segments.map((segment) => {
              const calls = plan.calls.filter((c) => c.times[0] >= segment.times[0] && c.times[0] < segment.times[1]);
              return (
                <Box component="li" key={segment.times[0]} sx={{ display: 'flex', gap: 3, py: 2, borderBottom: 1, borderColor: 'divider', '&:last-child': { borderBottom: 0 } }}>
                  <Typography variant="subtitle1" component="p" sx={{ width: 110, flexShrink: 0 }}>
                    {range(segment.times)}
                  </Typography>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="subtitle1" component="p">
                      {segment.space ? `${space(segment.space).name} · ${seat[segment.space]}` : 'Break'}
                    </Typography>
                    <Typography>{segment.note}</Typography>
                    {calls.map((c) => (
                      <Chip key={c.number} size="small" color="primary" icon={<VideocamIcon />} label={`Call ${c.number} · ${range(c.times)}`} sx={{ mt: 1, mr: 1 }} />
                    ))}
                  </Box>
                </Box>
              );
            })}
          </Box>
        </Box>

        <Divider />
        <Box sx={{ display: 'flex', flexDirection: { xs: 'column', sm: 'row' }, gap: 2 }}>
          <Button variant="contained" size="large" startIcon={<EventIcon />} onClick={onCalendar}>
            Add to calendar
          </Button>
          <Button color="primary" variant="outlined" size="large" onClick={onHome}>
            Back to search
          </Button>
          <Button variant="outlined" color="error" size="large" onClick={onCancel}>
            Cancel booking
          </Button>
        </Box>
      </Grid>

      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
        <Box component="section" aria-label="Paid" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Typography variant="h6" component="h2">
            Paid
          </Typography>
          {plan.lines.map((line) => (
            <Box key={line.label} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
              <Typography>{line.label}</Typography>
              <Typography>{usd(line.price)}</Typography>
            </Box>
          ))}
          <Divider sx={{ borderColor: dividerOnPage }} />
          <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant="h5" component="p">
              Total
            </Typography>
            <Typography variant="h5" component="p">
              {usd(plan.total)}
            </Typography>
          </Box>
          <Typography variant="caption">Free cancellation until Tuesday 18:00. Pretend payment: this is a prototype.</Typography>
        </Box>
      </Grid>
    </Grid>
  );
}

export default ConfirmationPage;
