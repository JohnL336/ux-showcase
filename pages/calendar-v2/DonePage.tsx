import { Fragment } from 'react';
import Alert from '@mui/material/Alert';
import Box from '@mui/material/Box';
import Button from '@mui/material/Button';
import Chip from '@mui/material/Chip';
import Divider from '@mui/material/Divider';
import Grid from '@mui/material/Grid';
import Typography from '@mui/material/Typography';
import { INVITES, clashes, clock, complete, heldSlot, outcome, range } from './data';
import type { Choices, Kind } from './data';
import { Gantt } from './Gantt';
import { Letter } from './parts';
import { arrivalRows, calendarRow } from './rows';
import type { GanttRow } from './rows';
import SideRail from './SideRail';
import { mainPaper } from '../_v2/withV2Rules';

// The role colour of each status chip.
const STATUS_ROLE: Record<Kind, 'success' | 'warning' | 'info' | 'error'> = {
  accept: 'success',
  tentative: 'warning',
  propose: 'info',
  delegate: 'info',
  decline: 'error',
};

const STATUS: Record<Kind, string> = {
  accept: 'Accepted',
  tentative: 'Tentative',
  propose: 'Waiting for organiser',
  delegate: 'Waiting for agreement',
  decline: 'Declined',
};

// A divider that reaches both edges of the white card, past its padding.
const fullWidth = { mx: { xs: -2.5, md: -4 } };

// Frame 3: where each reply stands right now. Before sending, the day is still as it arrived.
type Props = { sent: Choices | null; drafts: Choices; onChange: () => void; onRestart: () => void };

// The updated day, once the replies are sent.
function sentRows(sent: Choices) {
  const rows: GanttRow[] = [calendarRow];
  let last = 13 * 60;

  for (const i of INVITES) {
    const c = sent[i.id]!;
    // A delegation keeps its original slot visible until it is agreed.
    const slot = c.kind === 'delegate' ? i : heldSlot(i, c);
    if (!slot) continue;
    const doubled = c.kind !== 'delegate' ? clashes(i.id, slot, sent) : [];
    last = Math.max(last, slot.end);
    rows.push({
      key: i.id,
      letter: i.letter,
      title: i.title,
      bars: [{ key: i.id, start: slot.start, end: slot.end, text: range(slot.start, slot.end), short: clock(slot.start), look: c.kind === 'accept' ? 'solid' : c.kind === 'tentative' ? 'tentative' : 'waiting' }],
      marks: doubled,
    });
  }
  return { rows, last };
}

function DonePage({ sent, drafts, onChange, onRestart }: Props) {
  const choices = sent ?? drafts;
  const { rows, last } = sent ? sentRows(sent) : { rows: arrivalRows, last: 13 * 60 };
  const chosen = INVITES.filter((i) => complete(drafts[i.id])).length;

  // The line under the chart explains only what the chart is showing right now.
  const looks = new Set(rows.flatMap((r) => r.bars.map((b) => b.look)));
  const helper = !sent
    ? 'Red lines show overlapping minutes.'
    : [
        looks.has('solid') && 'Filled bars are accepted.',
        looks.has('tentative') && 'Striped bars are tentative.',
        looks.has('waiting') && 'Dashed bars are waiting for an answer.',
        rows.some((r) => r.marks?.length) && 'Red lines show double-booked minutes.',
      ]
        .filter(Boolean)
        .join(' ') || 'No invitations were added to your day.';

  return (
    <Grid container columns={{ xs: 4, sm: 8, md: 12 }} rowSpacing={{ xs: 5, lg: 8 }} columnSpacing={{ xs: 2, md: 4 }}>
      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 9 }} sx={{ ...mainPaper, gap: 5 }}>
        <Box>
          <Gantt rows={rows} last={last} />
          <Typography variant="caption" component="p" sx={{ mt: 1 }}>
            {helper}
          </Typography>
        </Box>

        <Divider sx={fullWidth} />

        <Box component="section" aria-labelledby="replies-title">
          <Typography variant="h6" component="h2" id="replies-title" gutterBottom>
            Your replies
          </Typography>
          {INVITES.map((i, n) => {
            const c = complete(choices[i.id]) ? choices[i.id] : undefined;
            const held = c && heldSlot(i, c);
            const doubled = held ? clashes(i.id, held, choices) : [];
            return (
              <Fragment key={i.id}>
                {n > 0 && <Divider />}
                <Box sx={{ display: 'flex', gap: 2, py: 3 }}>
                  <Letter letter={i.letter} />
                  <Box sx={{ flex: 1, minWidth: 0 }}>
                    <Box sx={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 1 }}>
                      <Typography variant="subtitle1" component="h3">
                        {i.title}
                      </Typography>
                      {!c ? (
                        <Chip size="small" color="warning" label="No reply yet" />
                      ) : sent ? (
                        <Chip size="small" color={STATUS_ROLE[c.kind]} label={STATUS[c.kind]} />
                      ) : (
                        <Chip size="small" color="info" label="Not sent yet" />
                      )}
                    </Box>
                    {c && <Typography sx={{ mt: 1 }}>{sent ? outcome(i, c) : `When sent: ${outcome(i, c)}`}</Typography>}
                    {c?.note && <Typography variant="body2">Your note: “{c.note}”</Typography>}
                    {doubled.length > 0 && (
                      <Alert severity="error" role="note" sx={{ mt: 1 }}>
                        {sent ? 'Double-booked with' : 'Would double-book you with'} {doubled.map((o) => o.title).join(' and ')}
                      </Alert>
                    )}
                  </Box>
                </Box>
              </Fragment>
            );
          })}
        </Box>

        <Divider sx={fullWidth} />

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
          {sent ? (
            <>
              <Button variant="contained" size="large" onClick={onRestart}>
                Start over
              </Button>
              <Button color="secondary" variant="outlined" size="large" onClick={onChange}>
                Change responses
              </Button>
            </>
          ) : (
            <Button variant="contained" size="large" onClick={onChange}>
              {chosen === INVITES.length ? 'Review and send' : 'Resolve conflicts'}
            </Button>
          )}
        </Box>
      </Grid>

      <Grid size={{ xs: 4, sm: 8, md: 12, lg: 3 }}>
        <SideRail />
      </Grid>
    </Grid>
  );
}

export default DonePage;
