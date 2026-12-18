// Frame 1: what has to happen, in which order, and the two ways to plan it.
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Table from '@mui/material/Table';
import TableBody from '@mui/material/TableBody';
import TableCell from '@mui/material/TableCell';
import TableContainer from '@mui/material/TableContainer';
import TableHead from '@mui/material/TableHead';
import TableRow from '@mui/material/TableRow';
import Typography from '@mui/material/Typography';
import { FASTEST, INFO, isMorning, KINDS, MORNINGS, resultsDue, timeOf, when, type Plan } from './data';
import { Heading, Line, StatusChip } from './parts';
import { mainPaper } from '../_v2/withV2Rules';

const NEEDS = {
  blood: 'Nothing. Do this first.',
  ultrasound: 'The blood test completed.',
  specialist: 'The ultrasound completed, and both results visible.',
};

const OPTIONS = [
  {
    title: 'As soon as possible',
    plan: FASTEST,
    good: 'Finishes first: Sunday 11 April.',
    cost: '2 of the 3 appointments are in the afternoon.',
    spare: 'About 30 hours between the expected blood result and the specialist. A late result matters more.',
  },
  {
    title: 'Mornings only',
    plan: MORNINGS,
    good: 'All 3 appointments are in the morning.',
    cost: 'Finishes Thursday 15 April, 4 days later.',
    spare: 'About 5 days between the expected blood result and the specialist. More room for a late result.',
  },
];

type Props = {
  requested: boolean;
  onUse: (plan: Plan) => void;
  onChoose: () => void;
  onTimeline: () => void;
};

export default function OverviewPage({ requested, onUse, onChoose, onTimeline }: Props) {
  return (
    <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, md: 4 }}>
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }} sx={{ ...mainPaper, gap: 5 }}>
        <Heading title="Your referral plan">Dr. Tom Reyes asked for three appointments. They have to happen in a set order.</Heading>

        <Box component="section" aria-labelledby="order-title">
          <Typography variant="h6" component="h2" id="order-title" gutterBottom>
            Order of appointments
          </Typography>
          <TableContainer tabIndex={0} role="region" aria-label="Order of appointments table">
            <Table sx={{ minWidth: 600 }}>
              <TableHead>
                <TableRow>
                  <TableCell>Step</TableCell>
                  <TableCell>Appointment</TableCell>
                  <TableCell>Needs first</TableCell>
                  <TableCell>Result</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {KINDS.map((kind, i) => (
                  <TableRow key={kind}>
                    <TableCell component="th" scope="row">{i + 1}</TableCell>
                    <TableCell>
                      <Typography sx={{ fontWeight: 600 }}>{INFO[kind].name}</Typography>
                      <Typography variant="caption">{INFO[kind].provider}</Typography>
                    </TableCell>
                    <TableCell>{NEEDS[kind]}</TableCell>
                    <TableCell>{INFO[kind].result}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          <Typography variant="caption" component="p" sx={{ mt: 1 }}>
            Each provider uses its own booking system, so each one confirms separately.
          </Typography>
        </Box>

        <Divider />

        {requested ? (
          <Alert severity="info">
            You have already sent appointment requests. Follow and change them on the timeline.
            <Box sx={{ mt: 2 }}>
              <Button variant="contained" onClick={onTimeline}>
                Open timeline
              </Button>
            </Box>
          </Alert>
        ) : (
          <>
            <Box component="section" aria-labelledby="pick-title">
              <Typography variant="h6" component="h2" id="pick-title" gutterBottom>
                You prefer mornings and want to finish soon. You cannot fully have both.
              </Typography>
              <Typography>Pick what matters more. Nothing is booked until you send the requests.</Typography>
            </Box>
            {OPTIONS.map((option) => (
              <Box key={option.title} component="section" aria-label={option.title} sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 2, flexWrap: 'wrap' }}>
                  <Typography variant="subtitle1" component="h3">
                    {option.title}
                  </Typography>
                  <StatusChip status="suggested" />
                </Box>
                <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                  {KINDS.map((kind) => (
                    <Line key={kind} label={INFO[kind].name} value={`${timeOf(option.plan[kind])} · ${isMorning(option.plan[kind]) ? 'morning' : 'afternoon'}`} />
                  ))}
                </Box>
                <Typography variant="caption">Blood result expected from about {when(resultsDue(option.plan.blood))} (not guaranteed).</Typography>
                <Box>
                  <Typography>
                    <b>You gain:</b> {option.good}
                  </Typography>
                  <Typography>
                    <b>You give up:</b> {option.cost}
                  </Typography>
                  <Typography>{option.spare}</Typography>
                </Box>
                <Box>
                  <Button variant="contained" onClick={() => onUse(option.plan)}>
                    Use these times
                  </Button>
                </Box>
                <Divider />
              </Box>
            ))}
            <Box>
              <Button color="secondary" variant="outlined" size="large" onClick={onChoose}>
                Choose each time myself
              </Button>
            </Box>
          </>
        )}
      </Grid>

      {/* The narrow column only reports. It has no buttons. */}
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
        <Box component="section" aria-labelledby="facts-title" sx={{ display: 'flex', flexDirection: 'column', gap: 1, position: { lg: 'sticky' }, top: { lg: 24 } }}>
          <Typography variant="h6" component="h2" id="facts-title">
            Good to know
          </Typography>
          <Line label="Referred by" value="Dr. Tom Reyes" />
          <Line label="Today" value="Mon 5 Apr, 08:00" />
          <Line label="Your preference" value="Mornings" />
          <Line label="Blood result" value="About 48 hours" />
          <Line label="Ultrasound result" value="Immediately" />
          <Typography variant="caption">The specialist must see both results before the consultation.</Typography>
        </Box>
      </Grid>
    </Grid>
  );
}
