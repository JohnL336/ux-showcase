import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import EventIcon from '@mui/icons-material/Event';
import VideocamIcon from '@mui/icons-material/Videocam';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Card from '@mui/material/Card';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import { DATE, VENUE, callProblem, euro, range, space } from './data';
import type { Plan } from './data';
import Heading from './Heading';
import { STRIPES } from './Timeline';

const REFERENCE = 'DW-0912-4817';
const seat: Record<string, string> = { desk: 'Desk 14, by the window', booth: 'Booth 2', room: 'Room “Lighthouse”' };

type Props = { plan: Plan; onCalendar: () => void; onCancel: () => void; onHome: () => void };

// Frame 3: what was booked, and the day as a schedule.
function ConfirmationPage({ plan, onCalendar, onCancel, onHome }: Props) {
  const problems = plan.calls.map(callProblem).filter(Boolean);
  const monitor = plan.lines.some((l) => l.space === 'desk');

  return (
    <Box sx={{ maxWidth: 960, mx: 'auto' }}>
      <Box sx={{ display: 'flex', gap: 1.5, alignItems: 'center', mb: 2 }}>
        <CheckCircleIcon color="success" sx={{ fontSize: 40 }} />
        <Box>
          <Typography variant="h2">
            You are booked for Wednesday
          </Typography>
          <Typography variant="body2" sx={{ color: 'text.secondary' }}>
            {DATE} · {VENUE} · Reference {REFERENCE}
          </Typography>
        </Box>
      </Box>

      <Box sx={{ display: 'grid', gridTemplateColumns: { xs: 'minmax(0, 1fr)', md: 'minmax(0, 1fr) 300px' }, gap: 2, alignItems: 'start' }}>
        <Card sx={{ p: 2 }}>
          <Heading>Your schedule</Heading>
          <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0, display: 'flex', flexDirection: 'column', gap: 1 }}>
            {plan.segments.map((segment) => {
              const calls = plan.calls.filter((c) => c.times[0] >= segment.times[0] && c.times[0] < segment.times[1]);
              return (
                <Box component="li" key={segment.times[0]} sx={{ display: 'flex', gap: 1.5 }}>
                  <Typography variant="body2" sx={{ width: 88, flexShrink: 0, pt: 1, fontWeight: 600 }}>
                    {range(segment.times)}
                  </Typography>
                  <Box
                    sx={{
                      flex: 1,
                      minWidth: 0,
                      borderRadius: 1,
                      p: 1,
                      pl: 1.5,
                      borderLeft: 6,
                      borderColor: segment.space ? space(segment.space).color : '#cfd3d9',
                      background: segment.space ? '#f4f3f1' : STRIPES,
                    }}
                  >
                    <Typography variant="h3">{segment.space ? `${space(segment.space).name} · ${seat[segment.space]}` : 'Break'}</Typography>
                    <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                      {segment.note}
                    </Typography>
                    {calls.map((c) => (
                      <Chip key={c.number} size="small" color="secondary" icon={<VideocamIcon />} label={`Call ${c.number} · ${range(c.times)}`} sx={{ mt: 0.75, mr: 0.75 }} />
                    ))}
                  </Box>
                </Box>
              );
            })}
          </Box>
        </Card>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          <Card sx={{ p: 2, display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Heading>Paid</Heading>
            {plan.lines.map((line) => (
              <Box key={line.label} sx={{ display: 'flex', justifyContent: 'space-between', gap: 1 }}>
                <Typography variant="body2">{line.label}</Typography>
                <Typography variant="body2">{euro(line.price)}</Typography>
              </Box>
            ))}
            <Divider />
            <Box sx={{ display: 'flex', justifyContent: 'space-between' }}>
              <Typography variant="h2" component="p">
                Total
              </Typography>
              <Typography variant="h2" component="p">
                {euro(plan.total)}
              </Typography>
            </Box>
            <Typography variant="caption" sx={{ color: 'text.secondary' }}>
              Free cancellation until Tuesday 18:00. Pretend payment: this is a prototype.
            </Typography>
          </Card>

          {problems.map((text) => (
            <Alert key={text} severity="warning">
              {text}
            </Alert>
          ))}
          <Alert severity="info">
            Wi-Fi is included. {monitor ? 'The open desk has an external monitor.' : 'There is no external monitor, so bring what you need to work on your laptop.'} Headphones are a good idea for calls.
          </Alert>

          <Button variant="contained" size="large" startIcon={<EventIcon />} onClick={onCalendar}>
            Add to calendar
          </Button>
          <Button variant="outlined" color="secondary" onClick={onHome}>
            Back to search
          </Button>
          <Button color="error" onClick={onCancel}>
            Cancel booking
          </Button>
        </Box>
      </Box>
    </Box>
  );
}

export default ConfirmationPage;
