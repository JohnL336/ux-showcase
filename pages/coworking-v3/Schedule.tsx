import VideocamIcon from '@mui/icons-material/Videocam';
import Box from '@mui/material/Box';
import Chip from '@mui/material/Chip';
import Typography from '@mui/material/Typography';
import { range, space } from './data';
import type { Plan } from './data';

// The day as a vertical timeline: when, where, and which video call falls in it.
// With `seats` the place is named in full (used after booking).
function Schedule({ plan, seats }: { plan: Plan; seats?: Record<string, string> }) {
  const last = plan.segments.length - 1;
  return (
    <Box component="ol" sx={{ listStyle: 'none', m: 0, p: 0 }}>
      {plan.segments.map((segment, i) => {
        const calls = plan.calls.filter((c) => c.times[0] >= segment.times[0] && c.times[0] < segment.times[1]);
        const color = segment.space ? space(segment.space).color : undefined;
        const name = segment.space ? (seats ? `${space(segment.space).name} · ${seats[segment.space]}` : space(segment.space).name) : 'No seat booked';
        return (
          <Box component="li" key={segment.times[0]} sx={{ display: 'flex', gap: { xs: 2, sm: 3 } }}>
            <Typography variant="subtitle1" component="p" sx={{ width: { xs: 96, sm: 120 }, flexShrink: 0 }}>
              {range(segment.times)}
            </Typography>
            <Box aria-hidden sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', flexShrink: 0 }}>
              <Box sx={{ width: 14, height: 14, mt: '5px', borderRadius: '50%', border: '2px solid', borderColor: color ?? 'divider', bgcolor: color ?? 'transparent' }} />
              {i < last && <Box sx={{ flex: 1, width: 2, mt: 0.5, bgcolor: 'divider' }} />}
            </Box>
            <Box sx={{ minWidth: 0, pb: i < last ? 3 : 0 }}>
              <Typography variant="subtitle1" component="p">
                {name}
              </Typography>
              <Typography variant="body2" sx={{ color: 'text.secondary' }}>
                {segment.note}
              </Typography>
              {calls.map((c) => (
                <Chip key={c.number} size="small" color="primary" icon={<VideocamIcon />} label={`Call ${c.number} · ${range(c.times)}`} sx={{ mt: 1, mr: 1 }} />
              ))}
            </Box>
          </Box>
        );
      })}
    </Box>
  );
}

export default Schedule;
