import { sidePaper } from '../_v2/sidePaper';
import Box from '@mui/material/Box';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import { FIXED, range } from './data';

// The narrow column: it only reports. Your calendar and the hours of the day.
function SideRail() {
  return (
    <Box component="section" aria-label="Your day" sx={{ ...sidePaper, display: 'flex', flexDirection: 'column', gap: 4, position: { lg: 'sticky' }, top: { lg: 24 }, '& p': { lineHeight: 2 } }}>
      <Box>
        <Typography variant="h6" component="h2" gutterBottom>
          Your calendar
        </Typography>
        {FIXED.map((e) => (
          <Box key={e.id} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
            <Typography variant="body2">{e.title}</Typography>
            <Typography variant="body2" sx={{ whiteSpace: 'nowrap' }}>{range(e.start, e.end)}</Typography>
          </Box>
        ))}
      </Box>

      <Divider />

      <Box>
        <Typography variant="h6" component="h2" gutterBottom>
          Hours today
        </Typography>
        {(
          [
            ['Booked', 3],
            ['Invited', 3],
            ['Free', 5],
          ] as const
        ).map(([label, hours]) => (
          <Box key={label} sx={{ display: 'flex', justifyContent: 'space-between' }}>
            <Typography variant="body2">{label}</Typography>
            <Typography variant="body2">{hours} h</Typography>
          </Box>
        ))}
        <Typography variant="caption" component="p" sx={{ mt: 1 }}>
          09:00–17:00, before replying
        </Typography>
      </Box>
    </Box>
  );
}

export default SideRail;
