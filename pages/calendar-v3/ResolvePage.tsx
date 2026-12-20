import { Fragment, useState } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import Typography from '@mui/material/Typography';
import { INVITES, clashes, complete, range } from './data';
import type { Choice, Choices, Invite, InviteId, Kind } from './data';
import { Gantt } from './Gantt';
import ResponseCard from './ResponseCard';
import { arrivalRows } from './rows';
import SideRail from './SideRail';
import TwoColumns from './TwoColumns';

type Props = {
  choices: Choices;
  sentBefore: boolean;
  onChoices: (choices: Choices) => void;
  onReview: () => void;
  onBack: () => void;
};

// A divider that reaches both edges of the white card, past its padding.
const fullWidth = { mx: { xs: -2.5, md: -4 } };

// Frame 2: decide on every invitation, then review them all before anything is sent.
function ResolvePage({ choices, sentBefore, onChoices, onReview, onBack }: Props) {
  const [warning, setWarning] = useState<{ invite: Invite; kind: 'accept' | 'tentative' } | null>(null);
  const missing = INVITES.filter((i) => !complete(choices[i.id]));

  const set = (id: InviteId, choice: Choice) => onChoices({ ...choices, [id]: choice });

  function pick(invite: Invite, kind: Kind) {
    // Accepting over something else always stops here first.
    if ((kind === 'accept' || kind === 'tentative') && clashes(invite.id, invite, choices).length) {
      setWarning({ invite, kind });
      return;
    }
    set(invite.id, { kind });
  }

  return (
    <>
      <TwoColumns side={<SideRail />}>
          <Box>
            <Typography variant="h4" component="h1" gutterBottom>
              Resolve conflicts
            </Typography>
            <Typography>Choose a response for each invitation. Nothing is sent yet.</Typography>
          </Box>
          {sentBefore && (
            <Alert severity="info">
              You have already sent responses. Changes here are only sent when you review and send again.
            </Alert>
          )}

          <Box>
            <Gantt rows={arrivalRows} />
            <Typography variant="caption" component="p" sx={{ mt: 1 }}>
              Red lines show overlapping minutes.
            </Typography>
          </Box>

          {INVITES.map((i, n) => (
            <Fragment key={i.id}>
              {/* Only the first divider, under the chart, reaches the card edges. */}
              <Divider sx={n === 0 ? fullWidth : undefined} />
              <ResponseCard invite={i} choices={choices} onKind={(kind) => pick(i, kind)} onDetail={(c) => set(i.id, c)} />
            </Fragment>
          ))}

          <Divider sx={fullWidth} />

          <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
            <Button variant="contained" size="large" fullWidth disabled={missing.length > 0} onClick={onReview}>
              Review responses
            </Button>
            <Button fullWidth onClick={onBack}>
              Back to calendar
            </Button>
          </Box>
      </TwoColumns>

      <Dialog open={!!warning} onClose={() => setWarning(null)} maxWidth="xs" fullWidth aria-labelledby="overlap-title">
        {warning && (
          <>
            <DialogTitle id="overlap-title">This would double-book you</DialogTitle>
            <DialogContent sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
              <Typography>
                {warning.invite.title}, {range(warning.invite.start, warning.invite.end)}, overlaps:
              </Typography>
              {clashes(warning.invite.id, warning.invite, choices).map((o) => (
                <Alert key={o.title} severity="error">
                  <b>{o.title}</b>, {range(o.start, o.end)} ({o.end - o.start} min) · {o.note}
                </Alert>
              ))}
              <Typography variant="caption">
                Nothing else will be changed or declined for you.
                {warning.kind === 'tentative' && ' A tentative yes still puts both in your calendar.'}
              </Typography>
            </DialogContent>
            <DialogActions disableSpacing sx={{ px: 3, pb: 3, flexWrap: 'wrap', justifyContent: 'flex-start', gap: 1 }}>
              <Button variant="contained" autoFocus onClick={() => setWarning(null)}>
                Choose another
              </Button>
              <Button
                color="secondary"
                onClick={() => {
                  set(warning.invite.id, { kind: warning.kind });
                  setWarning(null);
                }}
              >
                Accept anyway
              </Button>
            </DialogActions>
          </>
        )}
      </Dialog>

    </>
  );
}

export default ResolvePage;
