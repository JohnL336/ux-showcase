import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import FormControlLabel from '@mui/material/FormControlLabel';
import MenuItem from '@mui/material/MenuItem';
import Paper from '@mui/material/Paper';
import Radio from '@mui/material/Radio';
import RadioGroup from '@mui/material/RadioGroup';
import Typography from '@mui/material/Typography';
import TopField from '../_v2/TopField';
import { COLLEAGUES, KIND_LABEL, PROPOSAL_STARTS, attendeesText, clashes, complete, heldSlot, othersFree, outcome, range } from './data';
import type { Choice, Choices, Invite, Kind } from './data';
import { Attendance, Letter } from './parts';

type Props = {
  invite: Invite;
  choices: Choices;
  onKind: (kind: Kind) => void;
  onDetail: (choice: Choice) => void;
};

// One invitation as a plain section: the facts, a suggestion with its reason, and Daniel's answer.
function ResponseCard({ invite, choices, onKind, onDetail }: Props) {
  const choice = choices[invite.id];
  const held = choice && heldSlot(invite, choice);
  const doubled = held ? clashes(invite.id, held, choices) : [];

  return (
    <Box component="section" aria-label={invite.title} sx={{ display: 'flex', gap: 2 }}>
      <Letter letter={invite.letter} />
      {/* Everything sits in one column, so it all starts where the title starts. */}
      <Box sx={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', gap: 2 }}>
        <Box>
          <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
            <Typography variant="h6" component="h3">
              {invite.title}
            </Typography>
            <Attendance invite={invite} />
          </Box>
          <Typography variant="body1">
            {range(invite.start, invite.end)} · {attendeesText(invite)} · Organiser {invite.organiser}
          </Typography>
        </Box>

        <Paper elevation={0} sx={{ bgcolor: 'background.default', px: 2, py: 1.5 }}>
          <Typography variant="body2">
            <b>Suggestion: {invite.suggestion}.</b>
            <br />
            {invite.reason}
          </Typography>
        </Paper>

        {/* Pulled left by the radio button's own padding, so the circles line up with the text. */}
        <RadioGroup aria-label={`Your response to ${invite.title}`} value={choice?.kind ?? ''} onChange={(e) => onKind(e.target.value as Kind)} sx={{ ml: '-11px' }}>
          {(Object.keys(KIND_LABEL) as Kind[]).map((kind) => (
            <FormControlLabel key={kind} value={kind} control={<Radio />} label={KIND_LABEL[kind]} sx={{ m: 0 }} />
          ))}
        </RadioGroup>

        {choice?.kind === 'propose' && (
          <Box sx={{ maxWidth: 420 }}>
            <TopField select size="small" label="New time (today)" value={choice.start ?? ''} onChange={(e) => onDetail({ ...choice, start: Number(e.target.value) })}>
              {PROPOSAL_STARTS.filter((s) => s !== invite.start).map((start) => {
                const busy = clashes(invite.id, { start, end: start + 60 }, choices);
                return (
                  <MenuItem key={start} value={start} disabled={busy.length > 0}>
                    {range(start, start + 60)} · {busy.length ? `you: ${busy[0].title}` : othersFree(invite, start)}
                  </MenuItem>
                );
              })}
            </TopField>
          </Box>
        )}

        {choice?.kind === 'delegate' && (
          <Box sx={{ maxWidth: 420 }}>
            <TopField select size="small" label="Who could attend instead?" value={choice.colleague ?? ''} onChange={(e) => onDetail({ ...choice, colleague: e.target.value })}>
              {COLLEAGUES.map((c) => {
                const busy = c.busy.includes(invite.id);
                return (
                  <MenuItem key={c.name} value={c.name} disabled={busy}>
                    {c.name} · {busy ? 'busy then' : `free · ${c.role}`}
                  </MenuItem>
                );
              })}
            </TopField>
          </Box>
        )}

        {choice && choice.kind !== 'accept' && (
          <Box sx={{ maxWidth: 420 }}>
            <TopField size="small" label="Note (optional)" multiline value={choice.note ?? ''} onChange={(e) => onDetail({ ...choice, note: e.target.value })} />
          </Box>
        )}

        {doubled.length > 0 && (
          <Alert severity="error">
            You would be double-booked with {doubled.map((o) => `${o.title} (${range(o.start, o.end)})`).join(' and ')}.
          </Alert>
        )}
        {choice && complete(choice) && (
          <Alert severity="info" role="status">
            {outcome(invite, choice)}
          </Alert>
        )}
      </Box>
    </Box>
  );
}

export default ResponseCard;
