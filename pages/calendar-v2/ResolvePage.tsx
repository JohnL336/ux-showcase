import { Fragment, useState } from 'react';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Dialog from '@mui/material/Dialog';
import DialogActions from '@mui/material/DialogActions';
import DialogContent from '@mui/material/DialogContent';
import DialogTitle from '@mui/material/DialogTitle';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { INVITES, KIND_LABEL, clashes, complete, heldSlot, outcome, range } from './data';
import type { Choice, Choices, Invite, InviteId, Kind } from './data';
import { Gantt } from './Gantt';
import ResponseCard from './ResponseCard';
import { arrivalRows } from './rows';
import SideRail from './SideRail';
import { mainPaper } from '../_v2/withV2Rules';

type Props = {
  choices: Choices;
  sentBefore: boolean;
  onChoices: (choices: Choices) => void;
  onSend: () => void;
  onBack: () => void;
};

// A divider that reaches both edges of the white card, past its padding.
const fullWidth = { mx: { xs: -2.5, md: -4 } };

// Frame 2: decide on every invitation, then review them all before anything is sent.
function ResolvePage({ choices, sentBefore, onChoices, onSend, onBack }: Props) {
  const [warning, setWarning] = useState<{ invite: Invite; kind: 'accept' | 'tentative' } | null>(null);
  const [reviewing, setReviewing] = useState(false);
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
      <Box sx={{ mb: 3 }}>
        <Button startIcon={<ArrowBackIcon />} onClick={onBack} sx={{ ml: -1 }}>
          Back to calendar
        </Button>
      </Box>

      <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, md: 4 }}>
        <Grid size={{ xs: 4, sm: 8, md: 12, lg: 9 }} sx={{ ...mainPaper, gap: 5 }}>
          <Typography variant="h6" component="h2">
            Choose a response for each invitation.
          </Typography>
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

          {/* The one action of the page, at the end. */}
          <Box>
            <Button variant="contained" size="large" disabled={missing.length > 0} onClick={() => setReviewing(true)}>
              Review responses
            </Button>
          </Box>
        </Grid>

        <Grid size={{ xs: 4, sm: 8, md: 12, lg: 3 }}>
          <SideRail />
        </Grid>
      </Grid>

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

      <Dialog open={reviewing} onClose={() => setReviewing(false)} maxWidth="sm" fullWidth aria-labelledby="review-title">
        <DialogTitle id="review-title">Review before sending</DialogTitle>
        <DialogContent>
          {INVITES.map((i) => {
            const c = choices[i.id];
            if (!c || !complete(c)) return null;
            const held = heldSlot(i, c);
            const doubled = held ? clashes(i.id, held, choices) : [];
            return (
              <Box key={i.id} sx={{ borderTop: 1, borderColor: 'divider', py: 2 }}>
                <Typography variant="subtitle1" component="h3">
                  {i.title}: {KIND_LABEL[c.kind]}
                </Typography>
                <Typography variant="body2" sx={{ color: 'text.secondary' }}>{outcome(i, c)}</Typography>
                {c.note && <Typography variant="body2">Your note: “{c.note}”</Typography>}
                {doubled.length > 0 && (
                  <Alert severity="error" sx={{ mt: 1 }}>
                    Double-booked with {doubled.map((o) => `${o.title} (${range(o.start, o.end)})`).join(' and ')}
                  </Alert>
                )}
              </Box>
            );
          })}
        </DialogContent>
        <DialogActions disableSpacing sx={{ px: 3, pb: 3, flexWrap: 'wrap', justifyContent: 'flex-start', gap: 1 }}>
          <Button variant="contained" onClick={onSend}>
            Send replies
          </Button>
          <Button onClick={() => setReviewing(false)}>
            Keep editing
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
}

export default ResolvePage;
