import { Fragment } from 'react';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import { INVITES, allOverlaps, attendeesText, range } from './data';
import { Gantt } from './Gantt';
import { Attendance, Letter, OverlapAlert } from './parts';
import { arrivalRows } from './rows';
import SideRail from './SideRail';
import TwoColumns from './TwoColumns';

// A divider that reaches both edges of the white card, past its padding.
const fullWidth = { mx: { xs: -2.5, md: -4 } };

// Frame 1: the day as it arrived, then each invitation with what it overlaps. One action, at the end.
function CalendarPage({ onResolve }: { onResolve: () => void }) {
  return (
    <TwoColumns side={<SideRail />}>
        <Typography variant="h4" component="h1">
          Calendar invitations
        </Typography>
        <Box component="section" aria-labelledby="day-title">
          <Typography variant="h6" component="h2" id="day-title" sx={{ mb: 3 }}>
            3 invitations need a reply
          </Typography>
          <Gantt rows={arrivalRows} />
          <Typography variant="caption" component="p" sx={{ mt: 1 }}>
            Red lines show overlapping minutes.
          </Typography>
        </Box>

        <Divider sx={fullWidth} />

        <Box component="section" aria-labelledby="invites-title">
          <Typography variant="h6" component="h2" id="invites-title" gutterBottom>
            Invitations
          </Typography>
          {INVITES.map((i, n) => (
            <Fragment key={i.id}>
              {n > 0 && <Divider />}
              <Box sx={{ display: 'flex', gap: 2, py: 3 }}>
                <Letter letter={i.letter} />
                <Box sx={{ flex: 1, minWidth: 0 }}>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
                    <Typography variant="subtitle1" component="h3">
                      {i.title}
                    </Typography>
                    <Attendance invite={i} />
                  </Box>
                  <Typography>
                    {range(i.start, i.end)} · {attendeesText(i)} · From {i.organiser}
                  </Typography>
                  <OverlapAlert overlaps={allOverlaps(i)} />
                </Box>
              </Box>
            </Fragment>
          ))}
        </Box>

        <Divider sx={fullWidth} />

        <Box>
          <Button variant="contained" size="large" fullWidth onClick={onResolve}>
            Resolve conflicts
          </Button>
        </Box>
    </TwoColumns>
  );
}

export default CalendarPage;
