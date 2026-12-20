// Frame 2: choose one time for each appointment, then send the requests.
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import Block from './Block';
import { blocked, INFO, isMorning, KINDS, resultsDue, slotsOf, timeOf, when, type Picks, type Plan, type SlotId } from './data';
import { Heading, SlotButton, StatusChip } from './parts';
import TwoColumns from './TwoColumns';

type Props = {
  picks: Picks;
  cleared: string;
  requested: boolean;
  onPick: (id: SlotId) => void;
  onRequest: (plan: Plan) => void;
  onTimeline: () => void;
};

export default function SchedulePage({ picks, cleared, requested, onPick, onRequest, onTimeline }: Props) {
  const chosen = KINDS.filter((k) => picks[k]).length;

  const side = (
    <Box component="section" aria-labelledby="choice-title" sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
      <Typography variant="h6" component="h2" id="choice-title">
        Your choice
      </Typography>
      {KINDS.map((kind) => (
        <Box key={kind}>
          <Typography variant="body2">{INFO[kind].name}</Typography>
          <Typography variant="subtitle1" component="p">{picks[kind] ? timeOf(picks[kind]) : 'Not chosen'}</Typography>
        </Box>
      ))}
      {chosen > 0 && <Box><StatusChip status="suggested" /></Box>}
      {picks.blood && picks.specialist && (
        <Alert severity="info">Blood result expected from about {when(resultsDue(picks.blood))}. The lab can be late.</Alert>
      )}
      {!requested && (
        <>
          <Button variant="contained" size="large" fullWidth disabled={chosen < 3} onClick={() => onRequest(picks as Plan)}>
            Request 3 appointments
          </Button>
          <Typography variant="caption">The specialist is asked only after both examinations are confirmed.</Typography>
        </>
      )}
    </Box>
  );

  return (
    <TwoColumns side={side}>
      <Heading title="Choose times">One time for each. Times that break the order are switched off.</Heading>
      {requested ? (
        <Alert severity="info" sx={{ alignSelf: 'stretch' }}>
          Your requests have been sent. To change a time, use the timeline.
          <Box sx={{ mt: 2 }}>
            <Button variant="contained" onClick={onTimeline}>
              Open timeline
            </Button>
          </Box>
        </Alert>
      ) : (
        <>
          {cleared && <Alert severity="warning" sx={{ alignSelf: 'stretch' }}>{cleared}</Alert>}
          {KINDS.map((kind, i) => (
            <Block key={kind} title={`${i + 1}. ${INFO[kind].name}`} meta={`${INFO[kind].provider} · ${INFO[kind].system}`}>
              {slotsOf(kind).map((id) => (
                <SlotButton key={id} title={timeOf(id)} chosen={picks[kind] === id} why={blocked(id, picks)} onClick={() => onPick(id)}>
                  {isMorning(id) ? 'Morning (you prefer this)' : 'Afternoon'}
                  {kind === 'blood' && ` · result from about ${when(resultsDue(id))}`}
                </SlotButton>
              ))}
            </Block>
          ))}
        </>
      )}
    </TwoColumns>
  );
}
