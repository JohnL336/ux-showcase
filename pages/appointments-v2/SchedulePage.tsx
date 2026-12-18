// Frame 2: choose one time for each appointment, then send the requests.
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { blocked, INFO, isMorning, KINDS, resultsDue, slotsOf, timeOf, when, type Picks, type Plan, type SlotId } from './data';
import { Heading, Line, SlotButton, StatusChip } from './parts';
import { mainPaper } from '../_v2/withV2Rules';

type Props = {
  picks: Picks;
  cleared: string;
  requested: boolean;
  onPick: (id: SlotId) => void;
  onRequest: (plan: Plan) => void;
  onTimeline: () => void;
};

export default function SchedulePage({ picks, cleared, requested, onPick, onRequest, onTimeline }: Props) {
  const complete = KINDS.every((k) => picks[k]);

  if (requested) {
    return (
      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3 }}>
        <Heading title="Choose times" />
        <Alert severity="info">
          Your requests have been sent. To change a time, use “Change time” on the timeline: it shows what else is affected first.
        </Alert>
        <Box>
          <Button variant="contained" size="large" onClick={onTimeline}>
            Open timeline
          </Button>
        </Box>
      </Box>
    );
  }

  return (
    <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, md: 4 }}>
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 8 }} sx={{ ...mainPaper, gap: 5 }}>
        <Heading title="Choose times">One time for each. Times that would break the order are switched off, with the reason.</Heading>
        {cleared && <Alert severity="warning">{cleared}</Alert>}

        {KINDS.map((kind, i) => (
          <Box key={kind} component="section" aria-labelledby={`k-${kind}`}>
            <Typography variant="h6" component="h2" id={`k-${kind}`}>
              {i + 1}. {INFO[kind].name}
            </Typography>
            <Typography sx={{ mb: 2 }}>
              {INFO[kind].provider} · booked through {INFO[kind].system}
            </Typography>
            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
              {slotsOf(kind).map((id) => (
                <SlotButton key={id} title={timeOf(id)} chosen={picks[kind] === id} why={blocked(id, picks)} onClick={() => onPick(id)}>
                  {isMorning(id) ? 'Morning (you prefer this)' : 'Afternoon'}
                  {kind === 'blood' && ` · result from about ${when(resultsDue(id))}`}
                </SlotButton>
              ))}
            </Box>
          </Box>
        ))}

        <Divider />

        {/* One action, at the end. */}
        <Box>
          <Button variant="contained" size="large" disabled={!complete} onClick={() => onRequest(picks as Plan)}>
            Request 3 appointments
          </Button>
          <Typography variant="caption" component="p" sx={{ mt: 1 }}>
            Each provider confirms separately. The specialist is asked only after both examinations are confirmed.
          </Typography>
        </Box>
      </Grid>

      {/* The narrow column only reports. It has no buttons. */}
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 4 }}>
        <Box component="section" aria-labelledby="choice-title" sx={{ display: 'flex', flexDirection: 'column', gap: 2, position: { lg: 'sticky' }, top: { lg: 24 } }}>
          <Typography variant="h6" component="h2" id="choice-title">
            Your choice
          </Typography>
          {KINDS.map((kind) => (
            <Box key={kind}>
              <Line label={INFO[kind].name} value={picks[kind] ? timeOf(picks[kind]) : 'Not chosen'} />
              {picks[kind] && (
                <Box sx={{ mt: 0.5 }}>
                  <StatusChip status="suggested" />
                </Box>
              )}
            </Box>
          ))}
          {picks.blood && picks.specialist && (
            <Alert severity="info">
              The specialist time depends on the blood result, expected from about {when(resultsDue(picks.blood))}. The lab can be late.
            </Alert>
          )}
        </Box>
      </Grid>
    </Grid>
  );
}
